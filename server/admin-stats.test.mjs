import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Store } from './store.mjs';
import { AnalyticsStore } from './analytics.mjs';
import { buildAdminAnalytics } from './admin-stats.mjs';

test('buildAdminAnalytics aggregates KPIs, trends, funnel, circuits, cars, players, and optional rejections', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pd-admin-stats-'));
  const dbPath = path.join(dir, 'db.json');
  const analyticsPath = path.join(dir, 'analytics.json');
  const nowMs = Date.parse('2026-12-06T12:00:00.000Z');

  process.env.SPRITE_ADMINS = 'lucasian';
  const store = new Store(dbPath, { coast: 'v1', mesa: 'v1' });
  const lucasian = store.signup('lucasian', 'password123');
  const racer2 = store.signup('driftking', 'password123');
  store.createSession(lucasian.id);

  // Seed laps across 2 days so lucasian counts as a returning driver
  store.db.laps.push(
    {
      userId: lucasian.id, username: 'lucasian', ms: 34200, map: 'coast', layout: 'v1',
      at: '2026-12-04T10:00:00.000Z', car: 'PEARL GT', summary: { avgSpeed: 28.5, maxOffTrack: 1.2, blinks: 1 },
    },
    {
      userId: lucasian.id, username: 'lucasian', ms: 33100, map: 'coast', layout: 'v1',
      at: '2026-12-06T09:00:00.000Z', car: 'PEARL GT', summary: { avgSpeed: 29.4, maxOffTrack: 0.8, blinks: 0 },
    },
    {
      userId: racer2.id, username: 'driftking', ms: 41500, map: 'mesa', layout: 'v1',
      at: '2026-12-06T11:00:00.000Z', car: 'GROUP B', summary: { avgSpeed: 25.1, maxOffTrack: 9.5, blinks: 2 },
    },
  );
  store.db.times.push(
    { userId: lucasian.id, username: 'lucasian', ms: 33100, map: 'coast', layout: 'v1', at: '2026-12-06T09:00:00.000Z', car: 'PEARL GT' },
    { userId: racer2.id, username: 'driftking', ms: 41500, map: 'mesa', layout: 'v1', at: '2026-12-06T11:00:00.000Z', car: 'GROUP B' },
  );
  store.db.rejectedLaps = [
    { username: 'bot1', map: 'coast', ms: 9000, at: '2026-12-06T10:00:00.000Z', reason: 'teleport detected' },
  ];

  const analytics = new AnalyticsStore(analyticsPath, () => nowMs);
  analytics.record({ type: 'visit', sid: 'v-000001', channel: 'web', device: 'desktop' });
  analytics.record({ type: 'race_start', sid: 'v-000001', channel: 'web', device: 'desktop', map: 'coast' });
  analytics.record({ type: 'visit', sid: 'v-000002', channel: 'gamepix', device: 'mobile' });

  const out = buildAdminAnalytics({
    store,
    analytics,
    mapNames: { coast: 'Coastline', mesa: 'Mirage Mesa' },
    range: '7d',
    layoutScope: 'current',
    now: () => nowMs,
  });

  assert.equal(out.kpis.laps.value, 3);
  assert.equal(out.kpis.activeDrivers.value, 2);
  assert.equal(out.kpis.activeDrivers.returningRatePct, 50);
  assert.equal(out.kpis.visitors.value, 2);
  assert.equal(out.kpis.visitors.liveNow, 2);
  assert.equal(out.kpis.accounts.total, 2);
  assert.equal(out.kpis.accounts.activeSessions, 1);
  assert.deepEqual(out.kpis.accounts.admins, ['lucasian']);
  assert.equal(out.kpis.bestLap.ms, 33100);
  assert.equal(out.kpis.bestLap.username, 'lucasian');

  assert.equal(out.series.length, 7);
  assert.equal(out.funnel.visitors, 2);
  assert.equal(out.funnel.uniqueRacers, 1);
  assert.equal(out.funnel.completedLapDrivers, 2);
  assert.equal(out.funnel.returningDrivers, 1);

  assert.equal(out.circuits.length, 2);
  const coast = out.circuits.find((c) => c.id === 'coast');
  assert.equal(coast.laps, 2);
  assert.equal(coast.bestMs, 33100);
  assert.equal(coast.leaderboard[0].username, 'lucasian');

  assert.equal(out.cars.length, 2);
  assert.equal(out.players.length, 2);
  assert.equal(out.integrity.rejectedAvailable, true);
  assert.equal(out.integrity.rejectedInRange, 1);
  assert.equal(out.integrity.highOffTrackLaps.length, 1);

  // Reload in the same hour must not inflate hourly unique visitors, and
  // a visit from 26h ago (yesterday, outside the 24h window) must not bleed in.
  let clock = nowMs;
  const analytics24 = new AnalyticsStore(path.join(dir, 'analytics24.json'), () => clock);
  clock = nowMs - 26 * 3600_000;
  analytics24.record({ type: 'visit', sid: 'old-vis-001' }, { ip: '1.1.1.9', ua: 'Mozilla/5.0' });
  clock = nowMs;
  analytics24.record({ type: 'visit', sid: 'same-vis-001' }, { ip: '1.1.1.1', ua: 'Mozilla/5.0' });
  analytics24.record({ type: 'visit', sid: 'same-vis-001' }, { ip: '1.1.1.1', ua: 'Mozilla/5.0' });
  analytics24.record({ type: 'visit', sid: 'other-vis-002' }, { ip: '1.1.1.2', ua: 'Mozilla/5.0' });

  const out24h = buildAdminAnalytics({
    store,
    analytics: analytics24,
    mapNames: { coast: 'Saltmarsh Coast', alpine: 'Frostbite Pass' },
    range: '24h',
    layoutScope: 'current',
    now: () => nowMs,
  });
  assert.equal(out24h.series.length, 24);
  assert.equal(out24h.series.reduce((sum, b) => sum + b.visitors, 0), 2);
  assert.equal(out24h.series.reduce((sum, b) => sum + b.pageviews, 0), 3);
  analytics24.close();

  store.close();
  analytics.close();
  delete process.env.SPRITE_ADMINS;
  fs.rmSync(dir, { recursive: true, force: true });
});
