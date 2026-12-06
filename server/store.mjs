// server/store.mjs — dependency-free accounts + leaderboard store.
// Uses only node:fs, node:path, node:crypto. No external packages.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { legacyLayoutId } from '../src/layout-id.mjs';
import { MAX_LAP_TIME_MS } from '../src/lap-limits.mjs';
import { formerMesaTraceLayout, movedMesaTraceLayout } from '../src/layout-cutover.mjs';
import { trackLayoutIds } from './anticheat.mjs';
import { legacyFrostbiteLayout } from './frostbite-cutover.mjs';
import { legacySakuraLayout } from './sakura-cutover.mjs';

export const SESSION_COOKIE = 'sd_session';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
export const USERNAME_RE = /^[a-z0-9_]{3,16}$/;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 200;
export const TIME_MIN_MS = 1_000;   // trusted times: only reject nonsense
export const TIME_MAX_MS = MAX_LAP_TIME_MS;
export const DEFAULT_MAP = 'coast';
export const MAP_RE = /^[a-z0-9_-]{1,32}$/;
export const ROLE_ADMIN = 'admin';
export const ROLE_PLAYER = 'player';
/** Gated features: public availability lives in db.features, one flag each.
 *  Add a name here to gate another one. */
export const FEATURES = ['ghost', 'lapbar', 'botguard'];

/** Features that ship OFF and stay OFF until an admin turns one on. A gate
 *  that rejects laps cannot default to public like a cosmetic flag can: the
 *  first lap it refuses is refused for good, and every client tab opened
 *  before the gate shipped carries no proof to judge. */
export const FEATURES_DEFAULT_OFF = ['botguard'];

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
const CUTOVER_MAPS = ['alpine', 'sakura', 'mesa'];

function hasReplayTrace(record) {
  return Array.isArray(record.trace) && record.trace.length >= 2;
}

function readJsonl(filePath) {
  let raw;
  try {
    raw = fs.readFileSync(filePath, 'utf8');
  } catch (err) {
    if (err?.code === 'ENOENT') return null;
    throw err;
  }
  const records = [];
  for (const line of raw.split('\n')) {
    if (!line.trim()) continue;
    try {
      records.push(JSON.parse(line));
    } catch (err) {
      console.error(`[store] skipped corrupt JSONL line in ${filePath}: ${err.message}`);
    }
  }
  if (raw.length > 0 && !raw.endsWith('\n')) {
    try {
      fs.appendFileSync(filePath, '\n');
    } catch (err) {
      console.error(`[store] could not terminate torn JSONL tail in ${filePath}: ${err.message}`);
    }
  }
  return records;
}

function writeJsonlAtomic(filePath, records) {
  const body = records.length ? `${records.map((r) => JSON.stringify(r)).join('\n')}\n` : '';
  const tmp = `${filePath}.tmp`;
  fs.writeFileSync(tmp, body);
  fs.renameSync(tmp, filePath);
}

function appendJsonl(filePath, record) {
  fs.appendFileSync(filePath, `${JSON.stringify(record)}\n`);
}

function percentile(sorted, p) {
  if (sorted.length === 0) return null;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * p) - 1));
  return sorted[idx];
}

function clampInt(value, fallback, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}

function isoDay(iso) {
  if (typeof iso !== 'string' || iso.length < 10) return null;
  const day = iso.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null;
}

function boundedText(value, maxLen) {
  if (value == null) return null;
  if (typeof value === 'string') return value.length > maxLen ? value.slice(0, maxLen) : value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value).slice(0, maxLen);
  return `[${typeof value}]`;
}

function parseTimeMs(value, endOfDay = false) {
  if (typeof value !== 'string' || !value) return NaN;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return Date.parse(`${value}${endOfDay ? 'T23:59:59.999Z' : 'T00:00:00.000Z'}`);
  }
  return Date.parse(value);
}

function compareIsoTime(a, b, order) {
  const ta = Date.parse(String(a ?? ''));
  const tb = Date.parse(String(b ?? ''));
  const diff = Number.isFinite(ta) && Number.isFinite(tb)
    ? ta - tb
    : String(a ?? '').localeCompare(String(b ?? ''));
  return order === 'asc' ? diff : -diff;
}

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
    users: [], sessions: {}, times: [], laps: [],
    features: readFeatures(null),
  };
}

export class Store {
  constructor(dataPath, layouts = trackLayoutIds()) {
    this.dataPath = dataPath;
    this.lapsPath = path.join(path.dirname(dataPath), 'laps.jsonl');
    this.rejectionsPath = path.join(path.dirname(dataPath), 'rejections.jsonl');
    this.layouts = layouts;
    this.admins = loadAdminNames(dataPath);
    this.db = emptyDb();
    this.rejections = [];
    this.sessions = new Map(); // token -> { userId, expires }
    this._timer = null;
    this._dirty = false;
    this._lapsFileReady = false;
    this._lapsRewrite = false;
    this._load();
    fs.mkdirSync(path.dirname(this.dataPath), { recursive: true });
  }
  _load() {
    const storedRejections = readJsonl(this.rejectionsPath);
    if (storedRejections !== null) this.rejections = storedRejections;

    const storedLaps = readJsonl(this.lapsPath);
    if (storedLaps !== null) this._lapsFileReady = true;

    let raw;
    try {
      raw = fs.readFileSync(this.dataPath, 'utf8');
    } catch {
      if (storedLaps !== null) this.db.laps = storedLaps;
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
      if (storedLaps !== null) this.db.laps = storedLaps;
      return;
    }
    const legacyLaps = Array.isArray(parsed.laps) ? parsed.laps : null;
    this.db = {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: {},
      times: Array.isArray(parsed.times) ? parsed.times : [],
      laps: storedLaps !== null ? storedLaps : (legacyLaps ?? []),
      features: readFeatures(parsed.features),
    };
    if (storedLaps === null) {
      // seed the lap history once from pre-history best times
      if (!legacyLaps && this.db.times.length > 0) {
        this.db.laps = this.db.times.map((t) => ({
          userId: t.userId, username: t.username, ms: t.ms, at: t.at, map: t.map,
          layout: this.recordLayout(t),
          summary: null, migrated: true,
        }));
        this._lapsRewrite = true;
        this._scheduleSave();
      } else if (this.db.laps.length > 0) {
        // Legacy db.json holds laps; migrate to laps.jsonl on first write or flush.
        this._lapsRewrite = true;
      }
    }
    this._recoverCutoverBests();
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
      if (!this._dirty && !this._lapsRewrite) return;
      try {
        this.flush();
      } catch (err) {
        console.error('[store] save failed:', err.message);
        this._dirty = true; // retry on next change
      }
    }, SAVE_DEBOUNCE_MS);
    this._timer.unref?.();
  }

  _rewriteLaps() {
    fs.mkdirSync(path.dirname(this.lapsPath), { recursive: true });
    writeJsonlAtomic(this.lapsPath, this.db.laps);
    this._lapsFileReady = true;
    this._lapsRewrite = false;
  }

  _persistNewLap(lap) {
    if (this._lapsRewrite || !this._lapsFileReady) {
      this._rewriteLaps();
    } else {
      appendJsonl(this.lapsPath, lap);
    }
  }

  _recoverCutoverBests() {
    for (const map of CUTOVER_MAPS) {
      const layout = this.layoutFor(map);
      if (layout == null) continue;
      const archived = new Set();
      const bests = new Map();
      const verified = new Map();
      for (const best of this.db.times) {
        if (best.map !== map) continue;
        if (!this.isCurrentLayout(best)) {
          archived.add(best.userId);
          continue;
        }
        if (best.ms < (bests.get(best.userId)?.ms ?? Infinity)) bests.set(best.userId, best);
        if (best.layout != null && best.ms < (verified.get(best.userId)?.ms ?? Infinity)) {
          verified.set(best.userId, best);
        }
      }
      const recovered = new Map();
      const inferred = new Map();
      for (const lap of this.db.laps) {
        if (lap.map !== map) continue;
        if (lap.layout != null) {
          if (lap.layout === layout && lap.ms < (verified.get(lap.userId)?.ms ?? Infinity)) {
            verified.set(lap.userId, lap);
            recovered.set(lap.userId, lap);
          }
          continue;
        }
        if (!archived.has(lap.userId)) continue;
        // The historical Mesa journal did not save traces. Its default
        // classification alone cannot distinguish the two gate positions.
        const evidence = map === 'mesa' ? movedMesaTraceLayout(lap.trace) : this.recordLayout(lap);
        if (evidence !== layout) continue;
        if (lap.ms < (bests.get(lap.userId)?.ms ?? Infinity)) {
          bests.set(lap.userId, lap);
          inferred.set(lap.userId, lap);
        }
      }
      for (const [userId, lap] of inferred) {
        if (lap.ms < (verified.get(userId)?.ms ?? Infinity)) {
          this.db.times.push({ ...lap });
          this._scheduleSave();
        }
      }
      for (const lap of recovered.values()) {
        this.db.times.push({ ...lap });
        this._scheduleSave();
      }
    }
  }

  // Atomic write: dump to a tmp file, then rename it over the real one.
  // Laps live in append-only laps.jsonl so db.json stays small.
  flush() {
    if (this._lapsRewrite && !this._lapsFileReady) {
      this._rewriteLaps();
      this._dirty = true;
    }
    if (this._dirty) {
      const { laps: _laps, ...rest } = this.db;
      const snapshot = {
        ...rest,
        ...(this._lapsFileReady ? {} : { laps: this.db.laps }),
        sessions: Object.fromEntries(this.sessions),
      };
      const json = JSON.stringify(snapshot, null, 2);
      const tmp = `${this.dataPath}.tmp`;
      fs.writeFileSync(tmp, json);
      fs.renameSync(tmp, this.dataPath);
      this._dirty = false;
    }
    if (this._lapsRewrite) {
      this._rewriteLaps();
    }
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
    const best = this._currentBests(map)[0];
    if (!best || !hasReplayTrace(best)) return null;
    return {
      username: best.username,
      layout: this.layoutFor(map),
      ms: best.ms,
      trace: best.trace,
      car: best.car ?? null,
      variant: best.variant ?? null,
    };
  }

  _userById(id) {
    return this.db.users.find((u) => u.id === id) ?? null;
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
    const now = new Date().toISOString();
    const user = {
      id: crypto.randomUUID(),
      username,
      salt,
      hash: hashPassword(password, salt),
      role: this._roleFor(username),
      createdAt: now,
      lastLoginAt: now,
      loginCount: 1,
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
    user.lastLoginAt = new Date().toISOString();
    user.loginCount = (user.loginCount ?? 0) + 1;
    this._scheduleSave();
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
      if (l.userId === userId && l.map === map && this.isCurrentLayout(l) && (l.rawMs ?? l.ms) === ms) n++;
    }
    return n;
  }

  // Records a finish time; keeps each user's best (lowest) ms per map layout.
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
    const layout = this.layoutFor(map);
    const rawMs = drift ? drift.rawMs : ms;
    const bonusMs = drift ? drift.bonusMs : 0;
    const lap = {
      userId: user.id, username: user.username, ms, at, map, layout,
      rawMs, bonusMs,
      summary: summary ?? null, car, variant,
    };
    this.db.laps.push(lap);
    try {
      this._persistNewLap(lap);
    } catch (err) {
      this.db.laps.pop();
      throw err;
    }

    const shortTrace = this._shortTrace(trace);
    const best = this.db.times
      .filter((t) => t.userId === user.id && t.map === map && this.isCurrentLayout(t)
        && (!CUTOVER_MAPS.includes(map) || t.layout != null))
      .sort((a, b) => a.ms - b.ms)[0];
    if (best) {
      if (ms >= best.ms) {
        this._scheduleSave();
        return this.topTimes(map); // not an improvement, but the lap is logged
      }
      best.ms = ms;
      best.at = at;
      best.layout = layout;
      best.summary = summary ?? null;
      best.trace = shortTrace;
      best.car = car;
      best.variant = variant;
      best.rawMs = rawMs;
      best.bonusMs = bonusMs;
    } else {
      this.db.times.push({
        userId: user.id, username: user.username, ms, at, map, layout,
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
    // Keep events and Tunnel departures even when the step skips them.
    for (let i = 0; i < trace.length; i++) {
      if (i % step === 0 || trace[i].e || trace[i + 1]?.e === 'blink') push(trace[i]);
    }
    const last = trace[trace.length - 1];
    const prev = out[out.length - 1];
    if (!prev || prev[0] !== Math.round(last.x * 100) / 100 || prev[1] !== Math.round(last.z * 100) / 100) {
      push(last);
    }
    return out;
  }

  /** Record a rejected lap, botguard shadow flag, or Turnstile signup block. */
  recordRejection({
    kind,
    enforced = true,
    user = null,
    username = null,
    map = null,
    layout = null,
    submittedLayout = null,
    ms = null,
    car = null,
    variant = null,
    reason = '',
    samples = null,
    proof = null,
    at = new Date().toISOString(),
  } = {}) {
    const boundedSubmittedLayout = submittedLayout != null ? boundedText(submittedLayout, 64) : null;
    const boundedUsername = user?.username ?? boundedText(typeof username === 'string' && username ? username : null, 64);
    const record = {
      at,
      kind: boundedText(kind ?? 'unknown', 32) ?? 'unknown',
      enforced: Boolean(enforced),
      userId: user?.id ?? null,
      username: boundedUsername,
      map: typeof map === 'string' && map ? boundedText(map, 64) : null,
      layout: layout != null ? boundedText(layout, 64) : null,
      ...(boundedSubmittedLayout !== null ? { submittedLayout: boundedSubmittedLayout } : {}),
      ms: Number.isFinite(ms) ? Math.round(ms) : null,
      car: typeof car === 'string' && car ? boundedText(car, 64) : null,
      variant: Number.isInteger(variant) ? variant : null,
      reason: boundedText(reason ?? '', 256) ?? '',
      ...(Number.isInteger(samples) ? { samples } : {}),
      ...(proof ? { proof } : {}),
    };
    fs.mkdirSync(path.dirname(this.rejectionsPath), { recursive: true });
    appendJsonl(this.rejectionsPath, record);
    this.rejections.push(record);
    return record;
  }

  _activeSessionUserIds() {
    const now = Date.now();
    const active = new Set();
    for (const s of this.sessions.values()) {
      if (s && typeof s.expires === 'number' && s.expires > now) active.add(s.userId);
    }
    return active;
  }

  _activeSessionCount() {
    const now = Date.now();
    let count = 0;
    for (const s of this.sessions.values()) {
      if (s && typeof s.expires === 'number' && s.expires > now) count++;
    }
    return count;
  }

  _rejectionSummary(list) {
    const byKind = {};
    const reasons = new Map();
    let enforced = 0;
    let shadow = 0;
    for (const r of list) {
      if (r.enforced) enforced++;
      else shadow++;
      byKind[r.kind] = (byKind[r.kind] ?? 0) + 1;
      const key = `${r.kind}\0${r.reason}`;
      const cur = reasons.get(key);
      if (cur) cur.count++;
      else reasons.set(key, { kind: r.kind, reason: r.reason, count: 1 });
    }
    const topReasons = [...reasons.values()]
      .sort((a, b) => b.count - a.count || a.reason.localeCompare(b.reason))
      .slice(0, 20);
    return { total: list.length, enforced, shadow, byKind, topReasons };
  }

  /** Filter and paginate the uncapped lap history for the admin panel. */
  queryLaps({
    map = null,
    username = null,
    car = null,
    layout = null,
    from = null,
    to = null,
    limit = 200,
    offset = 0,
    order = 'desc',
  } = {}) {
    const cappedLimit = clampInt(limit, 200, 1, 5000);
    const safeOffset = clampInt(offset, 0, 0, Number.MAX_SAFE_INTEGER);
    const fromMs = from ? parseTimeMs(from, false) : NaN;
    const toMs = to ? parseTimeMs(to, true) : NaN;
    const filtered = [];
    for (const l of this.db.laps) {
      if (map && l.map !== map) continue;
      if (username && l.username !== username) continue;
      if (car && l.car !== car) continue;
      if (layout === 'current' && !this.isCurrentLayout(l)) continue;
      if (layout && layout !== 'current' && this.recordLayout(l) !== layout) continue;
      if (from || to) {
        if (!l.at) continue;
        const atMs = Date.parse(String(l.at));
        if (from && (Number.isFinite(fromMs) && Number.isFinite(atMs) ? atMs < fromMs : String(l.at) < from)) continue;
        if (to && (Number.isFinite(toMs) && Number.isFinite(atMs) ? atMs > toMs : String(l.at) > to)) continue;
      }
      filtered.push(l);
    }
    filtered.sort((a, b) => compareIsoTime(a.at, b.at, order));
    const laps = filtered.slice(safeOffset, safeOffset + cappedLimit).map((l) => ({
      userId: l.userId,
      username: l.username,
      ms: l.ms,
      rawMs: l.rawMs ?? l.ms,
      bonusMs: l.bonusMs ?? 0,
      at: l.at ?? null,
      map: l.map,
      layout: this.recordLayout(l),
      currentLayout: this.isCurrentLayout(l),
      car: l.car ?? null,
      variant: l.variant ?? null,
      summary: l.summary ?? null,
      migrated: !!l.migrated,
    }));
    return { total: filtered.length, offset: safeOffset, limit: cappedLimit, laps };
  }

  /** Filter and paginate recorded rejections and botguard shadow flags. */
  queryRejections({
    kind = null,
    enforced = null,
    map = null,
    username = null,
    from = null,
    to = null,
    limit = 200,
    offset = 0,
    order = 'desc',
  } = {}) {
    const cappedLimit = clampInt(limit, 200, 1, 5000);
    const safeOffset = clampInt(offset, 0, 0, Number.MAX_SAFE_INTEGER);
    const fromMs = from ? parseTimeMs(from, false) : NaN;
    const toMs = to ? parseTimeMs(to, true) : NaN;
    const filtered = [];
    for (const r of this.rejections) {
      if (kind && r.kind !== kind) continue;
      if (enforced !== null && r.enforced !== enforced) continue;
      if (map && r.map !== map) continue;
      if (username && r.username !== username) continue;
      if (from || to) {
        if (!r.at) continue;
        const atMs = Date.parse(String(r.at));
        if (from && (Number.isFinite(fromMs) && Number.isFinite(atMs) ? atMs < fromMs : String(r.at) < from)) continue;
        if (to && (Number.isFinite(toMs) && Number.isFinite(atMs) ? atMs > toMs : String(r.at) > to)) continue;
      }
      filtered.push(r);
    }
    filtered.sort((a, b) => compareIsoTime(a.at, b.at, order));
    return {
      total: filtered.length,
      offset: safeOffset,
      limit: cappedLimit,
      summary: this._rejectionSummary(filtered),
      rejections: filtered.slice(safeOffset, safeOffset + cappedLimit),
    };
  }

  /** Sanitized account directory with activity totals for the admin panel. */
  listUsers() {
    const lapStats = new Map();
    for (const lap of this.db.laps) {
      let s = lapStats.get(lap.username);
      if (!s) {
        s = { laps: 0, bestMs: null, bestMap: null, lastLapAt: null };
        lapStats.set(lap.username, s);
      }
      s.laps++;
      if (s.bestMs === null || lap.ms < s.bestMs) {
        s.bestMs = lap.ms;
        s.bestMap = lap.map;
      }
      if (lap.at && (!s.lastLapAt || lap.at > s.lastLapAt)) s.lastLapAt = lap.at;
    }
    const rejCounts = new Map();
    for (const r of this.rejections) {
      if (r.userId) rejCounts.set(r.userId, (rejCounts.get(r.userId) ?? 0) + 1);
    }
    const activeUserIds = this._activeSessionUserIds();
    const users = this.db.users.map((u) => {
      const s = lapStats.get(u.username);
      return {
        id: u.id,
        username: u.username,
        role: this._roleFor(u.username),
        createdAt: u.createdAt ?? null,
        lastLoginAt: u.lastLoginAt ?? null,
        loginCount: u.loginCount ?? 0,
        laps: s?.laps ?? 0,
        bestMs: s?.bestMs ?? null,
        bestMap: s?.bestMap ?? null,
        lastLapAt: s?.lastLapAt ?? null,
        rejections: rejCounts.get(u.id) ?? 0,
        activeSession: activeUserIds.has(u.id),
      };
    }).sort((a, b) => String(b.lastLapAt ?? b.lastLoginAt ?? b.createdAt ?? '')
      .localeCompare(String(a.lastLapAt ?? a.lastLoginAt ?? a.createdAt ?? '')));
    return {
      total: users.length,
      activeSessions: this._activeSessionCount(),
      users,
    };
  }

  /** Admin dashboard aggregates. mapNames maps ids to display names. */
  stats(mapNames = {}, extras = {}) {
    const players = new Map();
    const maps = new Map();
    const cars = new Map();
    const days = new Map();
    const userByName = new Map(this.db.users.map((u) => [u.username, u]));
    const ensureDay = (day) => {
      let bucket = days.get(day);
      if (!bucket) {
        bucket = { day, laps: 0, players: new Set(), signups: 0, rejections: 0, shadowBotguard: 0 };
        days.set(day, bucket);
      }
      return bucket;
    };

    for (const u of this.db.users) {
      const day = isoDay(u.createdAt);
      if (day) ensureDay(day).signups++;
    }

    const mapRejections = new Map();
    const playerRejections = new Map();
    for (const r of this.rejections) {
      if (r.map) mapRejections.set(r.map, (mapRejections.get(r.map) ?? 0) + 1);
      if (r.userId) playerRejections.set(r.userId, (playerRejections.get(r.userId) ?? 0) + 1);
      const day = isoDay(r.at);
      if (day) {
        const bucket = ensureDay(day);
        if (r.enforced) bucket.rejections++;
        else if (r.kind === 'botguard') bucket.shadowBotguard++;
      }
    }

    for (const lap of this.db.laps) {
      const day = isoDay(lap.at);
      if (day) {
        const bucket = ensureDay(day);
        bucket.laps++;
        bucket.players.add(lap.username);
      }
      let p = players.get(lap.username);
      if (!p) {
        const u = userByName.get(lap.username);
        p = {
          userId: lap.userId ?? u?.id ?? null,
          username: lap.username, laps: 0, bestMs: null, bestMap: null,
          firstAt: null, lastAt: null, mapSet: new Set(),
          createdAt: u?.createdAt ?? null, lastLoginAt: u?.lastLoginAt ?? null,
        };
        players.set(lap.username, p);
      }
      p.laps++;
      p.mapSet.add(lap.map);
      if (lap.at) {
        if (!p.firstAt || lap.at < p.firstAt) p.firstAt = lap.at;
        if (!p.lastAt || lap.at > p.lastAt) p.lastAt = lap.at;
      }
      if (p.bestMs === null || lap.ms < p.bestMs) {
        p.bestMs = lap.ms;
        p.bestMap = lap.map;
      }
      let m = maps.get(lap.map);
      if (!m) {
        m = {
          id: lap.map, name: mapNames[lap.map] ?? lap.map, laps: 0, currentLayoutLaps: 0,
          msSum: 0, msList: [], bestMs: null, bestUser: null, lastAt: null, players: new Set(),
        };
        maps.set(lap.map, m);
      }
      m.laps++;
      if (this.isCurrentLayout(lap)) m.currentLayoutLaps++;
      m.msSum += lap.ms;
      m.msList.push(lap.ms);
      m.players.add(lap.username);
      if (m.bestMs === null || lap.ms < m.bestMs) {
        m.bestMs = lap.ms;
        m.bestUser = lap.username;
      }
      if (lap.at && (!m.lastAt || lap.at > m.lastAt)) m.lastAt = lap.at;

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
      .map((m) => {
        m.msList.sort((a, b) => a - b);
        return {
          id: m.id, name: m.name, laps: m.laps, currentLayoutLaps: m.currentLayoutLaps,
          players: m.players.size, avgMs: Math.round(m.msSum / m.laps),
          medianMs: percentile(m.msList, 0.5), p90Ms: percentile(m.msList, 0.9),
          bestMs: m.bestMs, bestUser: m.bestUser, lastAt: m.lastAt,
          rejections: mapRejections.get(m.id) ?? 0,
        };
      })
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

    const playerRows = [...players.values()]
      .map((p) => ({
        username: p.username, laps: p.laps, bestMs: p.bestMs, bestMap: p.bestMap,
        firstAt: p.firstAt, lastAt: p.lastAt, maps: p.mapSet.size,
        rejections: p.userId ? (playerRejections.get(p.userId) ?? 0) : 0,
        createdAt: p.createdAt, lastLoginAt: p.lastLoginAt,
      }))
      .sort((a, b) => a.bestMs - b.bestMs);

    const timeseries = [...days.values()]
      .sort((a, b) => a.day.localeCompare(b.day))
      .map((d) => ({
        day: d.day,
        laps: d.laps,
        players: d.players.size,
        signups: d.signups,
        rejections: d.rejections,
        shadowBotguard: d.shadowBotguard,
      }));

    let bestLap = null;
    for (const lap of this.db.laps) if (!bestLap || lap.ms < bestLap.ms) bestLap = lap;

    return {
      generatedAt: new Date().toISOString(),
      totalLaps: this.db.laps.length,
      totalPlayers: players.size,
      totalUsers: this.db.users.length,
      activeSessions: this._activeSessionCount(),
      totalMaps: maps.size,
      features: this.features(),
      layouts: { ...this.layouts },
      bestLap: bestLap ? {
        username: bestLap.username, map: bestLap.map, ms: bestLap.ms, at: bestLap.at,
      } : null,
      rejections: this._rejectionSummary(this.rejections),
      timeseries,
      players: playerRows,
      maps: mapRows,
      cars: carRows,
      recent,
      ...(extras.liveRooms ? { liveRooms: extras.liveRooms } : {}),
    };
  }

  /** Admin moderation: drop one player's records on the current layout. */
  deleteTime(map, username) {
    if (typeof map !== 'string' || !MAP_RE.test(map)) {
      throw new StoreError(400, 'invalid_map', 'map must match [a-z0-9_-]{1,32}');
    }
    if (typeof username !== 'string' || username === '') {
      throw new StoreError(400, 'invalid_username', 'username required');
    }
    return this._removeCurrentTimes(map, (record) => record.username === username);
  }

  /** Admin moderation: wipe the current layout's board. */
  clearTimes(map) {
    if (typeof map !== 'string' || !MAP_RE.test(map)) {
      throw new StoreError(400, 'invalid_map', 'map must match [a-z0-9_-]{1,32}');
    }
    return this._removeCurrentTimes(map, () => true);
  }

  _removeCurrentTimes(map, matches) {
    const keep = (record) => record.map !== map || !this.isCurrentLayout(record) || !matches(record);
    const times = this.db.times.filter(keep);
    const laps = this.db.laps.filter(keep);
    const removed = this._currentBests(map).filter(matches).length;
    if (times.length !== this.db.times.length || laps.length !== this.db.laps.length) {
      if (laps.length !== this.db.laps.length) this._lapsRewrite = true;
      this.db.times = times;
      this.db.laps = laps;
      this._scheduleSave();
    }
    return { removed, times: this.topTimes(map) };
  }

  layoutFor(map) {
    return Object.hasOwn(this.layouts, map) ? this.layouts[map] : undefined;
  }

  recordLayout(record) {
    if (record.layout != null) return record.layout;
    if (record.map === 'alpine') return legacyFrostbiteLayout(record);
    if (record.map === 'sakura') return legacySakuraLayout(record);
    if (record.map === 'mesa') return formerMesaTraceLayout(record.trace) ?? legacyLayoutId(record.map);
    return legacyLayoutId(record.map);
  }

  isCurrentLayout(record) {
    return this.recordLayout(record) === this.layoutFor(record.map);
  }

  topTimes(map = DEFAULT_MAP, limit = 10) {
    return this._currentBests(map)
      .slice(0, limit)
      .map((t, i) => ({ rank: i + 1, username: t.username, ms: t.ms, at: t.at }));
  }

  _currentBests(map) {
    const bests = new Map();
    for (const t of this.db.times) {
      if (t.map !== map || !this.isCurrentLayout(t)) continue;
      const best = bests.get(t.userId);
      const winsTie = best && t.ms === best.ms && (
        hasReplayTrace(t) !== hasReplayTrace(best) ? hasReplayTrace(t) : t.layout != null && best.layout == null
      );
      if (!best || t.ms < best.ms || winsTie) {
        bests.set(t.userId, t);
      }
    }
    return [...bests.values()].sort((a, b) => a.ms - b.ms);
  }

  /** A player's own anticheat-validated best ms per map: the source of truth
      for the stats page, which never trusts the browser's local values. */
  bestsFor(userId) {
    const bests = {};
    for (const t of this.db.times) {
      if (t.userId === userId && this.isCurrentLayout(t) && t.ms < (bests[t.map] ?? Infinity)) bests[t.map] = t.ms;
    }
    return bests;
  }

}
