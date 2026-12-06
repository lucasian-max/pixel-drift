#!/usr/bin/env node
// server/api.mjs — accounts, solo leaderboard and WebSocket room races.
// Binds 127.0.0.1:8790; the web server proxies /api including upgrades.
//
// Run: node server/api.mjs   (or: npm run api)
//

import http from 'node:http';
import { WebSocketServer } from 'ws';
import { Rooms, ROOM_CODE_RE, TICK_MS } from './rooms.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  Store,
  StoreError,
  SESSION_COOKIE,
  SESSION_TTL_MS,
  DEFAULT_MAP,
} from './store.mjs';
import { validateLap, mapNames } from './anticheat.mjs';
import { legacyLayoutId } from '../src/layout-id.mjs';
import { formerMesaTraceLayout, frostbiteTraceLayout, sakuraTraceLayout } from '../src/layout-cutover.mjs';
import { readProof, checkProof } from './botguard.mjs';
import { driftDiscount } from './drift.mjs';
import { saveRun, listRuns, RUN_UPLOAD_LIMIT } from './runs.mjs';
import { AnalyticsStore } from './analytics.mjs';
import { buildAdminAnalytics } from './admin-stats.mjs';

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

const BODY_LIMIT_BYTES = 32768;
const LAP_BODY_LIMIT_BYTES = 192 * 1024; // trace points plus lap metadata
const AUTH_WINDOW_MS = 60_000; // 10 signup/login attempts per IP per 60s
const AUTH_MAX = 10;
const MAP_RE = /^[a-z0-9_-]{1,32}$/; // must match Store's map validation
const KNOWN_PATHS = new Set([
  '/api/signup',
  '/api/login',
  '/api/logout',
  '/api/me',
  '/api/rooms',
  '/api/times',
  '/api/admin/delete-time',
  '/api/admin/clear-map',
  '/api/admin/feature',
  '/api/admin/stats',
  '/api/admin/laps',
  '/api/admin/rejections',
  '/api/admin/users',
  '/api/admin/analytics',
  '/api/telemetry',
  '/api/runs',
  '/api/admin/runs',
]);

const rooms = new Rooms();
const store = new Store(path.join(dataDir, 'db.json'));
const analytics = new AnalyticsStore(path.join(dataDir, 'analytics.json'));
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

/* CORS: the jam build runs on itch's CDN, so those two embed origins are the
 * only foreign hosts answered cross-origin — the itch page can read a board,
 * and a signed-in player there can carry a session and post laps. Every other
 * foreign host gets no CORS headers, which the client reads as offline, the
 * same as the static mirror. The allowlist is env-extendable (CORS_ORIGINS,
 * comma-separated) so a new host is one restart away. */
const CORS_ORIGINS = (process.env.CORS_ORIGINS
  ?? 'https://html-classic.itch.zone,https://html.itch.zone,https://v6p9d9t4.ssl.hwcdn.net,https://admin-drift.lucasian.tech')
  .split(',').map((s) => s.trim()).filter(Boolean);
const GAMEPIX_ORIGINS = (process.env.GAMEPIX_ORIGINS ?? '')
  .split(',').map((s) => s.trim()).filter((s) => /^https?:\/\/[^/]+$/.test(s));
function allowedEmbed(origin) {
  return CORS_ORIGINS.includes(origin) || GAMEPIX_ORIGINS.includes(origin);
}
function applyCors(req, res) {
  const origin = req.headers.origin;
  if (typeof origin !== 'string' || !allowedEmbed(origin)) return false;
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Vary', 'Origin');
  return true;
}

/* the cookie is the session on the game's own host; inside the itch embed the
 * browser refuses third-party cookies, so the session token also rides an
 * Authorization header, kept by the client in its own storage. Both paths
 * land on the same session table; the cookie still leads wherever it works. */
function bearerToken(req) {
  const header = req.headers.authorization;
  if (typeof header === 'string' && header.startsWith('Bearer ')) return header.slice(7);
  return null;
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

function sessionCookie(token, crossSite = false) {
  const maxAge = Math.floor(SESSION_TTL_MS / 1000); // 604800 = 7 days
  /* a cross-site embed's fetch only carries a cookie marked SameSite=None, and
     None without Secure is refused outright — the tunnel is always https, so
     it holds. The main site keeps its Lax cookie untouched */
  const site = crossSite ? 'SameSite=None; Secure' : 'SameSite=Lax';
  return `${SESSION_COOKIE}=${token}; HttpOnly; ${site}; Path=/; Max-Age=${maxAge}`;
}

function clearSessionCookie(crossSite = false) {
  const site = crossSite ? 'SameSite=None; Secure' : 'SameSite=Lax';
  return `${SESSION_COOKIE}=; HttpOnly; ${site}; Path=/; Max-Age=0`;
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

function readJsonBody(req, limit = BODY_LIMIT_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let received = 0;
    let overflow = false;
    req.on('data', (chunk) => {
      received += chunk.length;
      if (received > limit) {
        overflow = true;
        chunks.length = 0; // keep draining, stop buffering
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (overflow) {
        return reject(
          new StoreError(413, 'payload_too_large', `JSON body must be under ${limit} bytes`),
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
function boardFor(map, user, times = store.topTimes(map)) {
  const ghost = store.featureVisible('ghost', user) ? store.ghostFor(map) : null;
  return { map, layout: store.layoutFor(map), times, features: store.features(), ...(ghost ? { ghost } : {}) };
}

async function handle(req, res, pathname, embed = false) {
  if (!KNOWN_PATHS.has(pathname)) {
    return send(res, 404, { error: 'not_found' });
  }

  const token = bearerToken(req) ?? parseCookies(req)[SESSION_COOKIE];
  const user = token ? store.userForToken(token) : null;

  if (pathname === '/api/rooms') {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET') {
      const code = (url.searchParams.get('room') ?? '').toUpperCase();
      if (!ROOM_CODE_RE.test(code)) return send(res, 400, { error: 'invalid_room' });
      const room = rooms.rooms.get(code);
      return room ? send(res, 200, rooms.summary(room)) : send(res, 404, { error: 'not_found' });
    }
    if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
    if (rooms.rateLimited(clientIp(req))) return send(res, 429, { error: 'too_many_rooms' });
    const body = await readJsonBody(req);
    const code = typeof body.room === 'string' ? body.room.toUpperCase() : '';
    const map = body.map ?? DEFAULT_MAP;
    if ((code && !ROOM_CODE_RE.test(code)) || !Object.hasOwn(mapNames(), map)) {
      return send(res, 400, { error: 'invalid_room' });
    }
    const invite = body.invite === true;
    const room = invite ? rooms.rooms.get(code) : code ? rooms.get(code, map) : rooms.create(map);
    if (invite) {
      const problem = rooms.inviteProblem(room);
      if (problem) return send(res, problem.code === 4006 ? 404 : 409, { error: problem.error });
    }
    if (!room) return send(res, 503, { error: 'no_room_codes' });
    // A browser WS cannot set Authorization. Exchange the bearer/cookie for
    // a short-lived, single-use room ticket; the session stays out of URLs.
    return send(res, 200, { ...rooms.summary(room), ticket: rooms.ticket(room, user, invite) });
  }

  if (pathname === '/api/me') {
    if (req.method !== 'GET') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    return send(res, 200, {
      user, features: store.features(), bests: store.bestsFor(user.id), layouts: store.layouts,
    });
  }

  if (pathname === '/api/times') {
    if (req.method === 'GET') {
      const asked = new URL(req.url, 'http://localhost').searchParams.get('map');
      // the whole-hierarchy view: every map's full board, every ranked player
      if (asked === 'all') {
        const boards = {};
        for (const id of Object.keys(mapNames())) boards[id] = store.topTimes(id, Infinity);
        return send(res, 200, { all: boards, features: store.features(), layouts: store.layouts });
      }
      const map = asked && MAP_RE.test(asked) ? asked : DEFAULT_MAP;
      return send(res, 200, boardFor(map, user));
    }
    // one path, two verbs: the GET handling returns above, so anything still
    // here is a submit. The full-board split once made this unreachable —
    // every lap came back 405 — keep the verbs in the same block
    if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    const body = await readJsonBody(req, LAP_BODY_LIMIT_BYTES);
    const map = typeof body.map === 'string' ? body.map : DEFAULT_MAP;
    const car = typeof body.car === 'string' && body.car.trim()
      ? body.car.trim().slice(0, 32)
      : null;
    const variant = Number.isInteger(body.variant) && body.variant >= 0 && body.variant <= 9
      ? body.variant
      : null;
    const samples = Array.isArray(body.trace) ? body.trace.length : null;
    const layout = store.layoutFor(map);
    const tracedLegacyLayout = map === 'alpine' ? frostbiteTraceLayout
      : map === 'sakura' ? sakuraTraceLayout
      : map === 'mesa' ? formerMesaTraceLayout : undefined;
    const submittedLayout = body.layout ?? tracedLegacyLayout?.(body.trace) ?? legacyLayoutId(map);
    if (layout !== undefined && submittedLayout !== layout) {
      const reason = 'track layout changed · reload the game';
      store.recordRejection({
        kind: 'layout_mismatch', enforced: true, user, map, layout,
        submittedLayout, ms: body.ms, car, variant, reason, samples,
      });
      return send(res, 422, { error: 'layout_mismatch', reason });
    }
    // Validate the submitted lap against the circuit before it reaches the
    // board. Shortcuts, teleports and missing/edited traces are rejected.
    const verdict = validateLap(map, body.ms, body.trace);
    if (!verdict.ok) {
      store.recordRejection({
        kind: 'anticheat', enforced: true, user, map, layout,
        ms: body.ms, car, variant, reason: verdict.reason, samples,
      });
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
      store.recordRejection({
        kind: 'botguard', enforced: guardOn, user, map, layout,
        ms: body.ms, car, variant, reason: botReason, samples, proof,
      });
      if (guardOn) {
        console.log(`[botguard] reject ${user.username} ${map} ${body.ms}ms: ${botReason}`);
        return send(res, 422, { error: 'suspected_bot', reason: botReason });
      }
      console.log(`[botguard] would-reject ${user.username} ${map} ${body.ms}ms: ${botReason}`);
    }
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
    return send(res, 200, { ...boardFor(map, user, times), bests: store.bestsFor(user.id), layouts: store.layouts });
  }

  if (pathname === '/api/runs') {
    if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    const body = await readRawBody(req, RUN_UPLOAD_LIMIT);
    const meta = saveRun(user, body, req.headers['content-type']);
    return send(res, 200, { ok: true, ...meta });
  }

  if (pathname === '/api/admin/runs') {
    if (req.method !== 'GET') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    if (!store.isAdmin(user)) return send(res, 403, { error: 'forbidden' });
    return send(res, 200, listRuns());
  }

  if (pathname === '/api/telemetry') {
    if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
    const ip = clientIp(req);
    if (analytics.rateLimited(ip)) return send(res, 204);
    try {
      const body = await readJsonBody(req, 2048);
      analytics.record(body, {
        ip,
        ua: req.headers['user-agent'] || '',
        origin: req.headers.origin || '',
        host: req.headers.host || '',
      });
    } catch {
      /* ignore malformed telemetry */
    }
    return send(res, 204);
  }

  if (pathname === '/api/admin/analytics') {
    if (req.method !== 'GET') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    if (!store.isAdmin(user)) return send(res, 403, { error: 'forbidden' });
    const url = new URL(req.url, 'http://localhost');
    const range = url.searchParams.get('range') || '7d';
    const layoutScope = url.searchParams.get('layout') || 'current';
    return send(res, 200, buildAdminAnalytics({
      store,
      rooms,
      analytics,
      mapNames: mapNames(),
      runs: listRuns(),
      range,
      layoutScope,
    }));
  }

  if (pathname === '/api/admin/stats') {
    if (req.method !== 'GET') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    if (!store.isAdmin(user)) return send(res, 403, { error: 'forbidden' });
    const liveRoomList = [...rooms.rooms.values()].map((r) => rooms.summary(r));
    const liveRooms = {
      count: liveRoomList.length,
      racers: liveRoomList.reduce((sum, r) => sum + r.racers.length, 0),
      rooms: liveRoomList,
    };
    return send(res, 200, store.stats(mapNames(), { liveRooms }));
  }

  if (pathname === '/api/admin/laps') {
    if (req.method !== 'GET') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    if (!store.isAdmin(user)) return send(res, 403, { error: 'forbidden' });
    const params = new URL(req.url, 'http://localhost').searchParams;
    return send(res, 200, store.queryLaps({
      map: params.get('map') || null,
      username: params.get('username') || null,
      car: params.get('car') || null,
      layout: params.get('layout') || null,
      from: params.get('from') || null,
      to: params.get('to') || null,
      limit: params.get('limit') ?? undefined,
      offset: params.get('offset') ?? undefined,
      order: params.get('order') === 'asc' ? 'asc' : 'desc',
    }));
  }

  if (pathname === '/api/admin/rejections') {
    if (req.method !== 'GET') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    if (!store.isAdmin(user)) return send(res, 403, { error: 'forbidden' });
    const params = new URL(req.url, 'http://localhost').searchParams;
    const rawEnforced = params.get('enforced');
    const enforced = rawEnforced === 'true' ? true : rawEnforced === 'false' ? false : null;
    return send(res, 200, store.queryRejections({
      kind: params.get('kind') || null,
      enforced,
      map: params.get('map') || null,
      username: params.get('username') || null,
      from: params.get('from') || null,
      to: params.get('to') || null,
      limit: params.get('limit') ?? undefined,
      offset: params.get('offset') ?? undefined,
      order: params.get('order') === 'asc' ? 'asc' : 'desc',
    }));
  }

  if (pathname === '/api/admin/users') {
    if (req.method !== 'GET') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    if (!store.isAdmin(user)) return send(res, 403, { error: 'forbidden' });
    return send(res, 200, store.listUsers());
  }

  if (pathname.startsWith('/api/admin/')) {
    if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
    if (!user) return send(res, 401, { error: 'unauthorized' });
    if (!store.isAdmin(user)) return send(res, 403, { error: 'forbidden' });
    const body = await readJsonBody(req);
    if (pathname === '/api/admin/delete-time') {
      return send(res, 200, { ...store.deleteTime(body.map, body.username), layout: store.layoutFor(body.map) });
    }
    if (pathname === '/api/admin/feature') {
      return send(res, 200, { features: store.setFeature(body.feature, body.enabled) });
    }
    // /api/admin/clear-map
    return send(res, 200, { ...store.clearTimes(body.map), layout: store.layoutFor(body.map) });
  }

  if (pathname === '/api/logout') {
    if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });
    store.destroySession(token);
    res.setHeader('Set-Cookie', clearSessionCookie(embed));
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
        const reason = body.turnstileToken ? 'token failed' : 'no token';
        store.recordRejection({
          kind: 'turnstile', enforced: true, username: body.username, reason,
        });
        console.log(`[turnstile] reject signup for ${body.username}: ${reason}`);
        return send(res, 403, { error: 'human_check_failed' });
      }
    }
    const created = store.signup(body.username, body.password); // StoreError -> status/code
    const signupToken = store.createSession(created.id);
    res.setHeader('Set-Cookie', sessionCookie(signupToken, embed));
    return send(res, 200, { user: created, token: signupToken });
  }

  // /api/login
  const found = store.login(body.username, body.password);
  if (!found) return send(res, 401, { error: 'invalid username or password' });
  const loginToken = store.createSession(found.id);
  res.setHeader('Set-Cookie', sessionCookie(loginToken, embed));
  return send(res, 200, { user: found, token: loginToken });
}
const server = http.createServer((req, res) => {
  const startedAt = Date.now();
  let pathname = req.url;
  try {
    pathname = new URL(req.url, 'http://localhost').pathname;
  } catch {
    /* keep raw url */
  }
  const embed = applyCors(req, res);
  /* the preflight a cross-origin POST needs: answered for the allowed embeds
     alone, and every other OPTIONS dies here as 405 */
  if (req.method === 'OPTIONS') {
    if (embed) {
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      return res.end();
    }
    res.statusCode = 405;
    return res.end();
  }
  res.on('finish', () => {
    /* the origin rides the log line: a cross-origin embed that is being
       refused reads exactly like a healthy same-origin boot without it */
    const origin = typeof req.headers.origin === 'string' ? ` origin=${req.headers.origin}` : '';
    console.log(`${req.method} ${pathname} ${res.statusCode} ${Date.now() - startedAt}ms${origin}`);
  });
  handle(req, res, pathname, embed).catch((err) => {
    if (err instanceof StoreError) return send(res, err.status, { error: err.code });
    console.error('[api] unexpected error:', err);
    if (!res.headersSent) return send(res, 500, { error: 'internal_error' });
    res.destroy();
  });
});

const wss = new WebSocketServer({ noServer: true, maxPayload: 4096 });
const roomTick = setInterval(() => rooms.tick(), TICK_MS);
const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.alive === false) { ws.terminate(); continue; }
    ws.alive = false;
    ws.ping();
  }
}, 30000);
server.on('upgrade', (req, socket, head) => {
  let url;
  try { url = new URL(req.url, 'http://localhost'); } catch { socket.destroy(); return; }
  if (url.pathname !== '/api/ws') { socket.destroy(); return; }
  const origin = req.headers.origin;
  // Use the embed CORS allowlist as well as the current same-origin hosts.
  if (origin) {
    let host;
    try { host = new URL(origin).hostname; } catch { socket.destroy(); return; }
    const local = ['localhost', '127.0.0.1', 'drift.lucasian.tech', 'admin-drift.lucasian.tech',
      'devdrift.lucasian.tech', 'drift.iammridul.me', 'iammridul.me'].includes(host);
    if (!local && !allowedEmbed(origin)) { socket.destroy(); return; }
  }
  const code = (url.searchParams.get('room') ?? '').toUpperCase();
  if (!ROOM_CODE_RE.test(code)) { socket.destroy(); return; }
  // The circuit the room is built on rides the upgrade as well as the create:
  // a shared link that opens the room itself lands on its own track. A name
  // off the list is refused exactly like a bad code, and an existing room
  // keeps the circuit it was opened on.
  const askedMap = url.searchParams.get('map');
  if (askedMap !== null && !Object.hasOwn(mapNames(), askedMap)) { socket.destroy(); return; }
  const ticket = url.searchParams.get('ticket');
  const identity = ticket ? rooms.consumeTicket(ticket, code) : null;
  if (ticket && !identity) { socket.destroy(); return; }
  const room = identity?.invite ? rooms.rooms.get(code) : rooms.get(code, askedMap ?? DEFAULT_MAP);
  // Existing same-origin cookies still work; embeds use the ticket.
  const cookie = parseCookies(req)[SESSION_COOKIE];
  const user = identity ? identity.user : cookie ? store.userForToken(cookie) : null;
  wss.handleUpgrade(req, socket, head, (ws) => {
    ws.alive = true;
    ws.on('pong', () => { ws.alive = true; });
    if (identity?.invite) {
      const problem = rooms.inviteProblem(room);
      if (problem) { ws.close(problem.code, problem.error); return; }
    }
    rooms.join(ws, room, user);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Pixel Drift API listening on http://${HOST}:${PORT} (db: ${store.dataPath})`);
});
function shutdown() {
  console.log('[api] shutting down');
  store.close();
  analytics.close();
  clearInterval(roomTick);
  clearInterval(heartbeat);
  for (const ws of wss.clients) ws.close(1001, 'server shutting down');
  wss.close();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('exit', () => { store.close(); analytics.close(); });
