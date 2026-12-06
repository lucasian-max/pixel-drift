import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { Store } from './store.mjs';
import { trackLayoutIds } from './anticheat.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..');
const CLEAN_LAP = JSON.parse(fs.readFileSync(path.join(here, 'fixtures/rejections/clean-lap.json'), 'utf8'));

test('laps are stored without the 5,000 cap in append-only laps.jsonl and survive reload', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pixel-drift-store-'));
  const dbPath = path.join(dir, 'db.json');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  const store = new Store(dbPath);
  const user = store.signup('lucasian', 'password123');
  const count = 5120;
  for (let i = 0; i < count; i++) {
    store.submitTime(user, 20000 + (i % 500), 'coast', null, null, 'PEARL GT', 0);
  }
  store.flush();
  store.close();

  assert.equal(store.db.laps.length, count);
  const lapsFile = path.join(dir, 'laps.jsonl');
  assert.ok(fs.existsSync(lapsFile), 'laps.jsonl should be created');
  const lines = fs.readFileSync(lapsFile, 'utf8').trim().split('\n');
  assert.equal(lines.length, count);

  const dbSnapshot = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  assert.equal(dbSnapshot.laps, undefined, 'db.json should not duplicate laps once migrated');

  const reloaded = new Store(dbPath);
  t.after(() => reloaded.close());
  assert.equal(reloaded.db.laps.length, count);
  assert.equal(reloaded.queryLaps({ limit: 10 }).total, count);
  assert.equal(reloaded.queryLaps({ limit: 10 }).laps.length, 10);
});

test('legacy db.json laps migrate cleanly to laps.jsonl and corrupt JSONL lines are skipped', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pixel-drift-migrate-'));
  const dbPath = path.join(dir, 'db.json');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  const legacyLap = {
    userId: 'u1', username: 'alice', ms: 18500, at: '2026-12-01T10:00:00.000Z',
    map: 'coast', layout: trackLayoutIds().coast, rawMs: 18500, bonusMs: 0,
    summary: null, car: 'GROUP B', variant: 1,
  };
  fs.writeFileSync(dbPath, JSON.stringify({
    users: [], sessions: {}, times: [legacyLap], laps: [legacyLap],
  }));

  const store = new Store(dbPath);
  store.submitTime({ id: 'u2', username: 'bob' }, 19200, 'coast', null, null, 'PEARL GT', 0);
  store.flush();
  store.close();

  // Append a truncated/corrupt trailing line to verify crash resistance.
  fs.appendFileSync(path.join(dir, 'laps.jsonl'), '{"broken": true\n');

  const reloaded = new Store(dbPath);
  t.after(() => reloaded.close());
  assert.equal(reloaded.db.laps.length, 2);
  assert.deepEqual(reloaded.db.laps.map((l) => l.username), ['alice', 'bob']);
});

test('rejections persist in rejections.jsonl and support filtering, summaries, and user/stats enrichment', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pixel-drift-rej-'));
  const dbPath = path.join(dir, 'db.json');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  const store = new Store(dbPath);
  const u1 = store.signup('alice', 'password123');
  store.login('alice', 'password123');
  store.createSession(u1.id);
  const u2 = store.signup('bob', 'password123');

  store.submitTime(u1, 18000, 'coast', null, { avgSpeed: 28, pathLength: 360 }, 'PEARL GT', 0);
  store.submitTime(u1, 19000, 'coast', null, { avgSpeed: 26, pathLength: 360 }, 'PEARL GT', 0);
  store.submitTime(u2, 22000, 'coast', null, { avgSpeed: 22, pathLength: 360 }, 'GROUP B', 1);

  store.recordRejection({
    kind: 'anticheat', enforced: true, user: u2, map: 'coast',
    layout: trackLayoutIds().coast, ms: 9000, car: 'GROUP B', variant: 1,
    reason: 'teleport detected', samples: 20, at: '2026-12-05T12:00:00.000Z',
  });
  store.recordRejection({
    kind: 'botguard', enforced: false, user: u1, map: 'coast',
    layout: trackLayoutIds().coast, ms: 18000, car: 'PEARL GT', variant: 0,
    reason: 'input proof missing', samples: 90, at: '2026-12-05T12:05:00.000Z',
  });
  store.recordRejection({
    kind: 'turnstile', enforced: true, username: 'spambot',
    reason: 'no token', at: '2026-12-05T12:10:00.000Z',
  });
  store.flush();
  store.close();

  const reloaded = new Store(dbPath);
  t.after(() => reloaded.close());

  const allRej = reloaded.queryRejections();
  assert.equal(allRej.total, 3);
  assert.equal(allRej.summary.enforced, 2);
  assert.equal(allRej.summary.shadow, 1);
  assert.equal(allRej.summary.byKind.anticheat, 1);
  assert.equal(allRej.summary.byKind.botguard, 1);
  assert.equal(allRej.summary.byKind.turnstile, 1);

  const shadowOnly = reloaded.queryRejections({ kind: 'botguard', enforced: false });
  assert.equal(shadowOnly.total, 1);
  assert.equal(shadowOnly.rejections[0].username, 'alice');

  const users = reloaded.listUsers();
  assert.equal(users.total, 2);
  assert.equal(users.activeSessions, 1);
  const alice = users.users.find((u) => u.username === 'alice');
  assert.equal(alice.loginCount, 2);
  assert.ok(alice.lastLoginAt);
  assert.equal(alice.laps, 2);
  assert.equal(alice.rejections, 1);
  assert.equal(alice.activeSession, true);
  assert.equal(alice.salt, undefined);
  assert.equal(alice.hash, undefined);

  const stats = reloaded.stats({ coast: 'Saltmarsh Coast' });
  assert.equal(stats.totalLaps, 3);
  assert.equal(stats.totalUsers, 2);
  assert.equal(stats.activeSessions, 1);
  assert.equal(stats.rejections.total, 3);
  assert.equal(stats.maps[0].medianMs, 19000);
  assert.equal(stats.maps[0].p90Ms, 22000);
  assert.equal(stats.maps[0].rejections, 2);
  assert.ok(stats.timeseries.length >= 1);
});

test('HTTP admin endpoints expose uncapped laps, rejections, users, and enriched stats across restarts', { timeout: 15000 }, async (t) => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pixel-drift-api-'));
  t.after(() => fs.rmSync(dataDir, { recursive: true, force: true }));

  async function startApi() {
    const probe = net.createServer();
    probe.listen(0, '127.0.0.1');
    await once(probe, 'listening');
    const port = probe.address().port;
    await new Promise((resolve) => probe.close(resolve));

    const proc = spawn(process.execPath, ['server/api.mjs'], {
      cwd: repoRoot,
      env: {
        ...process.env,
        SPRITE_API_PORT: String(port),
        SPRITE_DATA_DIR: dataDir,
        SPRITE_ADMINS: 'lucasian',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let logs = '';
    proc.stdout.on('data', (b) => { logs += b; });
    proc.stderr.on('data', (b) => { logs += b; });
    for (let i = 0; i < 100 && !logs.includes('listening'); i++) {
      await new Promise((r) => setTimeout(r, 20));
      if (proc.exitCode !== null) assert.fail(logs);
    }
    assert.match(logs, /listening/);
    return {
      base: `http://127.0.0.1:${port}`,
      async stop() {
        if (proc.exitCode !== null) return;
        const exited = once(proc, 'exit');
        proc.kill('SIGTERM');
        await exited;
      },
    };
  }

  let api = await startApi();
  t.after(async () => { await api.stop(); });

  const req = async (method, urlPath, body, token) => {
    const res = await fetch(api.base + urlPath, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    return { status: res.status, body: await res.json() };
  };

  const admin = await req('POST', '/api/signup', { username: 'lucasian', password: 'admin-password' });
  assert.equal(admin.status, 200);
  const player = await req('POST', '/api/signup', { username: 'racer1', password: 'player-password' });
  assert.equal(player.status, 200);

  // Non-admin is forbidden on all new admin endpoints.
  for (const p of ['/api/admin/laps', '/api/admin/rejections', '/api/admin/users']) {
    const denied = await req('GET', p, undefined, player.body.token);
    assert.equal(denied.status, 403, `${p} should forbid non-admin`);
  }

  const cleanMap = CLEAN_LAP.mapId;
  const cleanLayout = trackLayoutIds()[cleanMap];
  const clean = { ms: CLEAN_LAP.ms, trace: CLEAN_LAP.trace };

  // 1) Layout mismatch rejection
  const wrongLayout = await req('POST', '/api/times', {
    map: cleanMap, layout: 'outdated-layout', ms: clean.ms, trace: clean.trace, car: 'PEARL GT', variant: 0,
  }, player.body.token);
  assert.equal(wrongLayout.status, 422);
  assert.equal(wrongLayout.body.error, 'layout_mismatch');

  // 2) Anticheat rejection (bad trace)
  const badTrace = await req('POST', '/api/times', {
    map: cleanMap, layout: cleanLayout, ms: 5000,
    trace: [{ x: 0, z: 0, t: 0 }, { x: 1, z: 1, t: 5000 }],
    car: 'GROUP B', variant: 1,
  }, player.body.token);
  assert.equal(badTrace.status, 422);
  assert.equal(badTrace.body.error, 'invalid_trace');

  // 3) Valid trace without proof while botguard is OFF -> accepted AND recorded as shadow botguard
  const acceptedShadow = await req('POST', '/api/times', {
    map: cleanMap, layout: cleanLayout, ms: clean.ms, trace: clean.trace, car: 'PEARL GT', variant: 0,
  }, player.body.token);
  assert.equal(acceptedShadow.status, 200);

  // 4) Enable botguard -> same submission without proof is now enforced-rejected
  const flip = await req('POST', '/api/admin/feature', { feature: 'botguard', enabled: true }, admin.body.token);
  assert.equal(flip.status, 200);
  assert.equal(flip.body.features.botguard, true);

  const botBlocked = await req('POST', '/api/times', {
    map: cleanMap, layout: cleanLayout, ms: clean.ms + 50, trace: clean.trace, car: 'PEARL GT', variant: 0,
  }, player.body.token);
  assert.equal(botBlocked.status, 422);
  assert.equal(botBlocked.body.error, 'suspected_bot');

  // Restart the API and confirm everything survived on disk.
  await api.stop();
  api = await startApi();

  const lapsRes = await req('GET', `/api/admin/laps?map=${cleanMap}&username=racer1`, undefined, admin.body.token);
  assert.equal(lapsRes.status, 200);
  assert.equal(lapsRes.body.total, 1);
  assert.equal(lapsRes.body.laps[0].car, 'PEARL GT');

  const rejRes = await req('GET', '/api/admin/rejections', undefined, admin.body.token);
  assert.equal(rejRes.status, 200);
  assert.equal(rejRes.body.total, 4);
  assert.equal(rejRes.body.summary.enforced, 3);
  assert.equal(rejRes.body.summary.shadow, 1);
  assert.equal(rejRes.body.summary.byKind.layout_mismatch, 1);
  assert.equal(rejRes.body.summary.byKind.anticheat, 1);
  assert.equal(rejRes.body.summary.byKind.botguard, 2);

  const usersRes = await req('GET', '/api/admin/users', undefined, admin.body.token);
  assert.equal(usersRes.status, 200);
  assert.equal(usersRes.body.total, 2);
  const racer = usersRes.body.users.find((u) => u.username === 'racer1');
  assert.equal(racer.laps, 1);
  assert.equal(racer.rejections, 4);

  const statsRes = await req('GET', '/api/admin/stats', undefined, admin.body.token);
  assert.equal(statsRes.status, 200);
  assert.equal(statsRes.body.totalLaps, 1);
  assert.equal(statsRes.body.totalUsers, 2);
  assert.equal(statsRes.body.rejections.total, 4);
  assert.equal(statsRes.body.liveRooms.count, 0);
  assert.ok(Array.isArray(statsRes.body.timeseries) && statsRes.body.timeseries.length >= 1);
});

test('review hardening: bounded rejections, userId attribution, torn tails, write rollback, moderation order, and tz filters', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pixel-drift-harden-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const dataPath = path.join(dir, 'db.json');

  const store = new Store(dataPath, { coast: 'c1' });
  const user = store.signup('lucasian', 'password123');
  store.submitTime(user, 22_000, 'coast');
  store.close();

  // 1) Torn JSONL tail without trailing newline must not corrupt the next appended lap.
  fs.appendFileSync(path.join(dir, 'laps.jsonl'), '{"broken_tail":123');
  const afterCrash = new Store(dataPath, { coast: 'c1' });
  afterCrash.submitTime(user, 21_500, 'coast');
  afterCrash.close();
  const afterRecover = new Store(dataPath, { coast: 'c1' });
  assert.equal(afterRecover.db.laps.length, 2);

  // 2) Oversized submittedLayout is bounded; unauthenticated turnstile block is not credited to existing user.
  const oversized = 'x'.repeat(20_000);
  const rec = afterRecover.recordRejection({
    kind: 'layout_mismatch', user, map: 'coast', layout: 'c1', submittedLayout: oversized, reason: 'r'.repeat(500),
  });
  assert.equal(rec.submittedLayout.length, 64);
  assert.equal(rec.reason.length, 256);

  afterRecover.recordRejection({
    kind: 'turnstile', user: null, username: 'lucasian', reason: 'missing-input-response',
    at: '2026-12-06T00:30:00.000Z',
  });
  const uRow = afterRecover.listUsers().users.find((u) => u.username === 'lucasian');
  assert.equal(uRow.rejections, 1, 'unauthenticated turnstile rejection must not spoof account count');
  const pRow = afterRecover.stats().players.find((p) => p.username === 'lucasian');
  assert.equal(pRow.rejections, 1);

  // 3) Timezone offset filtering in queryLaps and queryRejections.
  afterRecover.db.laps[0].at = '2026-12-05T23:30:00.000Z';
  afterRecover.db.laps[1].at = '2026-12-06T00:30:00.000Z';
  const tzLaps = afterRecover.queryLaps({ from: '2026-12-06T02:00:00+02:00' }); // = 2026-12-06T00:00:00Z
  assert.equal(tzLaps.total, 1);
  assert.equal(tzLaps.laps[0].ms, 21_500);
  const tzRej = afterRecover.queryRejections({
    kind: 'turnstile',
    from: '2026-12-06T02:00:00+02:00',
    to: '2026-12-06T03:00:00+02:00',
  });
  assert.equal(tzRej.total, 1);

  // 4) Failed journal write rolls back in-memory lap so identicalLapCount stays 0.
  const origPersist = afterRecover._persistNewLap.bind(afterRecover);
  afterRecover._persistNewLap = () => { throw new Error('ENOSPC'); };
  assert.throws(() => afterRecover.submitTime(user, 19_999, 'coast'), /ENOSPC/);
  assert.equal(afterRecover.identicalLapCount(user.id, 'coast', 19_999), 0);
  afterRecover._persistNewLap = origPersist;

  // 5) Moderation flushes db.json before rewriting laps.jsonl so a crash does not keep deleted times ranked.
  afterRecover.deleteTime('coast', 'lucasian');
  const origRewrite = afterRecover._rewriteLaps.bind(afterRecover);
  afterRecover._rewriteLaps = () => { throw new Error('disk_fail'); };
  assert.throws(() => afterRecover.flush(), /disk_fail/);
  afterRecover._rewriteLaps = origRewrite;
  const reloaded = new Store(dataPath, { coast: 'c1' });
  assert.equal(reloaded.topTimes('coast').length, 0);
  reloaded.close();
  afterRecover.close();
});
