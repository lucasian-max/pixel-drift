// server/store.mjs — dependency-free accounts + leaderboard store.
// Uses only node:fs, node:path, node:crypto. No external packages.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const SESSION_COOKIE = 'sd_session';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
export const USERNAME_RE = /^[a-z0-9_]{3,16}$/;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 200;
export const TIME_MIN_MS = 1_000;   // trusted times: only reject nonsense
export const TIME_MAX_MS = 1_800_000;
export const DEFAULT_MAP = 'coast';
export const MAP_RE = /^[a-z0-9_-]{1,32}$/;
export const ROLE_ADMIN = 'admin';
export const ROLE_PLAYER = 'player';
/** Gated features: public availability lives in db.features, one flag each.
 *  Add a name here to gate another one. */
export const FEATURES = ['ghost', 'lapbar', 'botguard', 'requests'];

/** Features that ship OFF and stay OFF until an admin turns one on. A gate
 *  that rejects laps cannot default to public like a cosmetic flag can: the
 *  first lap it refuses is refused for good, and every client tab opened
 *  before the gate shipped carries no proof to judge. `requests` is the
 *  temporary wishlist board: off until the owner opens it, and off again the
 *  moment he closes it, without a redeploy. */
export const FEATURES_DEFAULT_OFF = ['botguard', 'requests'];

/** The wishlist board: one player's ask, short enough to read in a row. */
export const REQUEST_TEXT_MIN = 2;
export const REQUEST_TEXT_MAX = 80;

/** The owner's vote system, F1-style: a vote weighs the sum of the points
 *  your ranks earn — rank 1 on a map is 4, rank 2 is 3, rank 3 is 2, every
 *  other top-10 rank is 1 — added across every circuit. The cap is the
 *  all-gold five-map 20: a rule, not an observation — a sixth circuit some
 *  day must not hand out more than the boards promised. */
export const VOTE_WEIGHT_CAP = 20;

/* ---- the feature competition (temporary: delete this block at submission) -
   The owner's announcement, enforced here rather than trusted from clients:
   one wish each, three active votes each, a top-10 time on some map to vote
   at all, and a hard stop. COMPETITION_END is the single source — the board
   payload carries the string to the client, so the countdown pill and the
   server's cutoff are the same moment. */
export const COMPETITION_END = '2026-11-30T14:00:00+11:00'; // Monday 2pm AEDT
const COMPETITION_END_MS = Date.parse(COMPETITION_END);
export const REQUESTS_PER_USER = 1;
export const VOTE_SLOTS = 3;      // a 4th active vote is refused
export const VOTE_RANK_GATE = 10; // top-10 (inclusive) on any map to vote

/** True once the competition is over: the board is read-only from then on.
 *  The store's clock (Store.now) is overridable so tests can sit on either
 *  side of the line without waiting for the real Monday. */
export function competitionEnded(now = Date.now()) {
  return now >= COMPETITION_END_MS;
}

/** Admin names come from SPRITE_ADMINS and/or server/data/admins.json,
 *  never from the client. The data folder is gitignored. */
function loadAdminNames(dataPath) {
  const names = new Set();
  for (const part of String(process.env.SPRITE_ADMINS ?? '').split(/[,\s]+/)) {
    if (part) names.add(part);
  }
  try {
    const file = path.join(path.dirname(dataPath), 'admins.json');
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (Array.isArray(parsed)) for (const name of parsed) {
      if (typeof name === 'string' && name) names.add(name);
    }
  } catch {
    /* no admins file is fine */
  }
  return names;
}

const SCRYPT = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const KEYLEN = 64; // bytes -> 128 hex chars
const SAVE_DEBOUNCE_MS = 1000; // at most one disk write per second
const DUMMY_SALT = '00'.repeat(16); // burn time on unknown-user logins

export class StoreError extends Error {
  constructor(status, code, message) {
    super(message ?? code);
    this.name = 'StoreError';
    this.status = status;
    this.code = code;
  }
}

export function hashPassword(password, saltHex) {
  return crypto
    .scryptSync(String(password), Buffer.from(saltHex, 'hex'), KEYLEN, SCRYPT)
    .toString('hex');
}

export function verifyPassword(password, saltHex, hashHex) {
  const expected = Buffer.from(String(hashHex), 'hex');
  const actual = Buffer.from(hashPassword(password, saltHex), 'hex');
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

/** Every feature name the game knows. Features are PUBLIC by default (the
 *  owner ships straight to players); the map only exists to turn one OFF,
 *  so a value of false (or a db from before this map) still hides it only
 *  when explicitly demanded. Features in FEATURES_DEFAULT_OFF are the other
 *  way round: off until the map says true. */
function readFeatures(raw) {
  const out = {};
  const known = raw && typeof raw === 'object' ? raw : null;
  for (const name of FEATURES) {
    out[name] = FEATURES_DEFAULT_OFF.includes(name)
      ? !!(known && known[name] === true)
      : !(known && known[name] === false);
  }
  return out;
}

export function emptyDb() {
  return {
    users: [], sessions: {}, times: [], laps: [], requests: [],
    features: readFeatures(null),
  };
}

export class Store {
  constructor(dataPath) {
    this.dataPath = dataPath;
    this.admins = loadAdminNames(dataPath);
    this.db = emptyDb();
    this.sessions = new Map(); // token -> { userId, expires }
    this._timer = null;
    this._dirty = false;
    this._load();
    fs.mkdirSync(path.dirname(this.dataPath), { recursive: true });
  }
  _load() {
    let raw;
    try {
      raw = fs.readFileSync(this.dataPath, 'utf8');
    } catch {
      return; // no file yet — fresh start
    }
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      // Corrupt db: set it aside and start fresh rather than crash the game.
      try {
        fs.renameSync(this.dataPath, `${this.dataPath}.corrupt`);
      } catch {
        /* ignore */
      }
      console.error(
        `[store] could not parse ${this.dataPath} (${err.message}); started fresh, old file kept as .corrupt`,
      );
      return;
    }
    this.db = {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: {},
      times: Array.isArray(parsed.times) ? parsed.times : [],
      laps: Array.isArray(parsed.laps) ? parsed.laps : [],
      requests: Array.isArray(parsed.requests) ? parsed.requests : [],
      features: readFeatures(parsed.features),
    };
    // Votes used to be bare account ids; they are entries with a weight now.
    // A db from before the rank system keeps every old vote at weight 1 —
    // exactly what it counted for all those years.
    for (const r of this.db.requests) {
      r.votes = (Array.isArray(r.votes) ? r.votes : [])
        .map((v) => (typeof v === 'string' ? { userId: v, weight: 1 } : v))
        .filter((v) => v && typeof v.userId === 'string');
    }
    // seed the lap history once from pre-history best times
    if (!Array.isArray(parsed.laps) && this.db.times.length > 0) {
      this.db.laps = this.db.times.map((t) => ({
        userId: t.userId, username: t.username, ms: t.ms, at: t.at, map: t.map,
        summary: null, migrated: true,
      }));
      this._scheduleSave();
    }
    this._syncRoles();
    const now = Date.now();
    const stored =
      parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {};
    for (const [token, s] of Object.entries(stored)) {
      if (!s || typeof s.expires !== 'number' || s.expires <= now) continue;
      if (!this._userById(s.userId)) continue;
      this.sessions.set(token, { userId: s.userId, expires: s.expires });
    }
  }

  _scheduleSave() {
    this._dirty = true;
    if (this._timer !== null) return;
    this._timer = setTimeout(() => {
      this._timer = null;
      if (!this._dirty) return;
      try {
        this.flush();
      } catch (err) {
        console.error('[store] save failed:', err.message);
        this._dirty = true; // retry on next change
      }
    }, SAVE_DEBOUNCE_MS);
  }

  // Atomic write: dump to a tmp file, then rename it over the real one.
  flush() {
    if (!this._dirty) return;
    this._dirty = false;
    const snapshot = { ...this.db, sessions: Object.fromEntries(this.sessions) };
    const json = JSON.stringify(snapshot, null, 2);
    const tmp = `${this.dataPath}.tmp`;
    fs.writeFileSync(tmp, json);
    fs.renameSync(tmp, this.dataPath);
  }

  close() {
    if (this._timer !== null) {
      clearTimeout(this._timer);
      this._timer = null;
    }
    this.flush();
  }
  _roleFor(username) {
    return this.admins.has(username) ? ROLE_ADMIN : ROLE_PLAYER;
  }

  /** Derive roles from the admin list and persist the change if it moved. */
  _syncRoles() {
    let changed = false;
    for (const u of this.db.users) {
      const role = this._roleFor(u.username);
      if (u.role !== role) {
        u.role = role;
        changed = true;
      }
    }
    if (changed) this._scheduleSave();
  }

  _publicUser(user) {
    return { id: user.id, username: user.username, role: this._roleFor(user.username) };
  }

  isAdmin(user) {
    return !!user && this._roleFor(user.username) === ROLE_ADMIN;
  }

  /** Public availability of every gated feature. Never the admin's own view. */
  features() {
    return { ...readFeatures(this.db.features) };
  }

  /** A player sees a feature when it is public, or always as an admin. */
  featureVisible(name, user) {
    return this.features()[name] === true || this.isAdmin(user);
  }

  /** Admin: flip one feature's public availability. Creates the map on first
   *  use, so a db from before the gate existed is only written when toggled. */
  setFeature(name, enabled) {
    if (!FEATURES.includes(name)) {
      throw new StoreError(400, 'invalid_feature', `feature must be one of: ${FEATURES.join(', ')}`);
    }
    if (typeof enabled !== 'boolean') {
      throw new StoreError(400, 'invalid_enabled', 'enabled must be true or false');
    }
    this.db.features = readFeatures(this.db.features);
    this.db.features[name] = enabled;
    this._scheduleSave();
    return this.features();
  }

  /** The ghost car: the rank-1 line for one map, or null without a trace to
   *  replay. Shape matches the stored trace: compact [x, z, t, heading, event?]
   *  points (heading may be null on older lines). */
  ghostFor(map = DEFAULT_MAP) {
    const best = this.db.times
      .filter((t) => t.map === map)
      .sort((a, b) => a.ms - b.ms)[0];
    if (!best || !Array.isArray(best.trace) || best.trace.length < 2) return null;
    return {
      username: best.username,
      ms: best.ms,
      trace: best.trace,
      car: best.car ?? null,
      variant: best.variant ?? null,
    };
  }

  _userById(id) {
    return this.db.users.find((u) => u.id === id) ?? null;
  }

  /** The store's clock. Everything that asks "what time is it" about the
   *  competition reads this, so a test can freeze it on either side of the
   *  deadline; production never overrides it. */
  now() {
    return Date.now();
  }

  _userByName(username) {
    return this.db.users.find((u) => u.username === username) ?? null;
  }

  signup(username, password) {
    if (typeof username !== 'string' || !USERNAME_RE.test(username)) {
      throw new StoreError(400, 'invalid_username', 'username must be 3-16 characters: a-z, 0-9, _');
    }
    if (
      typeof password !== 'string' ||
      password.length < PASSWORD_MIN ||
      password.length > PASSWORD_MAX
    ) {
      throw new StoreError(400, 'invalid_password', `password must be ${PASSWORD_MIN}-${PASSWORD_MAX} characters`);
    }
    if (this._userByName(username)) {
      throw new StoreError(409, 'username_taken', 'username already taken');
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const user = {
      id: crypto.randomUUID(),
      username,
      salt,
      hash: hashPassword(password, salt),
      role: this._roleFor(username),
      createdAt: new Date().toISOString(),
    };
    this.db.users.push(user);
    this._scheduleSave();
    return this._publicUser(user);
  }

  // Returns {id, username} on success, null on any failure. Callers emit one
  // generic "invalid username or password" so failures are indistinguishable.
  login(username, password) {
    if (typeof username !== 'string' || typeof password !== 'string') return null;
    const user = this._userByName(username);
    if (!user) {
      hashPassword(password, DUMMY_SALT); // comparable work so unknown users aren't a timing oracle
      return null;
    }
    if (!verifyPassword(password, user.salt, user.hash)) return null;
    return this._publicUser(user);
  }
  createSession(userId) {
    const token = crypto.randomBytes(32).toString('hex');
    this.sessions.set(token, { userId, expires: Date.now() + SESSION_TTL_MS });
    this._scheduleSave();
    return token;
  }

  userForToken(token) {
    if (typeof token !== 'string' || token === '') return null;
    const session = this.sessions.get(token);
    if (!session) return null;
    if (Date.now() >= session.expires) {
      this.sessions.delete(token);
      this._scheduleSave();
      return null;
    }
    const user = this._userById(session.userId);
    if (!user) {
      this.sessions.delete(token);
      this._scheduleSave();
      return null;
    }
    return this._publicUser(user);
  }

  destroySession(token) {
    if (typeof token === 'string' && this.sessions.delete(token)) this._scheduleSave();
  }

  /** How many times this exact millisecond time is already in the lap journal
   *  for this player and map. A human cannot land the same lap twice to the
   *  millisecond — srihari2_0 posted 9183ms twelve times. A genuine client
   *  retry (the board answered but the response was lost) lands once, maybe
   *  twice; the guard refuses the third. Judged on the raw clock the car
   *  drove, never on the drift-discounted board time. */
  identicalLapCount(userId, map, ms) {
    let n = 0;
    for (const l of this.db.laps) {
      if (l.userId === userId && l.map === map && (l.rawMs ?? l.ms) === ms) n++;
    }
    return n;
  }

  // Records a finish time; keeps only each user's best (lowest) ms per map.
  // `ms` is the drift-discounted time the board ranks; `drift` carries the raw
  // clock and the bonus for the journal, so the driven lap stays readable.
  // Returns the current top-10 board for that map.
  submitTime(user, ms, map = DEFAULT_MAP, trace = null, summary = null, car = null, variant = null, drift = null) {
    if (!Number.isInteger(ms) || ms < TIME_MIN_MS || ms > TIME_MAX_MS) {
      throw new StoreError(400, 'invalid_ms', `ms must be an integer between ${TIME_MIN_MS} and ${TIME_MAX_MS}`);
    }
    if (typeof map !== 'string' || !MAP_RE.test(map)) {
      throw new StoreError(400, 'invalid_map', 'map must match [a-z0-9_-]{1,32}');
    }
    const at = new Date().toISOString();
    const rawMs = drift ? drift.rawMs : ms;
    const bonusMs = drift ? drift.bonusMs : 0;
    this.db.laps.push({
      userId: user.id, username: user.username, ms, at, map,
      rawMs, bonusMs,
      summary: summary ?? null, car, variant,
    });
    if (this.db.laps.length > 5000) this.db.laps.splice(0, this.db.laps.length - 5000);

    const shortTrace = this._shortTrace(trace);
    const best = this.db.times.find((t) => t.userId === user.id && t.map === map);
    if (best) {
      if (ms >= best.ms) {
        this._scheduleSave();
        return this.topTimes(map); // not an improvement, but the lap is logged
      }
      best.ms = ms;
      best.at = at;
      best.summary = summary ?? null;
      best.trace = shortTrace;
      best.car = car;
      best.variant = variant;
      best.rawMs = rawMs;
      best.bonusMs = bonusMs;
    } else {
      this.db.times.push({
        userId: user.id, username: user.username, ms, at, map,
        rawMs, bonusMs,
        summary: summary ?? null, trace: shortTrace, car, variant,
      });
    }
    this._scheduleSave();
    return this.topTimes(map);
  }

  /** Keep the best lap's line small enough for db.json, for future replays. */
  _shortTrace(trace) {
    if (!Array.isArray(trace) || trace.length === 0) return null;
    const step = Math.max(1, Math.ceil(trace.length / 240));
    const out = [];
    // [x, z, t, heading|null, event?] — heading feeds the ghost car's nose,
    // event marks ('blink'/'power') every power it used. [3] stays aligned
    // even when a point has no heading, so [4] keeps its meaning.
    const push = (p) => {
      const a = [Math.round(p.x * 100) / 100, Math.round(p.z * 100) / 100, Math.round(p.t)];
      a.push(Number.isFinite(p.h) ? Math.round(p.h * 100) / 100 : null);
      if (p.e) a.push(p.e);
      out.push(a);
    };
    // event points ride along even when the step skips them; kept in t order
    for (let i = 0; i < trace.length; i++) {
      if (i % step === 0 || trace[i].e) push(trace[i]);
    }
    const last = trace[trace.length - 1];
    const prev = out[out.length - 1];
    if (!prev || prev[0] !== Math.round(last.x * 100) / 100 || prev[1] !== Math.round(last.z * 100) / 100) {
      push(last);
    }
    return out;
  }

  /** Admin dashboard aggregates. mapNames maps ids to display names. */
  stats(mapNames = {}) {
    const players = new Map();
    const maps = new Map();
    const cars = new Map();
    for (const lap of this.db.laps) {
      let p = players.get(lap.username);
      if (!p) {
        p = { username: lap.username, laps: 0, bestMs: null, bestMap: null };
        players.set(lap.username, p);
      }
      p.laps++;
      if (p.bestMs === null || lap.ms < p.bestMs) {
        p.bestMs = lap.ms;
        p.bestMap = lap.map;
      }
      let m = maps.get(lap.map);
      if (!m) {
        m = {
          id: lap.map, name: mapNames[lap.map] ?? lap.map, laps: 0, msSum: 0,
          bestMs: null, bestUser: null, lastAt: null, players: new Set(),
        };
        maps.set(lap.map, m);
      }
      m.laps++;
      m.msSum += lap.ms;
      m.players.add(lap.username);
      if (m.bestMs === null || lap.ms < m.bestMs) {
        m.bestMs = lap.ms;
        m.bestUser = lap.username;
      }
      if (!m.lastAt || lap.at > m.lastAt) m.lastAt = lap.at;

      if (lap.car) {
        let c = cars.get(lap.car);
        if (!c) {
          c = { car: lap.car, laps: 0, msSum: 0, bestMs: null, bestUser: null, players: new Set() };
          cars.set(lap.car, c);
        }
        c.laps++;
        c.msSum += lap.ms;
        c.players.add(lap.username);
        if (c.bestMs === null || lap.ms < c.bestMs) {
          c.bestMs = lap.ms;
          c.bestUser = lap.username;
        }
      }
    }

    const mapRows = [...maps.values()]
      .map((m) => ({
        id: m.id, name: m.name, laps: m.laps, players: m.players.size,
        avgMs: Math.round(m.msSum / m.laps), bestMs: m.bestMs,
        bestUser: m.bestUser, lastAt: m.lastAt,
      }))
      .sort((a, b) => b.laps - a.laps);

    const recent = [...this.db.laps]
      .sort((a, b) => String(b.at).localeCompare(String(a.at)))
      .slice(0, 15)
      .map((l) => ({
        username: l.username, map: l.map, ms: l.ms, at: l.at, car: l.car ?? null,
        avgSpeed: l.summary?.avgSpeed ?? null, pathLength: l.summary?.pathLength ?? null,
      }));

    const carRows = [...cars.values()]
      .map((c) => ({
        car: c.car, laps: c.laps, players: c.players.size,
        bestMs: c.bestMs, bestUser: c.bestUser, avgMs: Math.round(c.msSum / c.laps),
      }))
      .sort((a, b) => b.laps - a.laps || a.bestMs - b.bestMs);

    const playerRows = [...players.values()].sort((a, b) => a.bestMs - b.bestMs);
    let bestLap = null;
    for (const lap of this.db.laps) if (!bestLap || lap.ms < bestLap.ms) bestLap = lap;

    return {
      generatedAt: new Date().toISOString(),
      totalLaps: this.db.laps.length,
      totalPlayers: players.size,
      totalMaps: maps.size,
      bestLap: bestLap ? {
        username: bestLap.username, map: bestLap.map, ms: bestLap.ms, at: bestLap.at,
      } : null,
      players: playerRows,
      maps: mapRows,
      cars: carRows,
      recent,
    };
  }

  /** Admin moderation: drop one player's best on one map. */
  deleteTime(map, username) {
    if (typeof map !== 'string' || !MAP_RE.test(map)) {
      throw new StoreError(400, 'invalid_map', 'map must match [a-z0-9_-]{1,32}');
    }
    if (typeof username !== 'string' || username === '') {
      throw new StoreError(400, 'invalid_username', 'username required');
    }
    const before = this.db.times.length;
    this.db.times = this.db.times.filter((t) => !(t.map === map && t.username === username));
    this.db.laps = this.db.laps.filter((l) => !(l.map === map && l.username === username));
    if (this.db.times.length !== before) this._scheduleSave();
    return { removed: before - this.db.times.length, times: this.topTimes(map) };
  }

  /** Admin moderation: wipe a map's board. */
  clearTimes(map) {
    if (typeof map !== 'string' || !MAP_RE.test(map)) {
      throw new StoreError(400, 'invalid_map', 'map must match [a-z0-9_-]{1,32}');
    }
    const before = this.db.times.length;
    this.db.times = this.db.times.filter((t) => t.map !== map);
    this.db.laps = this.db.laps.filter((l) => l.map !== map);
    if (this.db.times.length !== before) this._scheduleSave();
    return { removed: before - this.db.times.length, times: this.topTimes(map) };
  }

  topTimes(map = DEFAULT_MAP, limit = 10) {
    return this.db.times
      .filter((t) => t.map === map)
      .sort((a, b) => a.ms - b.ms)
      .slice(0, limit)
      .map((t, i) => ({ rank: i + 1, username: t.username, ms: t.ms, at: t.at }));
  }

  /** A player's own anticheat-validated best ms per map: the source of truth
      for the stats page, which never trusts the browser's local values. */
  bestsFor(userId) {
    const bests = {};
    for (const t of this.db.times) {
      if (t.userId === userId && !(t.map in bests)) bests[t.map] = t.ms;
    }
    return bests;
  }

  /* ---- the wishlist board (`requests`) ------------------------------------
     Temporary: the owner asked for a place where his players, online right
     now, can write down what they want and vote on each other's asks. Votes
     are account entries, so one account is one vote per request and the same
     click takes it back — no counter to drift, no way to stuff the ballot
     from a second tab. Each entry carries the weight the server computed
     the moment it landed: the owner's system doubles a vote per map the
     voter holds rank 1 on, so the board speaks with the fast crowd's voice
     without shutting anyone else up. */

  /** A request's score: the sum of its votes' weights. */
  _requestVotes(request) {
    let n = 0;
    for (const v of request.votes) n += Number.isInteger(v.weight) && v.weight > 0 ? v.weight : 1;
    return n;
  }

  /** This player's F1 rank points, read straight off the leaderboards at
      the moment someone asks: rank 1 on a map is 4, rank 2 is 3, rank 3 is
      2, any other top-10 rank is 1, and beyond the gate a map pays nothing
      at all — summed across every circuit they have driven. A rank lost
      later re-prices the next vote; it never rewrites one already cast. */
  rankPoints(userId) {
    const best = new Map(); // map -> this user's best time on it
    for (const t of this.db.times) {
      if (t.userId !== userId) continue;
      const cur = best.get(t.map);
      if (!cur || t.ms < cur.ms) best.set(t.map, t);
    }
    let points = 0;
    for (const t of best.values()) {
      const rank = this.db.times.filter((o) => o.map === t.map && o.ms < t.ms).length + 1;
      points += rank === 1 ? 4 : rank === 2 ? 3 : rank === 3 ? 2 : rank <= VOTE_RANK_GATE ? 1 : 0;
    }
    return points;
  }

  /** This account's vote weight: the sum of its rank points, capped at
      VOTE_WEIGHT_CAP. The competition's gate is a top-10 time on some map,
      so every voter carries at least the one point that map pays; an
      account with no posted time at all weighs 0 and never passes the
      gate anyway. */
  voteWeight(userId) {
    return Math.min(VOTE_WEIGHT_CAP, this.rankPoints(userId));
  }

  /** The board in display order: most votes first, newest first inside a tie.
   *  Two wishes written in the same millisecond fall back to write order, so
   *  the sort is total: `at` alone would leave those two in whatever order
   *  the comparison happened to produce. */
  listRequests() {
    return this.db.requests
      .map((r, i) => ({ r, i }))
      .sort((a, b) =>
        this._requestVotes(b.r) - this._requestVotes(a.r)
        || String(b.r.at).localeCompare(String(a.r.at))
        || b.i - a.i)
      .map(({ r }) => ({
        id: r.id, userId: r.userId, username: r.username, text: r.text, at: r.at,
        votes: r.votes.map((v) => ({ userId: v.userId, weight: v.weight })),
      }));
  }

  /** This player's best rank across every map: 1 when they hold a map's top
   *  time, 0 when no board has them at all. `times` keeps one best per player
   *  per map, so their own rows are the only ones to look up. */
  bestRankOf(userId) {
    let best = 0;
    for (const t of this.db.times) {
      if (t.userId !== userId) continue;
      let better = 0;
      for (const o of this.db.times) if (o.map === t.map && o.ms < t.ms) better++;
      const rank = better + 1;
      if (best === 0 || rank < best) best = rank;
    }
    return best;
  }

  /** The competition's gate: a vote needs a top-10 time (rank 10 included) on
   *  at least one map. Anyone signed in may still write a wish. */
  voteEligible(userId) {
    const rank = this.bestRankOf(userId);
    return rank >= 1 && rank <= VOTE_RANK_GATE;
  }

  /** How many wishes this player's vote is currently sitting on. */
  activeVotes(userId) {
    let n = 0;
    for (const r of this.db.requests) if (r.votes.some((v) => v.userId === userId)) n++;
    return n;
  }

  /** One player's ask. The text is normalised here, so every client renders
   *  the same string and the db never holds a stray newline or tab.
   *  Competition rules: one wish per account, and none after the deadline. */
  addRequest(user, text) {
    if (competitionEnded(this.now())) {
      throw new StoreError(
        403, 'competition_ended',
        'the competition ended Monday 2pm — the board is read-only now',
      );
    }
    if (this.db.requests.some((r) => r.userId === user.id)) {
      throw new StoreError(
        409, 'one_request_per_user',
        'one feature request each — yours is already on the board',
      );
    }
    const clean = typeof text === 'string' ? text.replace(/\s+/g, ' ').trim() : '';
    if (clean.length < REQUEST_TEXT_MIN || clean.length > REQUEST_TEXT_MAX) {
      throw new StoreError(
        400, 'invalid_text',
        `text must be ${REQUEST_TEXT_MIN}-${REQUEST_TEXT_MAX} characters`,
      );
    }
    const request = {
      id: crypto.randomUUID(), userId: user.id, username: user.username,
      text: clean, at: new Date().toISOString(), votes: [],
    };
    this.db.requests.push(request);
    this._scheduleSave();
    return { ...request, votes: [] };
  }

  /** Toggle this player's vote on one ask: in -> out, out -> in. The vote
   *  lands with the weight the server computed at click time — `weight` is
   *  the API layer's own math off the leaderboard, and absent it falls back
   *  to this store's — and the same click takes the whole weight back out.
   *  Competition rules: after the deadline the board is frozen (a vote taken
   *  back would be a vote un-counted), a new vote needs a top-10 time on
   *  some map, and the third slot is the last. */
  voteRequest(user, id, weight) {
    const request = this.db.requests.find((r) => r.id === id);
    if (!request) throw new StoreError(404, 'not_found', 'no such request');
    if (competitionEnded(this.now())) {
      throw new StoreError(
        403, 'competition_ended',
        'the competition ended Monday 2pm — the board is read-only now',
      );
    }
    const at = request.votes.findIndex((v) => v.userId === user.id);
    if (at === -1) {
      if (!this.voteEligible(user.id)) {
        throw new StoreError(
          403, 'not_ranked',
          'voting needs a top-10 time on any map — set one first',
        );
      }
      if (this.activeVotes(user.id) >= VOTE_SLOTS) {
        throw new StoreError(
          409, 'vote_limit',
          `vote for at most ${VOTE_SLOTS} features — take one back first`,
        );
      }
    }
    const w = Number.isInteger(weight) && weight > 0
      ? Math.min(weight, VOTE_WEIGHT_CAP)
      : this.voteWeight(user.id);
    if (at === -1) request.votes.push({ userId: user.id, weight: w });
    else request.votes.splice(at, 1);
    this._scheduleSave();
    return { id: request.id, votes: this._requestVotes(request), voted: at === -1 };
  }

  /** The one-time requests card: has this account already seen the board? */
  hasRequestsSeen(userId) {
    const user = this._userById(userId);
    return !!user?.requestsSeen;
  }

  /** The one-time requests card: mark this account as having seen the board,
   *  so the nudge never comes back. Idempotent by design — dismissing the
   *  card twice is the normal case. */
  markRequestsSeen(userId) {
    const user = this._userById(userId);
    if (!user || user.requestsSeen) return;
    user.requestsSeen = true;
    this._scheduleSave();
  }

  /** Admin only: take a wish off the board entirely. */
  removeRequest(id) {
    const at = this.db.requests.findIndex((r) => r.id === id);
    if (at === -1) return false;
    this.db.requests.splice(at, 1);
    this._scheduleSave();
    return true;
  }
}
