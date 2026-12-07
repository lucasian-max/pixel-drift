// In-memory room races. No Store writes: room laps never enter the solo board.
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import { RULES } from './anticheat.mjs';
import { LAP_GATE_RADIUS } from '../src/layout-cutover.mjs';
import { circuitArc, DUNE_RUNNER_VARIANT, signedCircuitArc, TUNNEL_ARC_LIMIT, TUNNEL_RADIUS } from '../src/tunnel-limits.mjs';

const TRACKS = JSON.parse(fs.readFileSync(new URL('./track-data.json', import.meta.url), 'utf8'));
const TRACK_ARCS = Object.fromEntries(Object.entries(TRACKS).map(([id, { points }]) => [
  id, circuitArc(points.length - 1, (i, j) => Math.hypot(points[j][0] - points[i][0], points[j][1] - points[i][1])),
]));
export const ROOM_CODE_RE = /^[A-HJ-NP-Z2-9]{4}$/;
export const ROOM_TTL_MS = 2 * 60 * 60 * 1000;
// two seats: a room is a head-to-head, and the grid puts those two side by side
export const MAX_RACERS = 2;
export const TICK_MS = 50;
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const LAPS = 3, COUNTDOWN = 3600, MIN_LAP_MS = 12000, MAX_LAP_MS = 600000;

function send(ws, body) {
  if (ws.readyState === 1 && ws.bufferedAmount < 65536) ws.send(JSON.stringify(body));
}
function nearest(track, x, z, guess = null) {
  const n = track.points.length - 1;
  let best = Infinity, at = 0;
  const range = guess === null ? n : 121;
  for (let k = 0; k < range; k++) {
    const i = guess === null ? k : (guess + k - 60 + n) % n;
    const p = track.points[i];
    const d = (p[0] - x) ** 2 + (p[1] - z) ** 2;
    if (d < best) { best = d; at = i; }
  }
  if (guess !== null && best > 900) return nearest(track, x, z);
  return { distance: Math.sqrt(best), i: at };
}
function grid(track, slot) {
  const { x, z, heading: h } = track.start;
  const back = 2.2 + Math.floor(slot / 2) * 5.4;
  const side = (slot % 2 ? 1 : -1) * 2.5;
  return { x: x + Math.sin(h) * back + Math.cos(h) * side,
    z: z + Math.cos(h) * back - Math.sin(h) * side, h };
}

export class Rooms {
  constructor(now = Date.now) {
    this.now = now;
    this.rooms = new Map();
    this.tickets = new Map();
    this.hits = new Map();
    this.nextId = 1;
  }
  rateLimited(ip) {
    const now = this.now();
    const hits = (this.hits.get(ip) ?? []).filter((at) => now - at < 60000);
    hits.push(now);
    this.hits.set(ip, hits);
    return hits.length > 30;
  }
  get(code, map = 'coast') {
    if (!ROOM_CODE_RE.test(code) || !Object.hasOwn(TRACKS, map)) return null;
    let room = this.rooms.get(code);
    if (!room) {
      room = { code, map, clients: new Map(), emptyAt: this.now(),
        best: null, winner: null, finished: false, startAt: 0, standings: [] };
      this.rooms.set(code, room);
    }
    return room;
  }
  create(map = 'coast') {
    for (let i = 0; i < 40; i++) {
      const bytes = randomBytes(4);
      const code = [...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join('');
      if (!this.rooms.has(code)) return this.get(code, map);
    }
    return null;
  }
  inviteProblem(room) {
    if (!room?.clients.size) return { code: 4006, error: 'room_gone' };
    if (room.clients.size >= MAX_RACERS) return { code: 4005, error: 'room_full' };
    if (room.startAt && !room.finished) return { code: 4007, error: 'race_in_progress' };
    return null;
  }
  ticket(room, user, invite = false) {
    const ticket = randomBytes(24).toString('hex');
    this.tickets.set(ticket, { code: room.code, user, invite, expires: this.now() + 30000 });
    return ticket;
  }
  consumeTicket(ticket, code) {
    const found = this.tickets.get(ticket);
    this.tickets.delete(ticket);
    return found && found.code === code && found.expires > this.now() ? found : null;
  }
  roster(room) {
    return [...room.clients.values()]
      .sort((a, b) => b.lap - a.lap || b.u - a.u || a.slot - b.slot)
      .map((c, i) => ({
        id: c.id, name: c.name, slot: c.slot, place: i + 1,
        x: c.x, z: c.z, h: c.h, sp: c.speed, u: c.u, lap: c.lap,
        best: c.bestLapMs, variant: c.variant, y: c.y ?? 0,
      }));
  }
  summary(room) {
    return { room: room.code, map: room.map, players: room.clients.size,
      // the seats the room has: the title reads its head count against it
      cap: MAX_RACERS, racers: this.roster(room), best: room.best, finished: room.finished,
      winner: room.winner, standings: room.standings, laps: LAPS,
      startIn: Math.max(0, room.startAt - this.now()), racing: room.startAt > 0 };
  }
  broadcast(room, body) {
    for (const c of room.clients.values()) send(c.ws, body);
  }
  resetClient(room, c, clearBest = false) {
    Object.assign(c, grid(TRACKS[room.map], c.slot), {
      speed: 0, y: 0, u: 0, lap: 0, progress: 0, lastU: null, index: null,
      dirty: false, offMs: 0, lastStateAt: null, lastBlinkAt: -Infinity, tunnelFinish: false,
      lapAt: Math.max(this.now(), room.startAt),
    });
    if (clearBest) c.bestLapMs = 0;
  }
  join(ws, room, user = null) {
    if (room.clients.size >= MAX_RACERS) { ws.close(4005, 'room full'); return; }
    if (!room.clients.size) {
      Object.assign(room, { finished: false, winner: null, best: null, startAt: 0, standings: [] });
    }
    const used = new Set([...room.clients.values()].map((c) => c.slot));
    let slot = 0;
    while (used.has(slot)) slot++;
    const names = new Set([...room.clients.values()].map((c) => c.name));
    let name = user?.username;
    while (!name || (!user && names.has(name))) name = 'GUEST' + (100 + Math.floor(Math.random() * 900));
    const c = { id: 'p' + this.nextId++, name, slot, ws, bestLapMs: 0, variant: 0 };
    this.resetClient(room, c);
    room.clients.set(c.id, c);
    send(ws, { t: 'welcome', ...this.summary(room), id: c.id, name, slot, count: room.clients.size });
    ws.on('message', (raw) => {
      let msg;
      try { msg = JSON.parse(raw.toString()); } catch { return; }
      if (msg && typeof msg === 'object') this.message(room, c, msg);
    });
    ws.on('close', () => {
      room.clients.delete(c.id);
      if (!room.clients.size) room.emptyAt = this.now();
      this.broadcast(room, { t: 'left', id: c.id, name, count: room.clients.size });
    });
    ws.on('error', () => {});
    return c;
  }
  message(room, c, msg) {
    const now = this.now();
    if (msg.t === 'start' && !room.finished && !room.startAt) {
      room.startAt = now + COUNTDOWN;
      for (const racer of room.clients.values()) this.resetClient(room, racer, true);
      this.broadcast(room, { t: 'start', ms: COUNTDOWN });
      return;
    }
    if (msg.t === 'reset') {
      if (room.finished) {
        Object.assign(room, { finished: false, winner: null, best: null, standings: [], startAt: now + COUNTDOWN });
        for (const racer of room.clients.values()) this.resetClient(room, racer, true);
        this.broadcast(room, { t: 'rematch', laps: LAPS });
        this.broadcast(room, { t: 'start', ms: COUNTDOWN });
      } else if (msg.lobby === true && room.clients.size === 1 && room.startAt) {
        room.startAt = 0;
        room.best = null;
        this.resetClient(room, c, true);
      } else this.resetClient(room, c);
      return;
    }
    /* The circuit belongs to the room, not to whoever opened it: between races
       either racer may move it, the server validates the name and everyone is
       told. Mid-race it is refused — the laps in flight and the standings are
       the circuit being left — and a finished race opens back up as a lobby on
       the new circuit rather than carrying its results across. */
    if (msg.t === 'map') {
      if (typeof msg.map !== 'string' || !Object.hasOwn(TRACKS, msg.map)) return;
      if (room.startAt && !room.finished) return;
      if (room.map === msg.map) return;
      room.map = msg.map;
      Object.assign(room, { finished: false, winner: null, best: null, startAt: 0, standings: [] });
      for (const racer of room.clients.values()) this.resetClient(room, racer, true);
      this.broadcast(room, { t: 'map', map: room.map });
      return;
    }
    if (msg.t === 'state') {
      const { x, z, h, sp } = msg;
      if (![x, z, h, sp].every(Number.isFinite) || Math.abs(x) > 10000 || Math.abs(z) > 10000) return;
      if (Number.isInteger(msg.variant) && msg.variant >= 0 && msg.variant < 3) c.variant = msg.variant;
      // Lobby/countdown poses cannot accrue a lap. The grid belongs to the server.
      if (!room.startAt || now < room.startAt || room.finished) return;
      const elapsed = c.lastStateAt === null ? TICK_MS : Math.max(1, now - c.lastStateAt);
      const jump = Math.hypot(x - c.x, z - c.z);
      let tunnel = false;
      if (msg.e === 'blink') {
        const radius = c.variant === DUNE_RUNNER_VARIANT ? TUNNEL_RADIUS : RULES.BLINK_MAX;
        if (now - c.lastBlinkAt < RULES.WORMHOLE_COOLDOWN * 1000 ||
            jump > radius + RULES.PUSH_SLACK + RULES.ROLL_LIMIT) c.dirty = true;
        else tunnel = c.variant === DUNE_RUNNER_VARIANT;
        c.lastBlinkAt = now;
      } else if (c.lastStateAt !== null && jump > 12 && jump / (elapsed / 1000) > RULES.MAX_SPEED * 3) c.dirty = true;
      const track = TRACKS[room.map];
      const landing = tunnel ? nearest(track, x, z) : null;
      const tunnelProgress = landing && c.index !== null &&
        Math.abs(signedCircuitArc(TRACK_ARCS[room.map], c.index, landing.i)) <= TUNNEL_ARC_LIMIT;
      const p = tunnelProgress ? landing : nearest(track, x, z, c.index);
      c.index = p.i;
      const n = track.points.length - 1;
      const start = nearest(track, track.start.x, track.start.z).i;
      const u = ((p.i - start + n) % n) / n;
      if (p.distance > track.roadHalf + 2.4) {
        c.offMs += Math.min(200, elapsed);
        if (p.distance > track.roadHalf + 12) c.dirty = true;
      }
      c.tunnelFinish = false;
      if (c.lastU !== null) {
        let d = u - c.lastU;
        if (d < -0.5) d++; else if (d > 0.5) d--;
        // Signed progress prevents forward/backward jitter from building a lap.
        if (Math.abs(d) < 0.08 || tunnelProgress) c.progress += d;
        else c.dirty = true;
        c.tunnelFinish = tunnelProgress && d > 0 && c.lastU > 0.8 && u < 0.2 &&
          Math.hypot(x - track.start.x, z - track.start.z) <= LAP_GATE_RADIUS;
      }
      c.y = Number.isFinite(msg.y) ? Math.max(0, Math.min(50, msg.y)) : 0;
      Object.assign(c, { x, z, h, speed: Math.max(-80, Math.min(80, sp)),
        u, lastU: u, lastStateAt: now });
      return;
    }
    if (msg.t !== 'lap' || room.finished) return;
    const ms = Math.round(msg.ms);
    let reason = '';
    if (!room.startAt || now < room.startAt) reason = 'not_racing';
    else if (!Number.isFinite(ms) || ms < MIN_LAP_MS || ms > MAX_LAP_MS || ms > now - c.lapAt + 2000) reason = 'invalid_time';
    else if (c.offMs > 600 || c.dirty) reason = 'off_track';
    else if (c.progress < 0.85 || c.progress > 1.6 || (!c.tunnelFinish && c.u > 0.08 && c.u < 0.92)) reason = 'invalid_progress';
    if (!reason) {
      c.lap++;
      if (!c.bestLapMs || ms < c.bestLapMs) c.bestLapMs = ms;
      if (!room.best || ms < room.best.ms) room.best = { name: c.name, ms };
    }
    c.progress = 0; c.dirty = false; c.offMs = 0; c.tunnelFinish = false; c.lapAt = Math.max(now, room.startAt);
    this.broadcast(room, { t: 'lap', id: c.id, name: c.name, ms,
      valid: !reason, reason, lap: c.lap, best: room.best, bestLap: c.bestLapMs });
    if (c.lap === LAPS && !reason) {
      room.finished = true;
      room.winner = { id: c.id, name: c.name, ms };
      room.standings = this.roster(room);
      this.broadcast(room, { t: 'finish', winner: room.winner, standings: room.standings, laps: LAPS });
    }
  }
  tick() {
    const now = this.now();
    for (const [code, room] of this.rooms) {
      if (!room.clients.size) {
        if (now - room.emptyAt >= ROOM_TTL_MS) this.rooms.delete(code);
      } else this.broadcast(room, { t: 'states', ...this.summary(room), count: room.clients.size });
    }
    for (const [key, t] of this.tickets) if (now >= t.expires) this.tickets.delete(key);
    for (const [ip, hits] of this.hits) if (hits.every((at) => now - at >= 60000)) this.hits.delete(ip);
  }
}
