import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { PointLight, Scene } from 'three';
import { Store } from '../server/store.mjs';

const accountUrl = new URL('../src/account.ts', import.meta.url).href;

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && !/\.[cm]?[jt]s$/.test(specifier)) {
      try { return next(`${specifier}.ts`, context); } catch { /* fall through */ }
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    const loaded = next(url, context);
    if (url !== accountUrl) return loaded;
    return { ...loaded, source: String(loaded.source).replaceAll('import.meta.env', '({ MODE: "test" })') };
  },
});

const { GhostReplay, sampleGhost } = await import('../src/ghost.ts');

test('a saved lap immediately updates the active map ghost from the POST response', async (t) => {
  globalThis.location = { hostname: 'localhost' };
  t.after(() => { delete globalThis.location; });
  const { account, clientLayouts } = await import('../src/account.ts');
  account.user = { username: 'driver' };
  const ghost = { username: 'driver', ms: 12000, variant: 1, trace: [[0, 0, 0], [0, 1, 200]] };
  const fetch = t.mock.method(globalThis, 'fetch', async (path, options) => {
    assert.equal(path, '/api/times');
    assert.equal(options.method, 'POST');
    return Response.json({ layout: clientLayouts.coast, times: [{ rank: 1, username: 'driver', ms: 12000 }], features: { ghost: true }, ghost });
  });
  assert.equal((await account.submitLap(12000, [], 'coast')).rank, 1);
  assert.deepEqual(account.ghost, ghost);
  assert.equal(account.features.ghost, true);
  assert.equal(fetch.mock.callCount(), 1);
});

test('an admin mutation response only updates the board and ghost for its circuit', async (t) => {
  globalThis.location = { hostname: 'localhost' };
  t.after(() => { delete globalThis.location; });
  const { account, clientLayouts } = await import('../src/account.ts');
  const original = { ...account };
  t.after(() => {
    const { loading, ...state } = original;
    Object.assign(account, state);
  });
  const alpineTimes = [{ rank: 1, username: 'alpine_driver', ms: 12000 }];
  const alpineGhost = { username: 'alpine_driver', ms: 12000, trace: [[0, 0, 0], [0, 1, 200]] };
  let finishDelete;
  const deleted = new Promise((resolve) => { finishDelete = resolve; });
  t.mock.method(globalThis, 'fetch', async (path, options) => {
    switch (path) {
      case '/api/admin/delete-time':
        assert.deepEqual(JSON.parse(options.body), { map: 'coast', username: 'driver' });
        return deleted;
      case '/api/me':
        return Response.json({ user: { username: 'admin', role: 'admin' } });
      case '/api/times?map=alpine':
        return Response.json({ layout: clientLayouts.alpine, times: alpineTimes, ghost: alpineGhost });
      case '/api/admin/clear-map':
        assert.deepEqual(JSON.parse(options.body), { map: 'alpine' });
        return Response.json({ layout: clientLayouts.alpine, times: [], removed: 1 });
      default:
        assert.fail(`unexpected request: ${path}`);
    }
  });
  account.map = 'coast';
  const pending = account.adminDeleteTime('coast', 'driver');
  await account.refresh('alpine');
  finishDelete(Response.json({
    layout: clientLayouts.coast, times: [{ rank: 1, username: 'coast_driver', ms: 13000 }], removed: 1,
  }));
  assert.deepEqual(await pending, { ok: true, removed: 1 });
  assert.equal(account.map, 'alpine');
  assert.deepEqual(account.times, alpineTimes);
  assert.deepEqual(account.ghost, alpineGhost);

  assert.deepEqual(await account.adminClearMap('alpine'), { ok: true, removed: 1 });
  assert.deepEqual(account.times, []);
  assert.equal(account.ghost, null);
});

test('a different record car replaces and disposes the ghost body and power rig', (t) => {
  globalThis.document = { createElement: () => ({
    getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
  }) };
  t.after(() => { delete globalThis.document; });
  const scene = new Scene();
  const replay = new GhostReplay(scene);
  const trace = [[0, 0, 0, 0, 'power'], [0, 1, 200, 0]];
  const record = { username: 'driver', ms: 12000, variant: 0, trace };
  replay.update(record, 100, 0);
  const pearl = replay.model;
  const light = (model) => model.children.find((object) => object instanceof PointLight);
  assert.equal(light(pearl).color.getHex(), 0x9ff5e8);
  const body = pearl.getObjectByName('body');
  const material = body.material[0];
  const glow = pearl.children.find((object) => object.material?.map).material.map;
  const wake = pearl.getObjectByName('powerWake');
  const disposals = [body.geometry, material, glow, wake].map((object) => t.mock.method(object, 'dispose'));

  replay.update({ ...record, ms: 11000, variant: null, car: 'GROUP B' }, 100, 0);
  const rally = replay.model;
  assert.notEqual(rally, pearl);
  assert.deepEqual(scene.children, [rally]);
  assert.equal(pearl.parent, null);
  assert.ok(disposals.every((dispose) => dispose.mock.callCount() === 1));
  assert.equal(light(rally).color.getHex(), 0xffe14a);
  assert.ok(light(rally).intensity > 0);
  replay.update({ ...record, ms: 10000, variant: 1 }, 100, 0);
  assert.equal(replay.model, rally);
});

test('legacy Tunnel playback snaps at a blink without a dedicated departure sample', () => {
  const trace = Array.from({ length: 500 }, (_, i) => ({
    x: i < 153 ? 2 : 22 + (i - 153), z: 3, h: 0, t: i * 200,
  }));
  trace[153].e = 'blink';
  const blinkTime = trace[153].t;
  const compact = Store.prototype._shortTrace(trace);
  const blink = compact.findIndex((point) => point[4] === 'blink');
  assert.ok(compact[blink - 1][2] < blinkTime);
  assert.ok(compact[blink + 1][2] > trace[154].t);
  for (const line of [trace, compact]) {
    assert.deepEqual(sampleGhost(line, blinkTime - 1), { x: 2, z: 3, heading: 0 });
    assert.deepEqual(sampleGhost(line, blinkTime), { x: 22, z: 3, heading: 0 });
    assert.ok(sampleGhost(line, blinkTime + 100).x > 22);
  }
});

test('a compacted Tunnel trace interpolates up to the departure and snaps to the landing', () => {
  const trace = Array.from({ length: 500 }, (_, i) => ({ x: i, z: 3, h: 0, t: i * 200 }));
  const blinkTime = 30500;
  trace[152] = { ...trace[152], x: 155, t: blinkTime };
  trace[153] = { ...trace[153], x: 175, t: blinkTime, e: 'blink' };
  const compact = Store.prototype._shortTrace(trace);
  const blink = compact.findIndex((point) => point[4] === 'blink');
  assert.ok(compact.length < trace.length);
  assert.deepEqual(compact[blink - 1], [155, 3, blinkTime, 0]);
  assert.deepEqual(sampleGhost(compact, blinkTime - 250), { x: 152.5, z: 3, heading: 0 });
  assert.deepEqual(sampleGhost(compact, blinkTime - 1), { x: 154.99, z: 3, heading: 0 });
  assert.deepEqual(sampleGhost(compact, blinkTime), { x: 175, z: 3, heading: 0 });
});
