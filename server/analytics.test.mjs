import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { AnalyticsStore, inferChannel } from './analytics.mjs';

test('inferChannel classifies game hosts accurately', () => {
  assert.equal(inferChannel('https://drift.lucasian.tech'), 'web');
  assert.equal(inferChannel('https://html-classic.itch.zone'), 'itch');
  assert.equal(inferChannel('https://play.gamepix.com'), 'gamepix');
  assert.equal(inferChannel('https://lucasian-max.github.io'), 'mirror');
  assert.equal(inferChannel('https://devdrift.lucasian.tech'), 'dev');
  assert.equal(inferChannel('https://example.org'), 'other');
});

test('AnalyticsStore tracks visits, funnel, channels, live presence, and persists', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pd-analytics-'));
  const file = path.join(dir, 'analytics.json');
  let clock = Date.parse('2026-12-05T14:00:00.000Z');
  const store = new AnalyticsStore(file, () => clock);

  assert.equal(store.record({ type: 'invalid' }), false);
  assert.equal(store.record({ type: 'visit', sid: 'visitor-alpha-1', channel: 'web', device: 'desktop' }), true);
  assert.equal(store.record({ type: 'visit', sid: 'visitor-alpha-1', channel: 'web', device: 'desktop' }), true);
  assert.equal(store.record({ type: 'race_start', sid: 'visitor-alpha-1', map: 'coast', channel: 'web', device: 'desktop' }), true);
  assert.equal(store.record({ type: 'visit', sid: 'visitor-beta-2', channel: 'gamepix', device: 'mobile' }), true);
  assert.equal(store.record({ type: 'room_join', sid: 'visitor-beta-2', map: 'mesa', channel: 'gamepix', device: 'mobile' }), true);

  const q = store.query();
  assert.equal(q.pageviews, 3);
  assert.equal(q.uniqueVisitors, 2);
  assert.equal(q.raceStarts, 1);
  assert.equal(q.uniqueRacers, 1);
  assert.equal(q.roomJoins, 1);
  assert.equal(q.liveNow, 2);
  assert.equal(q.channels.web, 2);
  assert.equal(q.channels.gamepix, 1);
  assert.equal(q.devices.desktop, 2);
  assert.equal(q.devices.mobile, 1);
  assert.equal(q.maps.coast, 1);
  assert.equal(q.hourly[14], 3);

  // Advance clock past live TTL (3 min)
  clock += 4 * 60 * 1000;
  assert.equal(store.query().liveNow, 0);

  // Flush and reload from disk
  store.close();
  const reloaded = new AnalyticsStore(file, () => clock);
  const rq = reloaded.query();
  assert.equal(rq.pageviews, 3);
  assert.equal(rq.uniqueVisitors, 2);
  assert.equal(rq.raceStarts, 1);
  assert.equal(rq.roomJoins, 1);
  reloaded.close();
  fs.rmSync(dir, { recursive: true, force: true });
});
