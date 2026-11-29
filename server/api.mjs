#!/usr/bin/env node
// server/api.mjs — accounts + leaderboard HTTP API (solo build).
// node:http only. Binds 127.0.0.1:8790; Vite proxies /api to it.
//
// Run: node server/api.mjs   (or: npm run api)
//
// Multiplayer rooms and their WebSocket transport are archived on the
// `multiplayer` branch / `multiplayer-archive` tag.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  Store,
  StoreError,
  SESSION_COOKIE,
  SESSION_TTL_MS,
  DEFAULT_MAP,
  COMPETITION_END,
  VOTE_SLOTS,
} from './store.mjs';
import { validateLap, mapNames } from './anticheat.mjs';
import { readProof, checkProof } from './botguard.mjs';
import { driftDiscount } from './drift.mjs';
import { saveRun, listRuns, RUN_UPLOAD_LIMIT } from './runs.mjs';

const HOST = '127.0.0.1';
/* The production service is 127.0.0.1:8790 with server/data; the env vars
 * only exist so a sandbox (own port, own db) can run this exact file against
 * a scratch data dir without touching the live one. */
const PORT = Number(process.env.SPRITE_API_PORT ?? 8790);

/* Turnstile (Cloudflare's CAPTCHA-free human check) on account creation.
 * The secret file is the switch: a data dir without it (dev copies,
 * sandboxes) creates accounts exactly as before. The widget lives in the
 * game's signup overlay; the token it mints is verified here, so a script
 * must run Cloudflare's browser challenge to make an account. */
const here = path.dirname(fileURLToPath(import.meta.url));   // shared: statics + data
const dataDir = process.env.SPRITE_DATA_DIR ?? path.join(here, 'data');
const TURNSTILE_SECRET_FILE = path.join(dataDir, 'turnstile-secret');
let turnstileSecret = null;
try {
  turnstileSecret = fs.readFileSync(TURNSTILE_SECRET_FILE, 'utf8').trim() || null;
} catch {
  /* not configured */
}

async function verifyTurnstile(token) {
  if (typeof token !== 'string' || !token) return false;
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ secret: turnstileSecret, response: token }),
    });
    const data = await res.json();
    return data.success === true;
  } catch {
    return false; // verification unreachable: refuse rather than open the gate
  }
}

const BODY_LIMIT_BYTES = 32768; // lap traces (kept for replays) need the headroom
const AUTH_WINDOW_MS = 60_000; // 10 signup/login attempts per IP per 60s
const AUTH_MAX = 10;
const REQUEST_WINDOW_MS = 60 * 60 * 1000; // 5 wishes per account per hour
const REQUEST_MAX = 5;
const MAP_RE = /^[a-z0-9_-]{1,32}$/; // must match Store's map validation
const KNOWN_PATHS = new Set([
  '/api/signup',
  '/api/login',
  '/api/logout',
  '/api/me',
  '/api/times',
  '/api/requests',
  '/api/requests/vote',
  '/api/requests/seen',
  '/api/requests/delete',
  '/api/admin/delete-time',
  '/api/admin/clear-map',
  '/api/admin/feature',
  '/api/admin/stats',
  '/api/runs',
  '/api/admin/runs',
]);

const store = new Store(path.join(dataDir, 'db.json'));
function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Cache-Control', 'no-store');
  if (body === undefined) {
    res.end();
    return;
  }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function parseCookies(req) {
  const jar = {};
  const header = req.headers.cookie;
  if (!header) return jar;
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    jar[part.slice(0, eq).trim()] = part.slice(eq + 1).trim();
  }
  return jar;
}

function sessionCookie(token) {
  const maxAge = Math.floor(SESSION_TTL_MS / 1000); // 604800 = 7 days
  return `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
}

function clearSessionCookie() {
  return `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`;
}

// The server only binds to 127.0.0.1, so an X-Forwarded-For value can only be
// set by a local trusted proxy (e.g. Vite). Use it when present, else the socket.
function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) return fwd.split(',')[0].trim();
  return req.socket.remoteAddress ?? 'unknown';
}

const authHits = new Map(); // ip -> recent attempt timestamps

function authRateLimited(req) {
  const ip = clientIp(req);
  const now = Date.now();
  const hits = (authHits.get(ip) ?? []).filter((t) => now - t < AUTH_WINDOW_MS);
  hits.push(now);
  authHits.set(ip, hits);
  if (authHits.size > 10_000) {
    for (const [key, list] of authHits) {
      if (list.every((t) => now - t >= AUTH_WINDOW_MS)) authHits.delete(key);
    }
  }
  return hits.length > AUTH_MAX;
}

/* Wishlist spam stop: a signed-in account may write REQUEST_MAX wishes an
 * hour. In memory on purpose — a restart clearing the window costs nothing,
 * and the point is to stop a bored player, not a determined one. */
const requestHits = new Map(); // userId -> recent wish timestamps

function requestRateLimited(userId) {
  const now = Date.now();
  const hits = (requestHits.get(userId) ?? []).filter((t) => now - t < REQUEST_WINDOW_MS);
  requestHits.set(userId, hits);
  if (hits.length >= REQUEST_MAX) return true;
  hits.push(now);
  if (requestHits.size > 10_000) {
    for (const [key, list] of requestHits) {
      if (list.every((t) => now - t >= REQUEST_WINDOW_MS)) requestHits.delete(key);
    }
  }
  return false;
}

/** The wishlist as one caller sees it: a weighted vote count instead of voter
 *  ids, whether this caller is one of them, and this caller's own vote
 *  weight for the board header. Off means off: an empty board and
 *  `enabled:false`. The competition's numbers ride along so the client never
 *  guesses them: the deadline string (one source: store.mjs) and whether this
 *  caller cleared the top-10 gate to vote at all. */
function requestBoard(user) {
  const enabled = store.features().requests === true;
  if (!enabled) return { enabled: false, requests: [] };
  return {
    enabled: true,
    // this caller's own multiplier, straight off the leaderboard: the
    // header's YOUR VOTE chip is the server's math, not the client's guess
    weight: user ? store.voteWeight(user.id) : 1,
    // the competition's rules, for the card, the countdown and the graying
    endsAt: COMPETITION_END,
    maxVotes: VOTE_SLOTS,
    canVote: user ? store.voteEligible(user.id) : false,
    requests: store.listRequests().map((r) => ({
      id: r.id, username: r.username, text: r.text, at: r.at,
      votes: r.votes.reduce((n, v) => n + v.weight, 0),
      voted: user ? r.votes.some((v) => v.userId === user.id) : false,
    })),
  };
}

function readRawBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let received = 0;
    let overflow = false;
    req.on('data', (chunk) => {
      received += chunk.length;
      if (received > limit) {
        overflow = true;
        chunks.length = 0;
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (overflow) return reject(new StoreError(413, 'payload_too_large', 'upload too large'));
      resolve(Buffer.concat(chunks));
    });
    req.on('error', () => reject(new StoreError(400, 'read_error', 'could not read upload')));
  });
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let received = 0;
    let overflow = false;
    req.on('data', (chunk) => {
      received += chunk.length;
      if (received > BODY_LIMIT_BYTES) {
        overflow = true;
        chunks.length = 0; // keep draining, stop buffering
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (overflow) {
        return reject(
          new StoreError(413, 'payload_too_large', `JSON body must be under ${BODY_LIMIT_BYTES} bytes`),
        );
      }
      if (received === 0) return resolve({});
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
          return reject(new StoreError(400, 'invalid_json', 'JSON object expected'));
        }
        resolve(parsed);
      } catch {
        reject(new StoreError(400, 'invalid_json', 'request body must be valid JSON'));
      }
    });
    req.on('error', () => reject(new StoreError(400, 'read_error', 'could not read request body')));
  });
}
async function handle(req, res, pathname) {
  if (!KNOWN_PATHS.has(pathname)) {
    return send(res, 404, { error: 'not_found' });
  }

  const token = parseCookies(req)[SESSION_COOKIE];
  const user = token ? store.userForToken(token) : null;

  if (pathname === '/api/me') {
    if (req.method !== 'GET') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    return send(res, 200, {
      user, features: store.features(), bests: store.bestsFor(user.id),
      // the one-time requests card: signed in, board on, never seen yet
      requestNudge: store.features().requests === true && !store.hasRequestsSeen(user.id),
    });
  }

  if (pathname === '/api/times') {
    if (req.method === 'GET') {
      const asked = new URL(req.url, 'http://localhost').searchParams.get('map');
      // the whole-hierarchy view: every map's full board, every ranked player
      if (asked === 'all') {
        const boards = {};
        for (const id of Object.keys(mapNames())) boards[id] = store.topTimes(id, Infinity);
        return send(res, 200, { all: boards, features: store.features() });
      }
      const map = asked && MAP_RE.test(asked) ? asked : DEFAULT_MAP;
      const board = { map, times: store.topTimes(map), features: store.features() };
      // the ghost is payload, not just a flag: only a player who may see the
      // feature receives the line, so a hidden feature leaks nothing
      if (store.featureVisible('ghost', user)) {
        const ghost = store.ghostFor(map);
        if (ghost) board.ghost = ghost;
      }
      return send(res, 200, board);
    }
    // one path, two verbs: the GET handling returns above, so anything still
    // here is a submit. The full-board split once made this unreachable —
    // every lap came back 405 — keep the verbs in the same block
    if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    const body = await readJsonBody(req);
    const map = typeof body.map === 'string' ? body.map : DEFAULT_MAP;
    // Validate the submitted lap against the circuit before it reaches the
    // board. Shortcuts, teleports and missing/edited traces are rejected.
    const verdict = validateLap(map, body.ms, body.trace);
    if (!verdict.ok) {
      console.log(`[anticheat] reject ${user.username} ${map} ${body.ms}ms: ${verdict.reason}`);
      return send(res, 422, { error: 'invalid_trace', reason: verdict.reason });
    }
    // Bot gate: the line was clean, but a script can drive a clean line with no
    // hands. Three verdicts, all under the `botguard` flag — an accepted lap can
    // be deleted later, a rejected one is gone, so the flag stays the switch:
    //   no input            — the proof shows a lap nobody steered
    //   implausible count   — the proof's sample count fits no recorder clock
    //   repeated lap time    — the same millisecond time, over and over
    // A lap without a proof is refused too: every client built since the
    // recorder ships one, so only an old tab or a non-client script sends none.
    const guardOn = store.features().botguard === true;
    const proof = readProof(body.proof);
    const bot = checkProof(proof, body.ms);
    let botReason = null;
    if (bot.state === 'bot') botReason = bot.reason;
    else if (!proof) botReason = 'input proof missing';
    else if (store.identicalLapCount(user.id, map, body.ms) >= 2) botReason = 'repeated lap time';
    if (botReason) {
      if (guardOn) {
        console.log(`[botguard] reject ${user.username} ${map} ${body.ms}ms: ${botReason}`);
        return send(res, 422, { error: 'suspected_bot', reason: botReason });
      }
      console.log(`[botguard] would-reject ${user.username} ${map} ${body.ms}ms: ${botReason}`);
    }
    const car = typeof body.car === 'string' && body.car.trim()
      ? body.car.trim().slice(0, 32)
      : null;
    const variant = Number.isInteger(body.variant) && body.variant >= 0 && body.variant <= 9
      ? body.variant
      : null;
    // the slide buys time off the lap clock: the server replays the drift
    // combo from the trace's slip samples and discounts it itself — a bonus
    // the client merely claims is worth nothing, the samples are the claim
    const bonusMs = driftDiscount(body.ms, body.trace, variant);
    const effMs = body.ms - bonusMs;
    const times = store.submitTime(user, effMs, map, body.trace, verdict.summary, car, variant, { rawMs: body.ms, bonusMs });
    // the board side of the journal: a lap that was never sent and a lap that
    // was sent and accepted have to look different to whoever reads the log
    const s = verdict.summary;
    console.log(
      `[times] ${user.username} ${map} ${effMs}ms (raw ${body.ms}ms · drift ${bonusMs}ms) ${car ?? 'unknown car'} · ` +
      `${s.pathLength} m · ${s.blinks} blink${s.blinks === 1 ? '' : 's'} · ` +
      `off ${s.maxOffTrack} m · ${s.samples} samples`,
    );
    // every submit answers with the player's own board-validated bests, so
    // the stats page reads anticheat data instead of local guesses
    return send(res, 200, { times, bests: store.bestsFor(user.id) });
  }

  if (pathname === '/api/runs') {
    if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    const body = await readRawBody(req, RUN_UPLOAD_LIMIT);
    const meta = saveRun(user, body, req.headers['content-type']);
    return send(res, 200, { ok: true, ...meta });
  }

  if (pathname === '/api/requests') {
    // the board is public to read: a guest sees what the room is asking for
    if (req.method === 'GET') return send(res, 200, requestBoard(user));
    if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
    // off means off, and it is read per request, so the admin switch lands on
    // the next click without a restart
    if (store.features().requests !== true) return send(res, 403, { error: 'feature_disabled' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    const body = await readJsonBody(req);
    // only a wish that would actually be stored spends a slot of the hour
    if (requestRateLimited(user.id)) return send(res, 429, { error: 'too_many_requests' });
    const created = store.addRequest(user, body.text); // 400 invalid_text
    console.log(`[requests] ${user.username}: ${created.text}`);
    return send(res, 200, { ok: true, id: created.id });
  }

  if (pathname === '/api/requests/vote') {
    if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
    if (store.features().requests !== true) return send(res, 403, { error: 'feature_disabled' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    const body = await readJsonBody(req);
    // the weight is this server's own math off the leaderboard, computed at
    // vote time — a client-sent weight is never read, and a rank lost since
    // the last click lands on the next vote, not the one already cast
    return send(res, 200, store.voteRequest(user, body.id, store.voteWeight(user.id)));
  }

  // /api/requests/seen — the one-time card's bookkeeping: this account has
  // now met the board, so it never gets the nudge again. Not feature-gated:
  // marking seen is idempotent and costs nothing with the board closed.
  if (pathname === '/api/requests/seen') {
    if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    store.markRequestsSeen(user.id);
    return send(res, 200, { ok: true });
  }

  // /api/requests/delete — the owner's broom: only an admin can take a wish
  // off the board, and it needs no flag (closing the wishlist keeps it cleanable)
  if (pathname === '/api/requests/delete') {
    if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    if (!store.isAdmin(user)) return send(res, 403, { error: 'forbidden' });
    const body = await readJsonBody(req);
    if (typeof body.id !== 'string' || !body.id) return send(res, 400, { error: 'invalid_id' });
    if (!store.removeRequest(body.id)) return send(res, 404, { error: 'not_found' });
    console.log(`[requests] ${user.username} removed wish ${body.id}`);
    return send(res, 200, { ok: true });
  }

  if (pathname === '/api/admin/runs') {
    if (req.method !== 'GET') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    if (!store.isAdmin(user)) return send(res, 403, { error: 'forbidden' });
    return send(res, 200, listRuns());
  }

  if (pathname === '/api/admin/stats') {
    if (req.method !== 'GET') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    if (!store.isAdmin(user)) return send(res, 403, { error: 'forbidden' });
    return send(res, 200, store.stats(mapNames()));
  }

  if (pathname.startsWith('/api/admin/')) {
    if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    if (!store.isAdmin(user)) return send(res, 403, { error: 'forbidden' });
    const body = await readJsonBody(req);
    if (pathname === '/api/admin/delete-time') {
      return send(res, 200, store.deleteTime(body.map, body.username));
    }
    if (pathname === '/api/admin/feature') {
      return send(res, 200, { features: store.setFeature(body.feature, body.enabled) });
    }
    // /api/admin/clear-map
    return send(res, 200, store.clearTimes(body.map));
  }

  if (pathname === '/api/logout') {
    if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
    store.destroySession(token);
    res.setHeader('Set-Cookie', clearSessionCookie());
    return send(res, 204);
  }

  if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });

  // /api/signup and /api/login — rate-limited auth attempts.
  if (authRateLimited(req)) {
    return send(res, 429, { error: 'too_many_attempts' });
  }
  const body = await readJsonBody(req);

  if (pathname === '/api/signup') {
    if (turnstileSecret) {
      const human = await verifyTurnstile(body.turnstileToken);
      if (!human) {
        console.log(`[turnstile] reject signup for ${body.username}: ${body.turnstileToken ? 'token failed' : 'no token'}`);
        return send(res, 403, { error: 'human_check_failed' });
      }
    }
    const created = store.signup(body.username, body.password); // StoreError -> status/code
    res.setHeader('Set-Cookie', sessionCookie(store.createSession(created.id)));
    return send(res, 200, { user: created });
  }

  // /api/login
  const found = store.login(body.username, body.password);
  if (!found) return send(res, 401, { error: 'invalid username or password' });
  res.setHeader('Set-Cookie', sessionCookie(store.createSession(found.id)));
  return send(res, 200, { user: found });
}
const server = http.createServer((req, res) => {
  const startedAt = Date.now();
  let pathname = req.url;
  try {
    pathname = new URL(req.url, 'http://localhost').pathname;
  } catch {
    /* keep raw url */
  }
  res.on('finish', () => {
    console.log(`${req.method} ${pathname} ${res.statusCode} ${Date.now() - startedAt}ms`);
  });
  handle(req, res, pathname).catch((err) => {
    if (err instanceof StoreError) return send(res, err.status, { error: err.code });
    console.error('[api] unexpected error:', err);
    if (!res.headersSent) return send(res, 500, { error: 'internal_error' });
    res.destroy();
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Pixel Drift API listening on http://${HOST}:${PORT} (db: ${store.dataPath})`);
});
function shutdown() {
  console.log('[api] shutting down');
  store.close();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('exit', () => store.close());
