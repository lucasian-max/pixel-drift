import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { on, once } from 'node:events';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import { WebSocket } from 'ws';
import { trackLayoutIds } from './anticheat.mjs';
import { legacyLayoutId } from '../src/layout-id.mjs';

test('HTTP and WS integrate room tickets, bearer accounts, origins and the live roster', { timeout: 15000 }, async (t) => {
  const portProbe = net.createServer();
  portProbe.listen(0, '127.0.0.1'); await once(portProbe, 'listening');
  const port = portProbe.address().port;
  await new Promise((resolve) => portProbe.close(resolve));
  const data = mkdtempSync(fileURLToPath(new URL('./.room-test-', import.meta.url)));
  const api = spawn(process.execPath, ['server/api.mjs'], {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    env: { ...process.env, SPRITE_API_PORT: String(port), SPRITE_DATA_DIR: data,
      CORS_ORIGINS: 'https://html.itch.zone', GAMEPIX_ORIGINS: 'https://arcade.example', SPRITE_ADMINS: '' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let logs = '';
  api.stdout.on('data', (b) => { logs += b; });
  api.stderr.on('data', (b) => { logs += b; });
  const sockets = [];
  t.after(async () => {
    for (const ws of sockets) ws.terminate();
    const exited = once(api, 'exit');
    api.kill('SIGTERM'); await exited;
    rmSync(data, { recursive: true, force: true });
  });
  for (let i = 0; i < 100 && !logs.includes('listening'); i++) {
    await new Promise((r) => setTimeout(r, 20));
    if (api.exitCode !== null) assert.fail(logs);
  }
  assert.match(logs, /listening/);
  portProbe.listen(0, '127.0.0.1'); await once(portProbe, 'listening');
  const webPort = portProbe.address().port;
  await new Promise((resolve) => portProbe.close(resolve));
  const web = spawn(process.execPath, ['deploy/serve.mjs'], {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    env: { ...process.env, PORT: String(webPort), API: 'http://127.0.0.1:' + port },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let webLogs = '';
  web.stdout.on('data', (b) => { webLogs += b; });
  t.after(async () => {
    const exited = once(web, 'exit'); web.kill('SIGTERM'); await exited;
  });
  for (let i = 0; i < 100 && !webLogs.includes('static on'); i++) {
    await new Promise((r) => setTimeout(r, 20));
    if (web.exitCode !== null) assert.fail(webLogs);
  }
  assert.match(webLogs, /static on/);
  // Exercise the shipped HTTP + upgrade proxy, not just the API's own port.
  const base = 'http://127.0.0.1:' + webPort;
  const post = async (path, body, token) => {
    const res = await fetch(base + path, { method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: JSON.stringify(body) });
    return { status: res.status, body: await res.json() };
  };
  const connect = (path, origin = 'https://html.itch.zone') => {
    const ws = new WebSocket(base.replace('http:', 'ws:') + path, { origin });
    sockets.push(ws);
    return ws;
  };
  const auth = await post('/api/signup', { username: 'room_ace', password: 'sandbox-password' });
  assert.equal(auth.status, 200);
  const layouts = trackLayoutIds();
  const me = await fetch(base + '/api/me', { headers: { Authorization: 'Bearer ' + auth.body.token } });
  assert.deepEqual((await me.json()).layouts, layouts);
  assert.equal((await (await fetch(base + '/api/times?map=alpine')).json()).layout, layouts.alpine);
  assert.deepEqual((await (await fetch(base + '/api/times?map=all')).json()).layouts, layouts);
  const staleLap = await post('/api/times', { map: 'alpine', layout: legacyLayoutId('alpine') }, auth.body.token);
  assert.equal(staleLap.status, 422);
  assert.equal(staleLap.body.error, 'layout_mismatch');
  const formerMesa = await post('/api/times', {
    map: 'mesa', trace: [{ x: -15.4, z: -31.6, t: 0 }, { x: -20.51, z: -32.06, t: 20000 }],
  }, auth.body.token);
  assert.equal(formerMesa.status, 422);
  assert.equal(formerMesa.body.error, 'layout_mismatch');
  const preflight = await fetch(base + '/api/rooms', { method: 'OPTIONS',
    headers: { Origin: 'https://html.itch.zone', 'Access-Control-Request-Headers': 'authorization,content-type' } });
  assert.match(preflight.headers.get('Access-Control-Allow-Headers'), /Authorization/);
  const created = await post('/api/rooms', { room: 'TEST', map: 'coast' }, auth.body.token);
  assert.equal(created.status, 200);
  const ws = connect('/api/ws?room=TEST&ticket=' + created.body.ticket);
  const [raw] = await once(ws, 'message'); const welcome = JSON.parse(raw);
  assert.equal(welcome.name, 'room_ace'); assert.equal(welcome.slot, 0);
  assert.equal(welcome.cap, 2);
  const [stateRaw] = await once(ws, 'message');
  assert.equal(JSON.parse(stateRaw).t, 'states');
  const roster = await (await fetch(base + '/api/rooms?room=TEST')).json();
  assert.equal(roster.racers[0].name, 'room_ace');
  assert.equal(roster.racers[0].slot, 0);

  // The circuit is a room parameter, not a constant: any circuit the game ships
  // opens a room, the roster reports it, and a name off the list is refused.
  const alpine = await post('/api/rooms', { room: 'ALPN', map: 'alpine' }, auth.body.token);
  assert.equal(alpine.status, 200);
  assert.equal(alpine.body.map, 'alpine');
  assert.equal((await (await fetch(base + '/api/rooms?room=ALPN')).json()).map, 'alpine');
  const alpineWs = connect('/api/ws?room=ALPN&ticket=' + alpine.body.ticket);
  assert.equal(JSON.parse((await once(alpineWs, 'message'))[0]).map, 'alpine');
  // a racer can move the room's circuit from the socket, and the room is what
  // HTTP reads back: the map is the room's, not the socket's own idea of it
  alpineWs.send(JSON.stringify({ t: 'map', map: 'sakura' }));
  let switched = 'alpine';
  for (let i = 0; i < 50 && switched !== 'sakura'; i++) {
    await new Promise((r) => setTimeout(r, 20));
    switched = (await (await fetch(base + '/api/rooms?room=ALPN')).json()).map;
  }
  assert.equal(switched, 'sakura');
  // a shared link carries its circuit through the cookie join that opens the room
  const linked = connect('/api/ws?room=LMAP&map=mesa', 'http://localhost');
  assert.equal(JSON.parse((await once(linked, 'message'))[0]).map, 'mesa');
  const offList = connect('/api/ws?room=LMAP&map=nowhere', 'http://localhost');
  assert.match((await once(offList, 'error'))[0].message, /socket hang up/);
  assert.equal((await post('/api/rooms', { room: 'BAD2', map: 'nowhere' })).status, 400);

  const replay = connect('/api/ws?room=TEST&ticket=' + created.body.ticket);
  const [replayError] = await once(replay, 'error');
  assert.match(replayError.message, /socket hang up/);
  const evil = connect('/api/ws?room=TEST', 'https://untrusted.example');
  assert.match((await once(evil, 'error'))[0].message, /socket hang up/);
  const cookie = connect('/api/ws?room=CKKK', 'http://localhost');
  // Separate unauthenticated room connections still receive a guest identity.
  assert.match(JSON.parse((await once(cookie, 'message'))[0]).name, /^GUEST/);
  // two seats: the second racer is the last one in, and the third is a full room
  const peer = connect('/api/ws?room=TEST', 'https://drift.iammridul.me');
  assert.equal(JSON.parse((await once(peer, 'message'))[0]).slot, 1);
  const full = connect('/api/ws?room=TEST');
  const [code] = await once(full, 'close'); assert.equal(code, 4005);
  assert.deepEqual((await (await fetch(base + '/api/times')).json()).times, []);
  assert.equal((await post('/api/rooms', { room: 'NO01' })).status, 400);
  assert.equal((await fetch(base + '/api/rooms?room=NO01')).status, 400);
  assert.equal((await fetch(base + '/api/rooms?room=ZZZZ')).status, 404);

  await t.test('a saved course record returns the same ghost as a board read', async () => {
    const { mapId: map, ms, trace } = JSON.parse(
      readFileSync(new URL('./fixtures/rejections/clean-lap.json', import.meta.url), 'utf8'),
    );
    const saved = await post('/api/times', { map, layout: trackLayoutIds()[map], ms, trace, car: 'GROUP B', variant: 1 }, auth.body.token);
    assert.equal(saved.status, 200);
    assert.equal(saved.body.times[0].rank, 1);
    assert.equal(saved.body.ghost.variant, 1);
    assert.ok(saved.body.ghost.trace.length > 1);
    const board = await (await fetch(base + '/api/times?map=' + map)).json();
    assert.deepEqual(saved.body.ghost, board.ghost);
  });

  await t.test('lap uploads have their own bounded JSON body limit', async () => {
    const { mapId: map, ms, trace } = JSON.parse(
      readFileSync(new URL('./fixtures/rejections/clean-lap.json', import.meta.url), 'utf8'),
    );
    const lap = { map, layout: trackLayoutIds()[map], ms, trace };
    const token = auth.body.token;
    const padding = ' '.repeat(32768);
    assert.equal((await post('/api/times', { ...lap, padding }, token)).status, 200);
    const oversized = ' '.repeat(1024 * 1024);
    const rejected = await post('/api/times', { ...lap, padding: oversized }, token);
    assert.equal(rejected.status, 413);
    assert.equal(rejected.body.error, 'payload_too_large');
    assert.equal((await post('/api/rooms', { room: 'ALPN', padding })).status, 413);
  });

  const arcade = 'https://arcade.example';
  const arcadePreflight = await fetch(base + '/api/rooms', { method: 'OPTIONS', headers: { Origin: arcade } });
  assert.equal(arcadePreflight.headers.get('Access-Control-Allow-Origin'), arcade);
  const invite = (room) => post('/api/rooms', { room, invite: true });
  assert.deepEqual(await invite('ZZZZ'), { status: 404, body: { error: 'room_gone' } });
  assert.equal((await fetch(base + '/api/rooms?room=ZZZZ')).status, 404, 'an invite cannot create a room');
  assert.deepEqual(await invite('TEST'), { status: 409, body: { error: 'room_full' } });

  const openInvite = await invite('ALPN');
  assert.equal(openInvite.status, 200);
  assert.equal(openInvite.body.map, 'sakura');
  const guest = connect('/api/ws?room=ALPN&ticket=' + openInvite.body.ticket, arcade);
  assert.match(JSON.parse((await once(guest, 'message'))[0]).name, /^GUEST/);

  const staleInvite = await invite('CKKK');
  assert.equal(staleInvite.status, 200);
  const roomMessages = on(cookie, 'message');
  cookie.send(JSON.stringify({ t: 'start' }));
  for await (const [frame] of roomMessages) {
    if (JSON.parse(frame).t === 'start') break;
  }
  assert.deepEqual(await invite('CKKK'), { status: 409, body: { error: 'race_in_progress' } });
  const stale = connect('/api/ws?room=CKKK&ticket=' + staleInvite.body.ticket, arcade);
  assert.equal((await once(stale, 'close'))[0], 4007, 'joinability is checked again at the upgrade');
});
