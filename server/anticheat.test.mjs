// server/anticheat.test.mjs — synthetic lap traces against the real circuit.
//
// The fixture drives the centreline of server/track-data.json at a fixed
// speed and samples it the way src/main.ts samples a live lap: every 200 ms,
// plus an exact final point on the line. Powers are applied the way the game
// fires them (the aimed WORMHOLE + the mark main.ts puts on the trace): the
// placement frame puts the car at the frame's position and carries
// { e: 'blink' }; the car keeps rolling from there.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

import { validateLap, RULES, trackList, trackLayoutIds } from './anticheat.mjs';
import { Store } from './store.mjs';
import { legacyFrostbiteLayout } from './frostbite-cutover.mjs';
import { legacySakuraLayout } from './sakura-cutover.mjs';
import { sakuraTraceLayout } from '../src/layout-cutover.mjs';
import { browserLegacyLayoutId, layoutId, legacyLayoutId } from '../src/layout-id.mjs';
import { localBestKey, readLocalBest } from '../src/localBest.ts';
import { ACT_FIELDS, OBS_FIELDS, Recorder } from '../src/recorder.ts';
import { appendLapTracePoint, appendTunnelBlink, recordLapSample, startLapTrace } from '../src/lapTrace.ts';
import { tunnelAim } from '../src/tunnel-aim.ts';
import { LAP_TRACE_SAMPLE_MS, MAX_LAP_TIME_MS, MAX_LAP_TRACE_POINTS } from '../src/lap-limits.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DATA = JSON.parse(fs.readFileSync(path.join(here, 'track-data.json'), 'utf8'));
const TRACK = DATA.coast;
const LAYOUT_FIXTURE = {
  id: 'fixture', name: 'Fixture Circuit', roadHalf: 4,
  start: { x: 0, z: 0, heading: 0 },
  points: [[0, 0], [0, 40], [40, 40], [40, 0], [0, 0]],
};
const CUTOVER_LAYOUTS = {
  alpine: '34b42c9dda0744a6',
  sakura: 'b4adad250c0087e2',
  mesa: '987d2557329afd77',
};
const WIDER_MESA_FIXTURE_ID = 'fixture-mesa-wider';

test('game and validator agree on every layout ID', async () => {
  const vite = await createServer({ configFile: false, server: { middlewareMode: true, ws: false } });
  try {
    const { trackLayouts } = await vite.ssrLoadModule('/src/world.ts');
    assert.deepEqual(trackLayouts(), trackLayoutIds());
  } finally {
    await vite.close();
  }
});

test('legacy laps stay on unchanged layouts and a slower new PB leaves history intact', (t) => {
  const dir = fs.mkdtempSync(path.join(here, '.layout-test-'));
  const db = path.join(dir, 'db.json');
  const user = { id: 'driver', username: 'driver' };
  const trace = [{ x: 1, z: 2, t: 0 }, { x: 1, z: 2, t: 23000 }];
  const old = { userId: user.id, username: user.username, map: 'mesa', ms: 20000, trace: [[1, 2, 0], [1, 2, 20000]] };
  fs.writeFileSync(db, JSON.stringify({ times: [old], laps: [old] }));
  const unchangedLayouts = { mesa: legacyLayoutId('mesa') };
  const unchanged = new Store(db, unchangedLayouts);
  const changedLayout = layoutId(LAYOUT_FIXTURE.roadHalf + 0.1, LAYOUT_FIXTURE.start, LAYOUT_FIXTURE.points);
  const changed = new Store(db, { mesa: changedLayout });
  t.after(() => {
    changed.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  assert.equal(unchanged.topTimes('mesa')[0].ms, old.ms);
  assert.equal(unchanged.bestsFor(user.id).mesa, old.ms);
  assert.deepEqual(unchanged.ghostFor('mesa').trace, old.trace);
  assert.deepEqual(changed.topTimes('mesa'), []);
  assert.deepEqual(changed.bestsFor(user.id), {});
  assert.equal(changed.ghostFor('mesa'), null);
  assert.equal(changed.identicalLapCount(user.id, 'mesa', old.ms), 0);

  assert.equal(changed.submitTime(user, 23000, 'mesa', trace)[0].ms, 23000);
  assert.equal(changed.bestsFor(user.id).mesa, 23000);
  assert.equal(changed.ghostFor('mesa').layout, changedLayout);
  assert.equal(changed.db.laps.at(-1).layout, changedLayout);
  assert.equal(changed.db.times.at(-1).layout, changedLayout);
  assert.deepEqual(changed.db.times[0], old);
  assert.deepEqual(changed.db.laps[0], old);
  const other = { id: 'other', username: 'other' };
  changed.submitTime(other, 24000, 'mesa', trace);
  assert.deepEqual(changed.deleteTime('mesa', user.username).times.map((row) => row.username), [other.username]);
  assert.deepEqual(changed.db.laps.map((lap) => lap.username), [user.username, other.username]);
  assert.equal(changed.clearTimes('mesa').removed, 1);
  assert.deepEqual(changed.db.times, [old]);
  assert.deepEqual(changed.db.laps, [old]);
  changed.flush();
  const reloaded = new Store(db, unchangedLayouts);
  assert.deepEqual(reloaded.ghostFor('mesa').trace, old.trace);
});

test('Frostbite legacy ghost traces override the timestamp fallback', () => {
  const pre = '2026-12-05T01:44:40Z';
  const post = '2026-12-05T01:44:41Z';
  const original = legacyLayoutId('alpine');
  const redraw = CUTOVER_LAYOUTS.alpine;
  const cutoff = Date.parse(post);
  const oldGate = [-18.5161, 36.6530, 0];
  const newGate = [18.7949, -49.0105, 0];
  assert.notEqual(original, redraw);
  assert.equal(legacyFrostbiteLayout({ at: post, trace: [oldGate, oldGate] }, cutoff), original);
  assert.equal(legacyFrostbiteLayout({ at: pre, trace: [newGate, newGate] }, cutoff), redraw);
  assert.equal(legacyFrostbiteLayout({ at: pre }, cutoff), original);
  assert.equal(legacyFrostbiteLayout({ at: post }, cutoff), redraw);
});

test('accepted cutover laps recover current bests without replacing archived bests', (t) => {
  const dir = fs.mkdtempSync(path.join(here, '.layout-test-'));
  const db = path.join(dir, 'db.json');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const user = { id: 'driver', username: 'driver' };
  const old = ['sakura', 'alpine', 'mesa'].map((map) => ({
    userId: user.id, username: user.username, map, ms: 20000, at: '2026-11-01T00:00:00Z',
    trace: map === 'mesa' ? [[-20.51, -32.06, 0], [-20.51, -32.06, 20000]] : null,
  }));
  const accepted = old.map((r) => ({
    ...r, trace: null, ms: 23000, at: '2026-12-05T02:00:00Z',
  }));
  const mesaTrace = [[-5.49, -32.15, 0], [-5.49, -32.15, 24000]];
  fs.writeFileSync(db, JSON.stringify({ times: old, laps: [
    ...old, ...accepted, { ...accepted[2], ms: 24000, trace: mesaTrace },
    { ...accepted[0], ms: 25000 },
    { ...accepted[0], ms: 19000, layout: legacyLayoutId('sakura') },
  ] }));
  const widerMesa = new Store(db, { mesa: WIDER_MESA_FIXTURE_ID });
  assert.deepEqual(widerMesa.topTimes('mesa'), []);
  assert.equal(widerMesa.bestsFor(user.id).mesa, undefined);
  assert.equal(widerMesa.ghostFor('mesa'), null);
  assert.deepEqual(widerMesa.db.times.filter((row) => row.map === 'mesa'), [old[2]]);

  const store = new Store(db, CUTOVER_LAYOUTS);
  t.after(() => store.close());
  assert.equal(store.topTimes('sakura')[0]?.ms, 23000);
  assert.deepEqual(store.bestsFor(user.id), { sakura: 23000, alpine: 23000, mesa: 24000 });
  assert.equal(store.ghostFor('sakura'), null);
  assert.deepEqual(store.ghostFor('mesa').trace, mesaTrace);
  assert.equal(store.submitTime(user, 26000, 'sakura')[0].ms, 23000);
  assert.deepEqual(store.db.times.slice(0, old.length), old);
  assert.equal(store.clearTimes('sakura').removed, 1);
  store.flush();
  const reloaded = new Store(db, CUTOVER_LAYOUTS);
  t.after(() => reloaded.close());
  assert.deepEqual(reloaded.topTimes('sakura'), []);
  assert.equal(reloaded.bestsFor(user.id).alpine, 23000);
  assert.deepEqual(reloaded.db.times[0], old[0]);
});

test('untagged Mesa times recorded at the former gate remain history', (t) => {
  const dir = fs.mkdtempSync(path.join(here, '.layout-test-'));
  const db = path.join(dir, 'db.json');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const old = { userId: 'driver', username: 'driver', map: 'mesa', ms: 20000,
    trace: [[-15.4, -31.6, 0], [-20.51, -32.06, 20000]] };
  const current = { ...old, ms: 23000, trace: [[-0.4, -32.8, 0], [-5.49, -32.15, 23000]] };
  fs.writeFileSync(db, JSON.stringify({ times: [old, current], laps: [] }));
  const store = new Store(db, { mesa: legacyLayoutId('mesa') });
  assert.equal(store.topTimes('mesa')[0].ms, current.ms);
  assert.equal(store.bestsFor(old.userId).mesa, current.ms);
  assert.deepEqual(store.ghostFor('mesa').trace, current.trace);
  assert.deepEqual(store.db.times, [old, current]);
});

test('correcting the Sakura cutoff restores the verified best and ghost', (t) => {
  const dir = fs.mkdtempSync(path.join(here, '.layout-test-'));
  const db = path.join(dir, 'db.json');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const layout = CUTOVER_LAYOUTS.sakura;
  const old = { userId: 'driver', username: 'driver', map: 'sakura', ms: 19000, at: '2026-12-05T01:00:00Z' };
  const wronglyDated = { ...old, ms: 20000, at: '2026-12-05T01:30:00Z' };
  const trace = [[-33.61, 32.19, 0], [-33.61, 32.19, 23000]];
  const verified = { ...old, ms: 23000, at: '2026-12-05T02:00:00Z', trace, layout };
  const { trace: _, ...journalBest } = verified;
  const journalOnly = { ...journalBest, userId: 'other', username: 'other', ms: 24000 };
  fs.writeFileSync(db, JSON.stringify({
    times: [old, verified], laps: [old, wronglyDated, journalBest, journalOnly],
  }));
  const read = (cutoff) => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
    import { Store } from ${JSON.stringify(new URL('./store.mjs', import.meta.url).href)};
    const store = new Store(process.argv[1], { sakura: ${JSON.stringify(layout)} });
    console.log(JSON.stringify({
      board: store.topTimes('sakura'), bests: store.bestsFor('driver'), ghost: store.ghostFor('sakura'),
    }));
    store.close();
  `, db], { encoding: 'utf8', env: { ...process.env, SPRITE_SAKURA_LAYOUT_CUTOVER: cutoff } }));
  assert.equal(read('2026-12-05T01:15:00Z').board[0].ms, 20000);
  const corrected = read('2026-12-05T01:59:24Z');
  assert.equal(corrected.board[0]?.ms, 23000);
  assert.equal(corrected.bests.sakura, 23000);
  assert.deepEqual(corrected.ghost.trace, trace);
  assert.deepEqual(corrected.board.map((row) => row.ms), [23000, 24000]);
});

test('a tied journal lap does not displace a replayable Sakura ghost on restart', (t) => {
  const dir = fs.mkdtempSync(path.join(here, '.layout-test-'));
  const db = path.join(dir, 'db.json');
  const at = '2026-12-05T02:00:00Z';
  const trace = [[-33.61, 32.19, 0], [-33.61, 32.19, 23000]];
  const best = { userId: 'driver', username: 'driver', map: 'sakura', ms: 23000, at, trace };
  const { trace: _, ...lap } = best;
  fs.writeFileSync(db, JSON.stringify({
    times: [best], laps: [{ ...lap, layout: CUTOVER_LAYOUTS.sakura }],
  }));
  const store = new Store(db, CUTOVER_LAYOUTS);
  t.after(() => {
    store.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  assert.deepEqual(store.topTimes('sakura').map((row) => row.ms), [23000]);
  assert.deepEqual(store.ghostFor('sakura')?.trace, trace);
});

test('Sakura legacy traces override dates only when one gate matches', () => {
  const pre = '2026-12-05T01:59:23Z';
  const post = '2026-12-05T01:59:24Z';
  const cutoff = Date.parse(post);
  const original = legacyLayoutId('sakura');
  const redraw = CUTOVER_LAYOUTS.sakura;
  const oldGate = [-57.998935, 0.457491];
  const newGate = [-33.606914, 32.193712];
  const middle = [-45.8, 16.3];
  assert.equal(legacySakuraLayout({ at: post, trace: [oldGate, oldGate] }, cutoff), original);
  assert.equal(legacySakuraLayout({ at: pre, trace: [newGate, newGate] }, cutoff), redraw);
  assert.equal(sakuraTraceLayout([middle, middle]), undefined);
  assert.equal(legacySakuraLayout({ at: pre, trace: [middle, middle] }, cutoff), original);
  assert.equal(legacySakuraLayout({ at: post, trace: [middle, middle] }, cutoff), redraw);
  assert.equal(legacySakuraLayout({ at: post }, cutoff + 1000), original);
});

test('local bests use only the current layout without removing history', () => {
  const layouts = { alpine: 'fixture-alpine-next', interlagos: 'fixture-interlagos-next' };
  const values = new Map([
    ['sprite-drift:best:interlagos', '20'],
    ['pixel-drift:best:alpine', '15'],
    ['pixel-drift:best:mesa', '14'],
    [localBestKey('alpine', legacyLayoutId('alpine')), '16'],
    [localBestKey('alpine', layouts.alpine), '23'],
  ]);
  const storage = { getItem: (key) => values.get(key) ?? null };
  const changedLayout = layoutId(LAYOUT_FIXTURE.roadHalf + 0.1, LAYOUT_FIXTURE.start, LAYOUT_FIXTURE.points);
  assert.equal(readLocalBest(storage, 'mesa', browserLegacyLayoutId('mesa'), 4740), 14);
  assert.equal(readLocalBest(storage, 'interlagos', layouts.interlagos, 11650), 0);
  assert.equal(readLocalBest(storage, 'alpine', layouts.alpine, 5000), 23);
  assert.equal(readLocalBest(storage, 'mesa', changedLayout, 4740), 0);
  assert.equal(values.size, 5);
});

function mockRecorderStore(t, tracks, episodes) {
  const stores = { tracks: new Map(tracks.map((row) => [row.id, row])),
    episodes: new Map(episodes.map((row) => [row.id, row])) };
  const db = {
    transaction(store) {
      const rows = stores[store];
      const tx = { objectStore: () => ({
        put(row) {
          rows.set(row.id, structuredClone(row));
          queueMicrotask(() => tx.oncomplete());
        },
        delete(id) {
          rows.delete(id);
          queueMicrotask(() => tx.oncomplete());
        },
        getAll() {
          const request = { result: [...rows.values()] };
          queueMicrotask(() => request.onsuccess());
          return request;
        },
      }) };
      return tx;
    },
  };
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'indexedDB');
  Object.defineProperty(globalThis, 'indexedDB', { configurable: true, value: {
    databases: async () => [],
    open() {
      const request = { result: db };
      queueMicrotask(() => request.onsuccess());
      return request;
    },
  } });
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'indexedDB', descriptor);
    else delete globalThis.indexedDB;
  });
  return stores;
}

test('recorder saves new geometry beside old geometry and exports only current runs', async (t) => {
  const old = LAYOUT_FIXTURE;
  const { id, name, roadHalf, start, points } = old;
  const map = { id, name, roadHalf: roadHalf + 0.1, start, track: points.map(([x, z]) => ({ x, z })) };
  const layout = layoutId(map.roadHalf, start, points);
  const episode = { id: 'old-run', mapId: id, createdAt: '2026-01-01', obs: [], act: [] };
  const stores = mockRecorderStore(t, [old], [episode]);
  const recorder = new Recorder(map);
  recorder.beginLap({ carName: 'PEARL GT', variant: 0, power: 'PEARL DRIFT' });
  const records = (await recorder.exportJsonl()).trim().split('\n').map((line) => JSON.parse(line));
  const tracks = records.filter((row) => row.kind === 'track');
  const episodes = records.filter((row) => row.kind === 'episode');
  assert.deepEqual(tracks.map((row) => [row.id, row.layout, row.roadHalf]), [[id, layout, map.roadHalf]]);
  assert.deepEqual(episodes.map((row) => [row.map, row.layout]), [[id, layout]]);
  assert.deepEqual(stores.tracks.get(id), old);
  assert.equal(stores.tracks.get(`${id}:${layout}`).layout, layout);
  assert.deepEqual(stores.episodes.get('old-run'), episode);
});

test('recorder exports and retries legacy runs only when evidence identifies the current layout', async (t) => {
  const pre = '2026-11-01T00:00:00Z';
  const post = '2026-12-05T02:00:00Z';
  const sample = ([x, z]) => [x, z, ...Array(OBS_FIELDS.length - 2).fill(0)];
  const run = (id, mapId, createdAt, gate, complete = true, layout) => ({
    id, mapId, createdAt, complete, layout, player: 'driver',
    obs: gate ? [...sample(gate), ...sample(gate)] : [],
    act: gate ? Array(ACT_FIELDS.length * 2).fill(0) : [],
  });
  const layout = CUTOVER_LAYOUTS;
  const current = [
    run('sakura-trace', 'sakura', pre, [-33.606914, 32.193712]),
    run('mesa-trace', 'mesa', post, [-5.49246, -32.14843]),
    run('tagged-current', 'sakura', post, null, false, layout.sakura),
  ];
  const history = [
    run('sakura-date', 'sakura', post, [-45.8, 16.3]),
    run('alpine-date', 'alpine', post, null, false),
    run('alpine-stale-tab', 'alpine', post, [-18.5161, 36.6530], false),
    run('sakura-old', 'sakura', post, [-57.998935, 0.457491]),
    run('sakura-unknown', 'sakura', '', [-45.8, 16.3]),
    run('sakura-tagged-old', 'sakura', post, [-33.606914, 32.193712], true, legacyLayoutId('sakura')),
    run('alpine-partial', 'alpine', pre, [18.7949, -49.0105], false),
    run('mesa-old', 'mesa', post, [-20.51, -32.06]),
    run('mesa-unknown', 'mesa', post, null, false),
  ];
  const tracks = Object.entries(layout).map(([mapId, id]) => ({
    ...LAYOUT_FIXTURE, id: `${mapId}:${id}`, mapId, layout: id,
  }));
  tracks.push({
    ...LAYOUT_FIXTURE, id: `mesa:${WIDER_MESA_FIXTURE_ID}`, mapId: 'mesa', layout: WIDER_MESA_FIXTURE_ID,
  });
  const stores = mockRecorderStore(t, tracks, [...current, ...history]);
  const map = { ...LAYOUT_FIXTURE, track: LAYOUT_FIXTURE.points.map(([x, z]) => ({ x, z })) };
  let uploads = 0;
  const recorder = new Recorder(map, { layouts: layout, fetch: async () => {
    uploads++;
    return Response.json({ episodes: 1 });
  } });
  const exported = (await recorder.exportJsonl()).trim().split('\n').map(JSON.parse)
    .filter((row) => row.kind === 'episode');
  const newerMesa = new Recorder(map, { layouts: { mesa: WIDER_MESA_FIXTURE_ID } });
  assert.doesNotMatch(await newerMesa.exportJsonl(), /"kind":"episode"/);
  assert.deepEqual(await recorder.uploadPending(), { episodes: current.length });
  assert.equal(uploads, current.length);
  assert.deepEqual(exported.map(({ id, layout }) => [id, layout]).sort(),
    current.map((ep) => [ep.id, layout[ep.mapId]]).sort());
  assert.deepEqual([...stores.episodes.values()], [
    ...current.filter((ep) => ep.layout == null).map((ep) => ({ ...ep, uploaded: true })), ...history,
  ]);
  assert.deepEqual(await recorder.uploadPending(), { episodes: 0 });
  assert.deepEqual(await recorder.upload(), { episodes: 0, bytes: 0 });
});

const SAMPLE_MS = 200; // the client's lap trace interval
const STEP = 2;        // metres between synthetic path points

/** The centreline as a uniform path of STEP-metre samples from the line. */
function lapPath(track = TRACK) {
  const points = track.points;
  const n = points.length;
  const start = points.reduce(
    (best, p, i) =>
      Math.hypot(p[0] - track.start.x, p[1] - track.start.z) <
      Math.hypot(points[best][0] - track.start.x, points[best][1] - track.start.z) ? i : best,
    0,
  );
  const out = [];
  let i = start;
  let travelled = 0;
  for (let guard = 0; guard < n * 4 && travelled < track.length - 0.3; guard++) {
    const a = points[i];
    const b = points[(i + 1) % n];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 1e-6) { i = (i + 1) % n; continue; }
    for (let k = 0; k < len; k += STEP) {
      const f = k / len;
      out.push({ x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, s: travelled + k });
    }
    travelled += len;
    i = (i + 1) % n;
  }
  return out;
}

const PATH = lapPath();
const TOTAL = PATH[PATH.length - 1].s;

/** Point at arc length s along the centreline. */
function at(s) {
  if (s <= 0) return PATH[0];
  let lo = 0;
  let hi = PATH.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (PATH[mid].s <= s) lo = mid;
    else hi = mid - 1;
  }
  return PATH[lo];
}

/** Unit direction of the centreline at arc length s. */
function dirAt(s) {
  const a = at(Math.max(0, s - 1));
  const b = at(Math.min(TOTAL, s + 1));
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const d = Math.hypot(dx, dz) || 1;
  return [dx / d, dz / d];
}

/**
 * Drive the lap at `speed` units/s, sampled every `sample` ms. Each blink is
 * { at, delta?: [dx, dz] }: on the placement frame the car lands `delta`
 * (default: BLINK_MAX straight ahead) from its previous frame and the frame
 * carries e: 'blink'. Placement frames take no clock time.
 */
function drive(speed, { blinks = [], sample = SAMPLE_MS } = {}) {
  const marks = blinks
    .map((b) => ({ s: b.at, delta: b.delta ?? null, done: false }))
    .sort((a, b) => a.s - b.s);
  const trace = [{ x: PATH[0].x, z: PATH[0].z, t: 0 }];
  let t = 0;
  let placed = 0; // metres gained by placements, for the car's position
  for (;;) {
    const next = t + sample;
    const s = Math.min(TOTAL, (next / 1000) * speed + placed);
    if (s >= TOTAL) break;
    t = next;
    const hit = marks.find((m) => !m.done && m.s <= s);
    if (!hit) {
      const p = at(s);
      trace.push({ x: p.x, z: p.z, t });
      continue;
    }
    hit.done = true;
    const before = trace[trace.length - 1];
    const ahead = dirAt(s);
    const delta = hit.delta ?? [ahead[0] * RULES.BLINK_MAX, ahead[1] * RULES.BLINK_MAX];
    const was = at(s);
    const nx = before.x + delta[0];
    const nz = before.z + delta[1];
    // the car resumes rolling from where it landed; the clock keeps ticking
    placed = Math.min(TOTAL - s, Math.max(0, (nx - was.x) * ahead[0] + (nz - was.z) * ahead[1]));
    trace.push({ x: nx, z: nz, t, e: 'blink' });
  }
  const ms = Math.round((TOTAL / speed) * 1000);
  trace.push({ x: PATH[PATH.length - 1].x, z: PATH[PATH.length - 1].z, t: ms });
  return { ms, trace };
}

/** How far along the lap a placement sits. */
const REL = (f) => TOTAL * f;

function markTimes(trace) {
  return trace.filter((p) => p.e === 'blink').map((p) => p.t);
}

const clean = drive(30);

test('fixture sanity: the clean lap is a real lap', () => {
  const v = validateLap('coast', clean.ms, clean.trace);
  assert.equal(v.ok, true, v.reason);
  assert.ok(v.summary.pathLength > TRACK.length * 0.8);
  assert.ok(Math.abs(v.summary.avgSpeed - 30) < 1);
});

test('clean full-throttle lap passes', () => {
  for (const speed of [20, 30, 31]) {
    const lap = drive(speed);
    const v = validateLap('coast', lap.ms, lap.trace);
    assert.equal(v.ok, true, `${speed} u/s: ${v.reason}`);
  }
});

test('Sakura lap validates through both branches of the overpass', () => {
  const path = lapPath(DATA.sakura);
  const trace = [];
  for (const p of path) {
    const t = Math.round(p.s / 22 * 1000);
    if (trace.length && t - trace.at(-1).t < SAMPLE_MS) continue;
    trace.push({ x: p.x, z: p.z, t });
  }
  const finish = path.at(-1);
  const ms = Math.round(finish.s / 22 * 1000);
  if (trace.at(-1).t !== ms) trace.push({ x: finish.x, z: finish.z, t: ms });
  const v = validateLap('sakura', ms, trace);
  assert.equal(v.ok, true, v.reason);
});

test('clean lap with a marked WORMHOLE placement passes', () => {
  // aimed placement: lands full radius ahead of the previous sample
  const lap = drive(30, { blinks: [{ at: REL(0.9) }] });
  assert.equal(markTimes(lap.trace).length, 1);
  const v = validateLap('coast', lap.ms, lap.trace);
  assert.equal(v.ok, true, v.reason);
  assert.equal(v.summary.blinks, 1);
});

test('a marked sideways 12 m placement passes', () => {
  // aimed WORMHOLE: 12 m to the side of the travel line, still inside the disc
  const lap = drive(30, { blinks: [{ at: REL(0.8), delta: [0, 12] }] });
  assert.equal(markTimes(lap.trace).length, 1);
  const v = validateLap('coast', lap.ms, lap.trace);
  assert.equal(v.ok, true, v.reason);
});

test('two marked placements at or past the cooldown pass', () => {
  // the car drives both placements for real (more travel than one lap, so
  // each lands ahead on the road); the second fires ten seconds after the
  // first, on the trace clock
  const lap = drive(30);
  const firstAt = Math.floor(lap.trace.length * 0.2);
  const secondAt = Math.min(lap.trace.length - 3, firstAt + 50);
  for (const k of [firstAt, secondAt]) {
    // a placement lands 1 m up the road on its own frame: inside the disc,
    // and the car keeps rolling where it landed
    const p = lap.trace[k];
    const q = lap.trace[k - 1];
    const left = Math.hypot(p.x - q.x, p.z - q.z) || 1;
    lap.trace[k] = { x: q.x + ((p.x - q.x) / left) * 1.1, z: q.z + ((p.z - q.z) / left) * 1.1, t: p.t, e: 'blink' };
  }
  const at = markTimes(lap.trace);
  assert.equal(at.length, 2, `marks ${at}`);
  const gap = Math.abs(at[1] - at[0]);
  assert.ok(gap >= RULES.WORMHOLE_COOLDOWN * 1000, `marks ${at}`);
  const v = validateLap('coast', lap.ms, lap.trace);
  assert.equal(v.ok, true, v.reason);
  assert.equal(v.summary.blinks, 2, v.reason);
});

test('two marked placements at the fastest in-game cadence pass', () => {
  // DUNE RUNNER's cooldown is 8 s x the 0.90 power stat (powers.ts x
  // carStats.ts) = 7.2 s, so a driver placing two tunnels back to back is
  // legal play; the floor must take the lap, not refuse it. The marks sit
  // 7.4 s apart on the trace clock (the placement jump covers the extra
  // arc, same as the live game).
  const jump = RULES.BLINK_MAX;
  const lap = drive(30, { blinks: [{ at: REL(0.2) }, { at: REL(0.2) + 7.4 * 30 + jump }] });
  const at = markTimes(lap.trace);
  assert.equal(at.length, 2, `marks ${at}`);
  const gap = Math.abs(at[1] - at[0]);
  assert.ok(gap >= RULES.WORMHOLE_COOLDOWN * 1000, `gap ${gap} under the floor`);
  assert.ok(gap < 9000, `gap ${gap} is the fast cadence, not the old floor`);
  const v = validateLap('coast', lap.ms, lap.trace);
  assert.equal(v.ok, true, v.reason);
  assert.equal(v.summary.blinks, 2, v.reason);
});

test('an unmarked 14 m teleport fails', () => {
  // same geometry as a legal placement, but the frame carries no mark
  const lap = drive(30);
  const i = Math.floor(lap.trace.length * 0.5);
  const a = lap.trace[i - 1];
  const p = lap.trace[i];
  lap.trace[i] = { x: a.x + 12, z: a.z, t: p.t };
  const v = validateLap('coast', lap.ms, lap.trace);
  assert.equal(v.ok, false);
  assert.equal(v.reason, 'impossible speed');
});

test('a marked 24 m placement fails', () => {
  const lap = drive(30, { blinks: [{ at: REL(0.3), delta: [0, 24] }] });
  assert.equal(markTimes(lap.trace).length, 1);
  const v = validateLap('coast', lap.ms, lap.trace);
  assert.equal(v.ok, false);
  assert.equal(v.reason, 'blink jump too far');
});

test('a marked 23 m placement passes (collide push-out slack)', () => {
  // 22 m promised + a hair of barrier push-out is legal play; anything past
  // BLINK_MAX + PUSH_SLACK still rejects (see the 24 m test above)
  const lap = drive(30, { blinks: [{ at: REL(0.4), delta: [0, 23] }] });
  const v = validateLap('coast', lap.ms, lap.trace);
  assert.equal(v.ok, true, `reason: ${v.reason}`);
});

test('a tunnel-heavy lap is judged against its own skip budget', () => {
  // a slowish lap (~30 s, sampled clear of the still threshold) carrying three
  // full-radius placements loses 3 x
  // BLINK_MAX of rolled route by design; the length ratio alone would call
  // this "route too short"
  const lap = drive(12, { blinks: [{ at: REL(0.1006) }, { at: REL(0.4804) }, { at: REL(0.8603) }] });
  assert.equal(markTimes(lap.trace).length, 3);  
  // (this lap's marks are spaced clear of the 9 s cooldown in wall time)
  const v = validateLap('coast', lap.ms, lap.trace);
  assert.equal(v.ok, true, `reason: ${v.reason}`);
});

test('three Tunnel placements do not add stalls when the trace already has the departure', () => {
  const lap = drive(12, { blinks: [{ at: REL(0.1006) }, { at: REL(0.4804) }, { at: REL(0.8603) }] });
  const trace = [];
  const withDuplicates = [];
  for (const point of lap.trace) {
    if (point.e !== 'blink') {
      trace.push(point);
      withDuplicates.push(point);
      continue;
    }
    const last = trace.at(-1);
    const departure = { ...last, t: point.t };
    const aimSamples = [{ ...last, t: point.t - 1 }, departure];
    trace.push(...aimSamples);
    withDuplicates.push(...aimSamples, departure, point);
    appendTunnelBlink(trace, departure, point);
  }
  assert.equal(markTimes(trace).length, 3);
  assert.equal(validateLap('coast', lap.ms, withDuplicates).reason, 'lap trace stalls');
  const v = validateLap('coast', lap.ms, trace);
  assert.equal(v.ok, true, v.reason);
});

test('marked placements closer together than the cooldown fail', () => {
  const lap = drive(30);
  for (const k of [Math.floor(lap.trace.length * 0.8), Math.floor(lap.trace.length * 0.86)]) {
    const p = lap.trace[k];
    lap.trace[k] = { ...p, e: 'blink' };
  }
  assert.equal(markTimes(lap.trace).length, 2);
  const v = validateLap('coast', lap.ms, lap.trace);
  assert.equal(v.ok, false, `reason: ${v.reason}`);
  assert.equal(v.reason, 'blink marks too frequent');
});

test('a sideways-marked teleport to the infield fails', () => {
  // 25 m sideways in one marked frame: outside the disc, and off the circuit
  const lap = drive(30, { blinks: [{ at: REL(0.8), delta: [0, 25] }] });
  const v = validateLap('coast', lap.ms, lap.trace);
  assert.equal(v.ok, false);
  assert.ok(/blink jump too far|off the circuit|impossible/.test(v.reason), v.reason);
});

test('a drift between successive circuit laps passes', () => {
  // the car spins and reverses direction without net travel for a while
  const lap = drive(30);
  for (let i = 50; i < 54; i++) {
    lap.trace[i] = { ...lap.trace[i - 1], x: lap.trace[i - 1].x + (i % 2 ? 1.5 : -1.5) };
  }
  // the drift ate its travel: the car rolls on to the line afterwards
  for (let i = 54; i < lap.trace.length - 1; i++) {
    lap.trace[i].t += 600;
  }
  lap.trace[lap.trace.length - 1].t += 600;
  const v = validateLap('coast', lap.ms, lap.trace);
  assert.equal(v.ok, true, v.reason);
});

test('a doctored (shortened) clock fails', () => {
  const lap = drive(30);
  const forced = Math.round(lap.ms * 0.4);
  const v = validateLap('coast', forced, lap.trace);
  assert.equal(v.ok, false);
  // the trace clock outruns the submitted time
  assert.ok(/malformed|clock|impossible|line/.test(v.reason), v.reason);
  // edit the whole clock: trace and submitted time shrink together
  for (const p of lap.trace) p.t = Math.round(p.t * 0.4);
  const w = validateLap('coast', forced, lap.trace);
  assert.equal(w.ok, false);
  assert.equal(w.reason, 'impossible speed');
});

test('a frozen clock fails', () => {
  const lap = drive(30);
  for (const p of lap.trace) p.t = Math.round(p.t / 2);
  const v = validateLap('coast', lap.ms, lap.trace);
  assert.equal(v.ok, false);
  assert.ok(/clock|impossible/.test(v.reason), v.reason);
});

test('a start/stop jitter trace fails', () => {
  // stop, hop, stop, hop, stop, hop: three 0.6 s stands on a full lap
  // a stop is at least two samples held at one spot, then a step
  const lap = drive(30);
  const stops = [26, 38, 50];
  for (const from of stops) {
    const q = lap.trace[from - 1];
    for (let k = from; k < from + 3; k++) {
      lap.trace[k] = { x: q.x, z: q.z, t: lap.trace[k].t };
    }
  }
  const v = validateLap('coast', lap.ms, lap.trace);
  // a stop is held samples; either the stall check or the speed cap catches
  // the hop that makes up the lost ground
  assert.equal(v.ok, false, 'jitter accepted');
  assert.ok(/stalls|impossible/.test(v.reason), v.reason);
});

test('unknown event marks are rejected', () => {
  const lap = drive(30);
  lap.trace[5] = { ...lap.trace[5], e: 'warp' };
  const v = validateLap('coast', lap.ms, lap.trace);
  assert.equal(v.ok, false);
  assert.equal(v.reason, 'unknown trace event');
});

test('laps on circuits without trace data are refused', () => {
  for (const c of trackList()) {
    if (c.id === 'coast') continue;
    assert.equal(validateLap(c.id, clean.ms, clean.trace).ok, false);
  }
});

test('rules keep the derived numbers honest', () => {
  assert.equal(RULES.MAX_SPEED, 72); // 32 hard clamp × 1.5 power × 1.5 headroom
  assert.equal(RULES.BLINK_MAX, 22);
  assert.equal(RULES.WORMHOLE_COOLDOWN, 7); // under DUNE RUNNER's 7.2 s cadence
  assert.ok(!('BLINK_ANGLE' in RULES), 'aimed placements have no direction rule');
});

/* alpine runs its centreline close to itself: two stretches 18.2 m apart
   (arc 58 m -> 129 m, 71 m of road between them) and 20.4 m apart across the
   start line, and the validator's own off-road tolerance is
   roadHalf + MAX_OFF_TRACK = 18.2 m. A car can therefore cross between the two
   branches while every sample stays near some part of the circuit, which is
   invisible to distance-to-track and to the bounding box: only the stretch of
   road the lap never passes gives it away. 26 u/s is DUNE RUNNER's top speed,
   16.12 u/s the same car on grass (src/car.ts surface factor). */
const ALPINE = DATA.alpine;
const ALPINE_TOP = 26;
const ALPINE_GRASS = ALPINE_TOP * 0.62;

/** Uniform STEP-metre course around a circuit, starting at its line. */
function course(track) {
  const pts = track.points;
  const out = [];
  let start = 0;
  for (let i = 1; i < pts.length; i++) {
    if (Math.hypot(pts[i][0] - track.start.x, pts[i][1] - track.start.z) <
        Math.hypot(pts[start][0] - track.start.x, pts[start][1] - track.start.z)) start = i;
  }
  let travelled = 0;
  for (let i = start, guard = 0; guard < pts.length * 4 && travelled < track.length - 0.3; guard++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 1e-6) { i = (i + 1) % pts.length; continue; }
    for (let k = 0; k < len; k += STEP) {
      const f = k / len;
      out.push({ x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, s: travelled + k });
    }
    travelled += len;
    i = (i + 1) % pts.length;
  }
  return { path: out, total: out[out.length - 1].s };
}

const ALPINE_COURSE = course(ALPINE);

test('the shorter Interlagos circuit accepts a full lap', () => {
  const track = DATA.interlagos;
  assert.notEqual(trackLayoutIds().interlagos, legacyLayoutId('interlagos'));
  assert.ok(track.length >= 900 && track.length <= 1000);
  assert.equal(track.roadHalf, 3.8);
  const { path, total } = course(track);
  const ms = Math.round(total / 25 * 1000);
  const trace = [];
  let i = 0;
  for (let t = 0; t < ms; t += SAMPLE_MS) {
    while (i + 1 < path.length && path[i + 1].s <= t * 0.025) i++;
    trace.push({ x: path[i].x, z: path[i].z, t });
  }
  trace.push({ x: path.at(-1).x, z: path.at(-1).z, t: ms });
  const v = validateLap('interlagos', ms, trace);
  assert.equal(v.ok, true, v.reason);
});

test('slow Interlagos laps retain valid full traces, even at the lap time limit', () => {
  const { path, total } = course(DATA.interlagos);
  for (const ms of [184650, MAX_LAP_TIME_MS]) {
    const trace = [];
    const powerTime = LAP_TRACE_SAMPLE_MS * 211 - 100;
    const blinkTime = LAP_TRACE_SAMPLE_MS * 213 - 100;
    const blinkDistance = 4;
    const atTime = (t) => {
      const distance = (total - blinkDistance) * t / ms + (t > blinkTime ? blinkDistance : 0);
      let lo = 0, hi = path.length - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (path[mid].s <= distance) lo = mid;
        else hi = mid;
      }
      const a = path[lo], b = path[hi];
      const f = (distance - a.s) / (b.s - a.s);
      return { x: +(a.x + (b.x - a.x) * f).toFixed(2), z: +(a.z + (b.z - a.z) * f).toFixed(2), t };
    };
    for (let t = 0; t < ms; t += 50) {
      const p = atTime(t);
      if (t === powerTime) appendLapTracePoint(trace, { ...p, e: 'power' });
      else if (t === blinkTime) appendTunnelBlink(trace, p, { ...atTime(t + 0.001), t });
      else recordLapSample(trace, t, p.x, p.z, -2.18, 0);
      assert.ok(trace.length <= MAX_LAP_TRACE_POINTS);
    }
    appendLapTracePoint(trace, atTime(ms));
    assert.ok(trace.length > 600 && trace.length <= MAX_LAP_TRACE_POINTS);
    assert.equal(trace[0].t, 0);
    if (ms === 184650) assert.equal(trace[1].t, LAP_TRACE_SAMPLE_MS);
    else assert.ok(trace[1].t > LAP_TRACE_SAMPLE_MS);
    const verdict = validateLap('interlagos', ms, trace);
    assert.equal(verdict.ok, true, `${ms}ms: ${verdict.reason}`);
    const track = DATA.interlagos;
    assert.ok(track.points.every(([x, z]) =>
      trace.some((p) => Math.hypot(p.x - x, p.z - z) <= track.roadHalf)));
    const compact = Store.prototype._shortTrace(trace);
    const blink = compact.findIndex((p) => p[4] === 'blink');
    const departure = atTime(blinkTime);
    assert.deepEqual(compact[blink - 1], [departure.x, departure.z, blinkTime, null]);
    assert.ok(compact.some((p) => p[2] === powerTime && p[4] === 'power'));
    assert.equal(compact[0][2], 0);
    assert.equal(compact.at(-1)[2], ms);
    if (ms === 184650) {
      const truncated = [trace[0], ...trace.filter((p) => p.t >= 35300)];
      assert.equal(validateLap('interlagos', ms, truncated).reason, 'incomplete circuit');
    }
  }
});

test('lap validation rejects traces over the point limit', () => {
  const trace = Array(MAX_LAP_TRACE_POINTS + 1).fill(clean.trace[0]);
  assert.equal(validateLap('coast', clean.ms, trace).reason, 'lap trace too long');
});

function alpineAt(s) {
  const p = ALPINE_COURSE.path;
  if (s <= 0) return p[0];
  let lo = 0;
  let hi = p.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (p[mid].s <= s) lo = mid;
    else hi = mid - 1;
  }
  return p[lo];
}

/**
 * Drive alpine's road at its top speed. `cut` leaves the road at arc `from` and
 * rejoins at arc `to`: `by` 'grass' drives the straight line between them at
 * off-road speed, 'mark' places the car there with one WORMHOLE mark.
 */
function alpineLap(cut = null) {
  const total = ALPINE_COURSE.total;
  const trace = [{ x: alpineAt(0).x, z: alpineAt(0).z, t: 0 }];
  let s = 0;
  let t = 0;
  while (s < total - 0.5) {
    if (cut && s >= cut.from && s < cut.to) {
      const a = alpineAt(cut.from);
      const b = alpineAt(cut.to);
      if (cut.by === 'mark') {
        trace.push({ x: b.x, z: b.z, t, e: 'blink' });
      } else {
        const steps = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.z - a.z) /
          ((SAMPLE_MS / 1000) * ALPINE_GRASS)));
        for (let k = 1; k <= steps; k++) {
          const f = k / steps;
          t += SAMPLE_MS;
          trace.push({ x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, t });
        }
      }
      s = cut.to;
      continue;
    }
    s += (SAMPLE_MS / 1000) * ALPINE_TOP;
    t += SAMPLE_MS;
    const p = alpineAt(Math.min(total, s));
    trace.push({ x: p.x, z: p.z, t });
  }
  const ms = trace[trace.length - 1].t;
  const end = alpineAt(total);
  trace.push({ x: end.x, z: end.z, t: ms });
  return { ms, trace };
}

test('an alpine lap that follows the road passes', () => {
  const lap = alpineLap();
  const v = validateLap('alpine', lap.ms, lap.trace);
  assert.equal(v.ok, true, v.reason);
  assert.ok(v.summary.pathLength > ALPINE.length * 0.95, `${v.summary.pathLength}`);
});

test('an alpine lap that cuts the switchback fails', () => {
  // 18.2 m across the grass, rejoining 71 m up the road
  const lap = alpineLap({ from: 58, to: 129, by: 'grass' });
  const v = validateLap('alpine', lap.ms, lap.trace);
  assert.equal(v.ok, false, 'cut lap accepted');
  assert.equal(v.reason, 'incomplete circuit');
});

test('an alpine switchback cut taken with a placement fails', () => {
  // the mark makes the jump legal-looking, but the road between the two
  // branches is still never passed
  const lap = alpineLap({ from: 58, to: 129, by: 'mark' });
  assert.equal(lap.trace.filter((p) => p.e === 'blink').length, 1);
  const v = validateLap('alpine', lap.ms, lap.trace);
  assert.equal(v.ok, false, 'marked cut accepted');
  assert.equal(v.reason, 'incomplete circuit');
});

test('Dune Runner can tunnel across a long alpine switchback', () => {
  const lap = alpineLap({ from: 45, to: 122, by: 'mark' });
  const blink = lap.trace.findIndex((p) => p.e === 'blink');
  const a = lap.trace[blink - 1];
  const b = lap.trace[blink];
  const jump = Math.hypot(b.x - a.x, b.z - a.z);
  assert.ok(jump > 23, `expected a placement beyond the old radius, got ${jump} m`);
  const v = validateLap('alpine', lap.ms, lap.trace, 2);
  assert.equal(v.ok, true, v.reason);
  assert.equal(v.summary.blinks, 1);
});

test('Dune Runner can Tunnel past nearly half of Frostbite Pass', () => {
  const lap = alpineLap({ from: 129, to: 332, by: 'mark' });
  const i = lap.trace.findIndex((p) => p.e === 'blink');
  const a = lap.trace[i - 1];
  const b = lap.trace[i];
  const jump = Math.hypot(b.x - a.x, b.z - a.z);
  assert.ok(jump > 41 && jump < 80, jump);
  const v = validateLap('alpine', lap.ms, lap.trace, 2);
  assert.equal(v.ok, true, `${v.reason}; ${jump.toFixed(1)} m placement`);
  assert.ok(v.summary.pathLength < ALPINE.length * 0.6, v.summary);
  assert.equal(validateLap('alpine', lap.ms, lap.trace, 1).reason, 'Tunnel requires Dune Runner');
  delete b.e;
  assert.equal(validateLap('alpine', lap.ms, lap.trace, 2).reason, 'impossible speed');
});

test('the same Dune Runner skip needs an instantaneous mark and the right car', () => {
  const lap = alpineLap({ from: 45, to: 122, by: 'mark' });
  const blink = lap.trace.findIndex((p) => p.e === 'blink');
  assert.equal(validateLap('alpine', lap.ms, lap.trace, 1).reason, 'Tunnel requires Dune Runner');
  lap.trace[blink].t += SAMPLE_MS / 2;
  assert.equal(validateLap('alpine', lap.ms, lap.trace, 2).reason, 'blink jump too far');
  lap.trace[blink].t -= SAMPLE_MS / 2;
  delete lap.trace[blink].e;
  const v = validateLap('alpine', lap.ms, lap.trace, 2);
  assert.equal(v.ok, false);
  assert.equal(v.reason, 'impossible speed');
});

test('a Tunnel trace stamps an exact departure when the car has not moved since the last sample', () => {
  const trace = [{ x: 0, z: 0, t: 200 }];
  appendTunnelBlink(trace, { x: 0, z: 0, t: 300 }, { x: 40, z: 0, t: 300 });
  assert.deepEqual(trace, [{ x: 0, z: 0, t: 200 }, { x: 0, z: 0, t: 300 },
    { x: 40, z: 0, t: 300, e: 'blink' }]);
});

test('a Tunnel crossing the finish cannot aim beyond the trace gate', () => {
  const { points, start: gate } = DATA.sakura;
  const n = points.length - 1;
  const dist = ([x, z]) => Math.hypot(x - gate.x, z - gate.z);
  const start = points.reduce((best, p, i) => dist(p) < dist(points[best]) ? i : best, 0);
  const at = (i) => {
    const [x, z] = points[(start + i) % n];
    return { x, z };
  };
  const origin = at(n - 8);
  const pointer = at(82);
  assert.ok(Math.hypot(pointer.x - gate.x, pointer.z - gate.z) > 35);
  assert.ok(Math.hypot(pointer.x - origin.x, pointer.z - origin.z) < 40);
  const landing = tunnelAim(origin, pointer, gate);
  assert.ok(Math.hypot(landing.x - gate.x, landing.z - gate.z) <= 35,
    `landing is ${Math.hypot(landing.x - gate.x, landing.z - gate.z)} m from the gate`);
  assert.ok(Math.hypot(landing.x - pointer.x, landing.z - pointer.z) < 5);
});

test('the next lap trace starts at the previous Tunnel finish, even after leaving the gate', () => {
  const track = DATA.sakura;
  const { path, total } = course(track);
  const gateDistance = (p) => Math.hypot(p.x - track.start.x, p.z - track.start.z);
  const i = path.findIndex((p) => gateDistance(p) > 35);
  const boundary = path[i - 1];
  const trace = startLapTrace({ x: boundary.x, z: boundary.z });
  assert.ok(gateDistance(boundary) <= 35);
  recordLapSample(trace, 17, path[i].x, path[i].z, 0, 0);
  let k = i;
  const speed = 25 / 1000;
  const ms = Math.round((total - boundary.s) / speed);
  for (let t = SAMPLE_MS; t < ms; t += SAMPLE_MS) {
    while (k + 1 < path.length && path[k + 1].s <= boundary.s + t * speed) k++;
    recordLapSample(trace, t, path[k].x, path[k].z, 0, 0);
  }
  appendLapTracePoint(trace, { x: track.start.x, z: track.start.z, t: ms });
  const v = validateLap('sakura', ms, trace, 2);
  assert.equal(v.ok, true, v.reason);
  assert.deepEqual(trace[0], { x: boundary.x, z: boundary.z, t: 0 });
});

test('a solo lap keeps the start-to-landing portion of a finishing Tunnel', () => {
  const track = DATA.mesa;
  const { path, total } = course(track);
  const gateDistance = (p) => Math.hypot(p.x - track.start.x, p.z - track.start.z);
  const boundary = path.find((p) => p.s >= 65 && gateDistance(p) < 35);
  assert.ok(Math.hypot(boundary.x - track.start.x, boundary.z - track.start.z) < 35);
  const trace = startLapTrace({ x: boundary.x, z: boundary.z }, track.start);
  const speed = 25 / 1000;
  const ms = Math.round((total - boundary.s) / speed);
  let k = path.indexOf(boundary);
  for (let t = SAMPLE_MS; t < ms; t += SAMPLE_MS) {
    while (k + 1 < path.length && path[k + 1].s <= boundary.s + t * speed) k++;
    recordLapSample(trace, t, path[k].x, path[k].z, 0, 0);
  }
  appendLapTracePoint(trace, { x: track.start.x, z: track.start.z, t: ms });
  assert.equal(validateLap('mesa', ms, trace.slice(1).map(({ e, ...p }) => p), 2).reason, 'route too short');
  const v = validateLap('mesa', ms, trace, 2);
  assert.equal(v.ok, true, v.reason);
});

/* Submissions captured from real validator runs, replayed byte-for-byte. These
   fixtures carry no RULES constants, so a rule change that flips a verdict fails
   here instead of quietly agreeing with itself. */
test('captured submissions replay to their recorded verdict', () => {
  const dir = path.join(here, 'fixtures/rejections');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  assert.ok(files.length >= 4, `fixture set present (${files.length})`);
  assert.ok(files.includes('clean-lap.json'), 'the set keeps a lap that is accepted');
  for (const file of files) {
    const fx = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    assert.deepEqual(validateLap(fx.mapId, fx.ms, fx.trace), fx.verdict, file);
  }
});
