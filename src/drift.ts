/* src/drift.ts — the drift combo, replayed from the lap trace.
   The HUD combo (src/car.ts) is live and per-frame; the lap bonus needs the
   same number the server can derive on its own, so both replay the rule from
   the trace's 5 Hz slip samples (`s` on every point). src/drift.ts and
   server/drift.mjs are twins: same rule, same constants, and the test pins
   the constants to this file so the two cannot quietly split. */

import type { CarPower } from './powers';

export const DRIFT_SLIP_MIN = 2.4;       // src/car.ts: this much slip is a drift
export const DRIFT_SPEED_MIN = 5;        // src/car.ts: and only above this speed
export const DRIFT_GAIN = 12;            // src/car.ts: slip * dt * 12
export const DRIFT_DECAY = 26;          // src/car.ts: the combo bleeds off fast
export const DRIFT_MS_PER_POINT = 5;    // one combo point buys 5 ms of clock
export const DRIFT_BONUS_CAP_MS = 2000; // the slide can never buy more than this

export interface TracePointLike {
  x: number;
  z: number;
  t: number;
  h?: number;
  /** lateral slip at the sample, the HUD combo's raw material */
  s?: number;
  e?: 'blink' | 'power' | string;
}

/** The combo's value at the finish line, replayed from the lap trace. `power`
    is the car's own power: a 'power' mark opens its drift-score multiplier
    window, exactly like the live combo in src/car.ts. */
export function traceDriftCombo(trace: TracePointLike[], power?: CarPower): number {
  let score = 0;
  let poweredUntil = -Infinity;
  const multiplier = power?.driftScore ?? 1;
  let prev: TracePointLike | null = null;
  for (const p of trace) {
    if (!p || !Number.isFinite(p.t)) continue;
    if (prev) {
      const dt = (p.t - prev.t) / 1000;
      if (dt > 0) {
        const slip = typeof p.s === 'number' && Number.isFinite(p.s) ? p.s : 0;
        // a 'blink' point is a WORMHOLE placement frame: the car did not roll
        // (and the clock stood still), so it can never be a drift sample
        const speed = p.e === 'blink' ? 0 : Math.hypot(p.x - prev.x, p.z - prev.z) / dt;
        if (slip > DRIFT_SLIP_MIN && speed > DRIFT_SPEED_MIN) {
          const k = p.t <= poweredUntil ? multiplier : 1;
          score += slip * dt * DRIFT_GAIN * k;
        } else {
          score = Math.max(0, score - DRIFT_DECAY * dt);
        }
      }
    }
    if (p.e === 'power' && multiplier > 1) poweredUntil = p.t + power!.duration * 1000;
    prev = p;
  }
  return score;
}

/** Combo at the line → milliseconds off the lap clock, capped. */
export function driftBonusMs(score: number): number {
  if (!Number.isFinite(score) || score <= 0) return 0;
  return Math.min(DRIFT_BONUS_CAP_MS, Math.round(score * DRIFT_MS_PER_POINT));
}
