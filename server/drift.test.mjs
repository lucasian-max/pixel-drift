// server/drift.test.mjs — the drift combo the lap bonus discounts: the rule
// replayed from the trace, the cap, the WORMHOLE frame that can never count
// as a drift, the power multiplier window, and the pins that keep
// server/drift.mjs and src/drift.ts the same rule. The store side: the board
// ranks the discounted time while the journal keeps the raw clock.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  DRIFT_SLIP_MIN, DRIFT_SPEED_MIN, DRIFT_GAIN, DRIFT_DECAY,
  DRIFT_MS_PER_POINT, DRIFT_BONUS_CAP_MS, DRIFT_POWER,
  traceDriftCombo, driftBonusMs, driftDiscount,
} from './drift.mjs';
import { Store } from './store.mjs';

/** A rolling sample: `d` metres forward per 200 ms step unless it jumps. */
const roll = (t, s, x, e) => ({ x, z: 0, t, s, ...(e ? { e } : {}) });

test('a rolling drift builds combo at slip * dt * 12, then bleeds off', () => {
  const trace = [
    roll(0, 0, 0),
    roll(200, 4, 3),    // 4 * 0.2 * 12 = 9.6
    roll(400, 4, 6),    // 19.2
    roll(600, 0, 9),    // 19.2 - 26 * 0.2 = 14
    roll(800, 0, 12),   // 8.8
  ];
  const combo = traceDriftCombo(trace);
  assert.ok(Math.abs(combo - 8.8) < 1e-9, `expected 8.8, got ${combo}`);
  assert.equal(driftBonusMs(combo), 44);
});

test('no slip, no speed, no combo', () => {
  assert.equal(traceDriftCombo([roll(0, 0, 0), roll(200, 4, 0)]), 0);      // slipped but stood still
  assert.equal(traceDriftCombo([roll(0, 0, 0), roll(200, 2.4, 3)]), 0);    // under the slip gate
  assert.equal(traceDriftCombo([roll(0, 0, 0), roll(200, 8, 0.5)]), 0);   // under the speed gate
  assert.equal(driftBonusMs(0), 0);
});

test('the combo never goes negative while it bleeds', () => {
  const trace = [roll(0, 0, 0), roll(200, 3, 2), roll(400, 0, 4), roll(600, 0, 6), roll(800, 0, 8)];
  assert.equal(traceDriftCombo(trace), 0);   // 7.2 - 5.2 - 5.2 clamps at zero
});

test('a WORMHOLE frame is never a drift sample', () => {
  const trace = [
    roll(0, 0, 0),
    roll(200, 4, 3),          // 9.6
    roll(400, 6, 23, 'blink'),  // the placement jump: speed is forced to 0
    roll(600, 0, 25),
  ];
  assert.equal(traceDriftCombo(trace), Math.max(0, 9.6 - 5.2 - 5.2));
});

test("a PEARL DRIFT mark opens the x3.5 combo window", () => {
  const plain = [roll(0, 0, 0), roll(200, 4, 3), roll(400, 4, 6), roll(600, 4, 9)];
  const marked = [roll(0, 0, 0), roll(200, 4, 3, 'power'), roll(400, 4, 6), roll(600, 4, 9)];
  const p = DRIFT_POWER[0];
  const markedCombo = traceDriftCombo(marked, p);
  assert.ok(Math.abs(markedCombo - (9.6 + 9.6 * p.mult * 2)) < 1e-9, `expected 9.6 + two powered 9.6s, got ${markedCombo}`);
  assert.ok(Math.abs(traceDriftCombo(plain, p) - 28.8) < 1e-9, 'no mark, no window');
  assert.equal(DRIFT_POWER[1], null);                // THUNDERCLAP earns no faster combo
  assert.equal(DRIFT_POWER[2], null);                // TUNNEL neither
});

test('the bonus is capped, and never undercuts the trusted-time floor', () => {
  const trace = [];
  for (let t = 0; t <= 20000; t += 200) trace.push(roll(t, 8, t * 0.075));
  const combo = traceDriftCombo(trace);
  assert.ok(Math.abs(combo - 1920) < 1e-6, `20 s at slip 8 must bank 1920 points, got ${combo}`);
  assert.equal(driftBonusMs(combo), DRIFT_BONUS_CAP_MS);
  assert.equal(driftDiscount(5000, trace, null), 2000);
  assert.equal(driftDiscount(2500, trace, null), 1500);       // keeps 1000 ms on the clock
  assert.equal(driftDiscount(1200, trace, null), 200);
});

test('a trace without slip samples earns nothing (the old client)', () => {
  const trace = [{ x: 0, z: 0, t: 0 }, { x: 3, z: 0, t: 200 }, { x: 6, z: 0, t: 400 }];
  assert.equal(driftDiscount(40000, trace, null), 0);
});

/* ---- the pins: server/drift.mjs and src/drift.ts are one rule ------------- */

test('the server twins the client rule, constant for constant', () => {
  const src = fs.readFileSync(new URL('../src/drift.ts', import.meta.url), 'utf8');
  const pin = (name) => {
    const m = src.match(new RegExp(`export const ${name} = ([\\d.]+)`));
    assert.ok(m, `${name} is gone from src/drift.ts — the twins have split`);
    return Number(m[1]);
  };
  assert.equal(DRIFT_SLIP_MIN, pin('DRIFT_SLIP_MIN'));
  assert.equal(DRIFT_SPEED_MIN, pin('DRIFT_SPEED_MIN'));
  assert.equal(DRIFT_GAIN, pin('DRIFT_GAIN'));
  assert.equal(DRIFT_DECAY, pin('DRIFT_DECAY'));
  assert.equal(DRIFT_MS_PER_POINT, pin('DRIFT_MS_PER_POINT'));
  assert.equal(DRIFT_BONUS_CAP_MS, pin('DRIFT_BONUS_CAP_MS'));
});

test('the power table pins to src/powers.ts', () => {
  const src = fs.readFileSync(new URL('../src/powers.ts', import.meta.url), 'utf8');
  const blocks = src.split(/\n  \{/).slice(1);
  assert.equal(blocks.length, 3, 'expected the three powers');
  for (const [i, b] of blocks.entries()) {
    const mult = b.match(/driftScore:\s*([\d.]+)/);
    const dur = b.match(/duration:\s*(\d+)/);
    const row = DRIFT_POWER[i];
    if (mult) {
      assert.ok(row, `power ${i} earns a faster combo but the server table says null`);
      assert.equal(row.mult, Number(mult[1]));
      assert.equal(row.durationMs, Number(dur[1]) * 1000);
    } else {
      assert.equal(row, null, `power ${i} has no drift multiplier but the server grants one`);
    }
  }
});

/* ---- the store side: the board ranks the discount, the journal the drive --- */

test('the board ranks the discounted time, the journal keeps the raw clock', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sprite-drift-'));
  const store = new Store(path.join(dir, 'db.json'));
  const u = { id: 'u-drift', username: 'drifter' };
  const trace = [roll(0, 0, 0), roll(200, 4, 3), roll(400, 4, 6), roll(600, 0, 9)];
  const bonus = driftBonusMs(traceDriftCombo(trace));
  store.submitTime(u, 40000 - bonus, 'coast', trace, null, 'PEARL GT', 0, { rawMs: 40000, bonusMs: bonus });
  const board = store.topTimes('coast');
  assert.equal(board[0].ms, 40000 - bonus);
  assert.ok(bonus > 0, 'the fixture must actually drift');
  const lap = store.db.laps.find((l) => l.username === 'drifter');
  assert.equal(lap.rawMs, 40000);
  assert.equal(lap.bonusMs, bonus);
  assert.ok(lap.ms < lap.rawMs, 'the journal entry ranks the discounted time');
  // the repeated-lap guard still judges the clock the car drove
  assert.equal(store.identicalLapCount(u.id, 'coast', 40000), 1);
  assert.equal(store.identicalLapCount(u.id, 'coast', 40000 - bonus), 0);
});
