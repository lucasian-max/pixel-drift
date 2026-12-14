import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import { registerHooks, stripTypeScriptTypes } from 'node:module';
import { Rooms, ROOM_TTL_MS } from './rooms.mjs';

const DATA = JSON.parse(fs.readFileSync(new URL('./track-data.json', import.meta.url)));
const track = DATA.coast;
class Socket extends EventEmitter {
  readyState = 1;
  bufferedAmount = 0;
  frames = [];
  send(raw) { this.frames.push(JSON.parse(raw)); }
  close(code) { this.code = code; this.readyState = 3; this.emit('close'); }
}
function setup(map = 'coast') {
  let time = 100000;
  const rooms = new Rooms(() => time);
  const room = rooms.get('TEST', map);
  const ws = new Socket();
  const c = rooms.join(ws, room, { username: 'ace' });
  return { rooms, room, ws, c, advance: (ms) => { time += ms; } };
}
function start(s) {
  s.rooms.message(s.room, s.c, { t: 'start' });
  s.advance(3600);
}
function lap(s, ms = 20000, t = DATA[s.room.map] ?? track) {
  const pts = t.points.slice(0, -1);
  const at = pts.reduce((a, p, i) => Math.hypot(p[0] - t.start.x, p[1] - t.start.z) <
    Math.hypot(pts[a][0] - t.start.x, pts[a][1] - t.start.z) ? i : a, 0);
  for (let i = 0; i <= pts.length; i++) {
    s.advance(ms / (pts.length + 1));
    const p = pts[(at + i) % pts.length];
    s.rooms.message(s.room, s.c, { t: 'state', x: p[0], z: p[1], h: 0, sp: 25, u: 900, lap: 999 });
  }
  s.rooms.message(s.room, s.c, { t: 'lap', ms, lap: 999 });
}

test('roster owns unique ids and slots; full closes 4005 and a departure frees its slot', () => {
  const s = setup();
  const second = s.rooms.join(new Socket(), s.room);
  assert.deepEqual(s.rooms.roster(s.room).map((r) => r.slot).sort(), [0, 1]);
  assert.equal(new Set(s.rooms.roster(s.room).map((r) => r.id)).size, 2);
  const third = new Socket(); s.rooms.join(third, s.room); assert.equal(third.code, 4005);
  second.ws.close(1000);
  assert.equal(s.rooms.summary(s.room).cap, 2);   // the title reads its head count against this
  const replacement = s.rooms.join(new Socket(), s.room);
  assert.equal(replacement.slot, 1);
  assert.equal(s.room.clients.size, 2);
  assert.equal(s.rooms.get('TEST', 'alpine').map, 'coast');
});

test('every circuit the game ships opens a room; a name off the list does not', () => {
  const rooms = new Rooms(() => 100000);
  const codes = ['MAPA', 'MAPB', 'MAPC', 'MAPD', 'MAPE', 'MAPG'];
  Object.keys(DATA).forEach((id, i) => {
    const room = rooms.get(codes[i], id);
    assert.equal(room.map, id);
    assert.equal(rooms.summary(room).map, id);
  });
  // the first room keeps the circuit it was opened on, whatever a joiner asks
  assert.equal(rooms.get('MAPA', 'mesa').map, Object.keys(DATA)[0]);
  assert.equal(rooms.get('NOPE', 'nowhere'), null);
  assert.equal(rooms.create('nowhere'), null);
  // no map at all falls back to the default circuit rather than an empty room
  assert.equal(rooms.get('MAPF').map, 'coast');
});

test('a lap is judged against the circuit the room is racing on', () => {
  const s = setup('mesa');
  assert.equal(s.rooms.summary(s.room).map, 'mesa');
  start(s);
  lap(s);
  assert.equal(s.c.lap, 1);
  assert.equal(s.ws.frames.at(-1).valid, true);
  assert.equal(s.ws.frames.at(-1).best.ms, 20000);
});

test('Mirage Mesa laps accept the widened corridor without allowing sustained departures', () => {
  const { x, z, heading: h } = DATA.mesa.start;
  for (const [offset, reason] of [[6, ''], [6.3, 'off_track']]) {
    const s = setup('mesa');
    start(s);
    for (let i = 0; i < 5; i++) {
      s.advance(200);
      s.rooms.message(s.room, s.c, {
        t: 'state', x: x + Math.cos(h) * offset, z: z - Math.sin(h) * offset, h, sp: 0,
      });
    }
    lap(s);
    assert.equal(s.ws.frames.at(-1).reason, reason, `${offset} m from the Mesa centerline`);
    assert.equal(s.ws.frames.at(-1).valid, !reason);
  }
});

test('a room moves circuit between races, and every racer hears it', () => {
  const s = setup();
  const other = s.rooms.join(new Socket(), s.room);
  s.rooms.message(s.room, s.c, { t: 'map', map: 'mesa' });
  assert.equal(s.room.map, 'mesa');
  assert.equal(s.rooms.summary(s.room).map, 'mesa');
  assert.equal(other.ws.frames.filter((f) => f.t === 'map').at(-1).map, 'mesa');
  // the laps and bests went with the circuit being left
  for (const c of s.room.clients.values()) {
    assert.equal(c.lap, 0);
    assert.equal(c.bestLapMs, 0);
    assert.equal(c.lastStateAt, null);
  }
  // both cars are parked on the new circuit's grid, not on the old one's
  const start = DATA.mesa.start;
  for (const racer of s.rooms.roster(s.room)) {
    assert.ok(Math.hypot(racer.x - start.x, racer.z - start.z) < 12, racer.name);
  }
  // a name off the list changes nothing, and so does naming the current circuit
  s.rooms.message(s.room, s.c, { t: 'map', map: 'nowhere' });
  s.rooms.message(s.room, s.c, { t: 'map', map: 'mesa' });
  assert.equal(s.room.map, 'mesa');
  // a departure frees the seat, and a joiner lands on the circuit the room moved to
  other.ws.close(1000);
  const late = new Socket(); s.rooms.join(late, s.room);
  assert.equal(late.frames[0].map, 'mesa');
});

test('a circuit switch is refused mid-race and opens a finished room as a lobby', () => {
  const s = setup();
  start(s);
  s.rooms.message(s.room, s.c, { t: 'map', map: 'alpine' });
  assert.equal(s.room.map, 'coast');
  assert.equal(s.ws.frames.filter((f) => f.t === 'map').length, 0);
  for (let i = 1; i <= 3; i++) lap(s);
  assert.equal(s.room.finished, true);
  // the race is over, so the circuit may move — and its results stay behind
  s.rooms.message(s.room, s.c, { t: 'map', map: 'alpine' });
  assert.equal(s.room.map, 'alpine');
  assert.equal(s.room.finished, false);
  assert.equal(s.room.startAt, 0);
  assert.equal(s.room.standings.length, 0);
  assert.equal(s.room.best, null);
});

test('countdown starts once; lobby poses and early laps never accrue progress', () => {
  const s = setup();
  lap(s); assert.equal(s.c.lap, 0);
  s.rooms.message(s.room, s.c, { t: 'start' });
  const at = s.room.startAt;
  s.rooms.message(s.room, s.c, { t: 'start' });
  assert.equal(s.room.startAt, at);
  s.rooms.message(s.room, s.c, { t: 'state', x: 3, z: 4, h: 0, sp: 20, u: 1, lap: 99 });
  assert.equal(s.c.progress, 0);
  const late = new Socket(); s.rooms.join(late, s.room);
  assert.equal(late.frames[0].startIn, 3600);
  late.close(1000);   // two seats: the next joiner needs this one to leave
  s.advance(4000);
  const racing = new Socket(); s.rooms.join(racing, s.room);
  assert.equal(racing.frames[0].startIn, 0);
  assert.equal(racing.frames[0].racing, true);
});

test('three driven laps finish once in race order; reset rematches every racer', () => {
  const s = setup(); const other = s.rooms.join(new Socket(), s.room);
  start(s);
  other.bestLapMs = 13000; // a faster single lap does not win a first-to-three race
  for (let i = 1; i <= 3; i++) { lap(s); assert.equal(s.c.lap, i, JSON.stringify(s.ws.frames.at(-1))); }
  assert.equal(s.room.finished, true);
  assert.equal(s.room.standings[0].id, s.c.id);
  assert.equal(s.room.standings[1].id, other.id);
  assert.equal(s.ws.frames.filter((f) => f.t === 'finish').length, 1);
  lap(s); assert.equal(s.c.lap, 3);
  other.ws.close(1000);   // the finished room frees a seat for the late joiner
  const late = new Socket(); s.rooms.join(late, s.room);
  assert.equal(late.frames[0].standings.length, 2);
  s.rooms.message(s.room, s.c, { t: 'reset' });
  assert.equal(s.room.finished, false);
  assert.equal(s.room.standings.length, 0);
  for (const c of s.room.clients.values()) {
    assert.equal(c.lap, 0); assert.equal(c.bestLapMs, 0); assert.equal(c.lastStateAt, null);
  }
  assert.equal(s.ws.frames.at(-1).t, 'start');
});

test('the finish display compares accepted room laps and marks a faster unfinished racer', async (t) => {
  globalThis.location = { hostname: 'localhost' };
  t.after(() => { delete globalThis.location; });
  const sourceDir = new URL('../src/', import.meta.url).href;
  const accountUrl = new URL('../src/account.ts', import.meta.url).href;
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier.startsWith('.') && !/\.[cm]?[jt]s$/.test(specifier)) {
        return next(`${specifier}.ts`, context);
      }
      return next(specifier, context);
    },
    load(url, context, next) {
      const loaded = next(url, context);
      if (!url.startsWith(sourceDir) || !url.endsWith('.ts')) return loaded;
      const source = String(loaded.source);
      const javascript = stripTypeScriptTypes(url === accountUrl
        ? source.replaceAll('import.meta.env', '({ MODE: "test" })') : source, {
        mode: 'transform',
      });
      return { ...loaded, format: 'module', source: javascript };
    },
  });
  t.after(() => hooks.deregister());
  const { Net } = await import('../src/net.ts');
  const { PixelUI } = await import('../src/pixelui.ts');

  const s = setup();
  const other = s.rooms.join(new Socket(), s.room, { username: 'quick' });
  const net = new Net();
  const toasts = [];
  net.onLapAccepted = (lap) => toasts.push(lap);
  start(s);
  lap({ ...s, c: other }, 28800);
  lap(s, 32700);
  s.rooms.message(s.room, s.c, { t: 'lap', ms: 31000 }); // invalid between crossings
  lap(s, 32700);
  lap(s, 35850);
  for (const frame of s.ws.frames) net.handle(frame);

  assert.deepEqual(toasts, [
    { ms: 32700, pb: true, delta: null },
    { ms: 32700, pb: false, delta: 0 },
    { ms: 35850, pb: false, delta: 3150 },
  ]);
  assert.equal(net.finished, true);
  const labels = [];
  const ui = Object.assign(Object.create(PixelUI.prototype), {
    w: 320, h: 180,
    ctx: {
      fillRect() {},
      measureText: (label) => ({ width: label.length * 5 }),
      fillText: (label) => labels.push(label),
    },
  });
  ui.drawRoomResults({ results: net.finalStandings, lapsToFinish: net.lapsToFinish, winner: net.winner.name });
  assert.ok(labels.includes('1  ACE  0:32.70'));
  assert.ok(labels.includes('2  QUICK  0:28.80  DNF 1/3'));

  const pastFinish = s.ws.frames.length;
  s.rooms.message(s.room, s.c, { t: 'reset' });
  s.advance(3600);
  lap(s, 36000);
  lap(s, 34000);
  for (const frame of s.ws.frames.slice(pastFinish)) net.handle(frame);
  assert.deepEqual(toasts.slice(3), [
    { ms: 36000, pb: true, delta: null },
    { ms: 34000, pb: true, delta: -2000 },
  ]);
});

test('parked progress spoof, short clock, off-road and teleport laps are rejected', () => {
  for (const kind of ['parked', 'time', 'offroad', 'teleport']) {
    const s = setup(); start(s);
    if (kind === 'parked') {
      s.advance(20000);
      s.rooms.message(s.room, s.c, { t: 'state', x: track.start.x, z: track.start.z, h: 0, sp: 0, u: 1, lap: 3 });
      s.rooms.message(s.room, s.c, { t: 'lap', ms: 20000 });
    } else if (kind === 'time') lap(s, 1000);
    else {
      const old = s.rooms.message.bind(s.rooms);
      let count = 0;
      s.rooms.message = (room, c, msg) => {
        if (msg.t === 'state' && ++count === 100) {
          old(room, c, { ...msg, x: 0, z: -200 });
          s.advance(50);
        }
        old(room, c, msg);
      };
      lap(s);
    }
    assert.equal(s.c.lap, 0, kind);
    assert.equal(s.ws.frames.filter((f) => f.t === 'lap').at(-1).valid, false, kind);
  }
});

test('reset clears teleport history and lap window; client lap counts are ignored', () => {
  const s = setup(); start(s); lap(s); assert.equal(s.c.lap, 1);
  s.rooms.message(s.room, s.c, { t: 'reset' });
  assert.equal(s.c.lastStateAt, null); assert.equal(s.c.lap, 0);
  lap(s); assert.equal(s.c.lap, 1);
  s.rooms.message(s.room, s.c, { t: 'lap', ms: 20000, lap: 3 });
  assert.equal(s.c.lap, 1); assert.equal(s.room.finished, false);
});

test('returning to the lobby makes a solo race inviteable without cancelling a shared race', () => {
  const s = setup(); start(s); lap(s);
  assert.equal(s.rooms.inviteProblem(s.room).error, 'race_in_progress');
  s.rooms.message(s.room, s.c, { t: 'reset', lobby: true });
  assert.equal(s.rooms.inviteProblem(s.room), null);
  assert.equal(s.rooms.summary(s.room).racing, false);
  assert.equal(s.c.bestLapMs, 0);
  assert.equal(s.room.best, null);

  const guest = s.rooms.join(new Socket(), s.room);
  start(s);
  const at = s.room.startAt;
  s.rooms.message(s.room, s.c, { t: 'reset', lobby: true });
  assert.equal(s.room.startAt, at);
  assert.equal(s.room.clients.size, 2);
  assert.equal(guest.ws.frames.at(-1).t, 'start');
});

test('empty TTL starts at last departure; tickets expire, are room-bound and single-use', () => {
  const s = setup();
  const ticket = s.rooms.ticket(s.room, { username: 'ace' });
  assert.equal(s.rooms.consumeTicket(ticket, 'TEST').user.username, 'ace');
  assert.equal(s.rooms.consumeTicket(ticket, 'TEST'), null);
  const wrong = s.rooms.ticket(s.room, null);
  assert.equal(s.rooms.consumeTicket(wrong, 'ABCD'), null);
  const expired = s.rooms.ticket(s.room, null);
  s.advance(30001); assert.equal(s.rooms.consumeTicket(expired, 'TEST'), null);
  s.advance(ROOM_TTL_MS); s.rooms.tick(); assert.equal(s.rooms.rooms.size, 1);
  s.ws.close(1000); s.advance(ROOM_TTL_MS - 1); s.rooms.tick();
  assert.equal(s.rooms.rooms.size, 1);
  s.advance(1); s.rooms.tick(); assert.equal(s.rooms.rooms.size, 0);
});

test('poses retain finite elevation and variant; reverse jitter cannot earn a lap', () => {
  const s = setup(); start(s);
  const pts = track.points.slice(0, -1);
  const at = pts.reduce((a, p, i) => Math.hypot(p[0] - track.start.x, p[1] - track.start.z) <
    Math.hypot(pts[a][0] - track.start.x, pts[a][1] - track.start.z) ? i : a, 0);
  for (let i = 0; i < 500; i++) {
    s.advance(50);
    const p = pts[(at + (i % 2 ? 2 : 0)) % pts.length];
    s.rooms.message(s.room, s.c, { t: 'state', x: p[0], z: p[1], h: 0, sp: 4, y: 7, variant: 2 });
  }
  assert.equal(s.rooms.roster(s.room)[0].y, 7);
  assert.equal(s.rooms.roster(s.room)[0].variant, 2);
  s.rooms.message(s.room, s.c, { t: 'lap', ms: 25000 });
  assert.equal(s.c.lap, 0);
  assert.equal(s.ws.frames.at(-1).reason, 'invalid_progress');
  s.rooms.message(s.room, s.c, { t: 'reset' });
  assert.equal(s.rooms.roster(s.room)[0].y, 0);
});

test('wormhole-sized placement is allowed once; repeated placements dirty the lap', () => {
  const s = setup(); start(s);
  const state = { t: 'state', x: track.start.x, z: track.start.z, h: 0, sp: 4 };
  s.rooms.message(s.room, s.c, state);
  s.advance(50);
  s.rooms.message(s.room, s.c, { ...state, e: 'blink' });
  assert.equal(s.c.dirty, false);
  s.advance(50);
  s.rooms.message(s.room, s.c, { ...state, e: 'blink' });
  assert.equal(s.c.dirty, true);
});

test('Midnight Spiral tracks a roof-to-descent Tunnel without awarding skipped progress', () => {
  const id = 'midnight-spiral';
  const s = setup(id);
  start(s);
  const points = DATA[id].points;
  const pose = (i, e) => {
    const [x, z] = points[i];
    s.advance(50);
    s.rooms.message(s.room, s.c, { t: 'state', x, z, h: 0, sp: 25, e });
  };
  for (let i = 0; i <= 692; i++) pose(i);
  const before = s.c.progress;
  pose(942, 'blink');
  assert.equal(s.c.index, 942);
  assert.equal(s.c.progress, before);
  assert.equal(s.c.dirty, false);
  for (let i = 943; i < points.length; i++) pose(i);
  s.rooms.message(s.room, s.c, { t: 'lap', ms: 77500 });
  assert.equal(s.ws.frames.at(-1).valid, true);
});

test('Midnight Spiral debits progress when Tunnel returns to an earlier branch', () => {
  const s = setup('midnight-spiral');
  start(s);
  const points = DATA['midnight-spiral'].points;
  const sendPose = ([x, z], e) => {
    s.advance(50);
    s.rooms.message(s.room, s.c, { t: 'state', x, z, h: 0, sp: 20, e });
  };
  sendPose(points[942]);
  const before = s.c.progress;
  sendPose(points[692], 'blink');
  assert.equal(s.c.index, 692);
  assert.equal(s.c.dirty, false);
  assert.ok(Math.abs(s.c.progress - (before - 250 / (points.length - 1))) < 1e-9,
    'returning to an earlier branch must debit the intervening progress');
});

test('sustained corridor departure is rejected without needing a teleport', () => {
  const s = setup(); start(s);
  const h = track.start.heading;
  const x = track.start.x + Math.cos(h) * (track.roadHalf + 5);
  const z = track.start.z - Math.sin(h) * (track.roadHalf + 5);
  for (let i = 0; i < 5; i++) {
    s.advance(200);
    s.rooms.message(s.room, s.c, { t: 'state', x, z, h, sp: 0 });
  }
  assert.equal(s.c.dirty, false);
  assert.ok(s.c.offMs > 600);
  s.advance(20000);
  s.rooms.message(s.room, s.c, { t: 'lap', ms: 20000 });
  assert.equal(s.ws.frames.at(-1).reason, 'off_track');
  assert.equal(s.c.lap, 0);
});
