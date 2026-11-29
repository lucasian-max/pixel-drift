// server/drift.mjs — the drift combo, replayed from the lap trace.
// Twin of src/drift.ts: same rule, same constants. The server cannot trust a
// client-claimed bonus, but the trace's 5 Hz slip samples (`s` on every
// point) let it replay the combo the HUD ran, so the slide buys time off
// the lap clock by numbers the client and the board agree on.
// drift.test.mjs pins these constants to src/drift.ts so the twins cannot
// quietly split.

export const DRIFT_SLIP_MIN = 2.4;       // src/car.ts: this much slip is a drift
export const DRIFT_SPEED_MIN = 5;        // src/car.ts: and only above this speed
export const DRIFT_GAIN = 12;            // src/car.ts: slip * dt * 12
export const DRIFT_DECAY = 26;           // src/car.ts: the combo bleeds off fast
export const DRIFT_MS_PER_POINT = 5;     // one combo point buys 5 ms of clock
export const DRIFT_BONUS_CAP_MS = 2000;  // the slide can never buy more than this

/** The powers' drift-score multipliers, by car variant, the one number the
 * trace cannot carry: a 'power' mark says a power fired, and only this table
 * says which fires earn combo faster. Pinned to src/powers.ts by the test. */
export const DRIFT_POWER = [
  { mult: 3.5, durationMs: 5000 },  // PEARL DRIFT
  null,                            // THUNDERCLAP: no drift multiplier
  null,                            // TUNNEL: no drift multiplier
];

/** The combo's value at the finish line, replayed from the lap trace. */
export function traceDriftCombo(trace, power) {
  let score = 0;
  let poweredUntil = -Infinity;
  const multiplier = power ? power.mult : 1;
  let prev = null;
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
    if (p.e === 'power' && multiplier > 1) poweredUntil = p.t + power.durationMs;
    prev = p;
  }
  return score;
}

/** Combo at the line → milliseconds off the lap clock, capped. */
export function driftBonusMs(score) {
  if (!Number.isFinite(score) || score <= 0) return 0;
  return Math.min(DRIFT_BONUS_CAP_MS, Math.round(score * DRIFT_MS_PER_POINT));
}

/** The drift discount for a finished lap: replayed from its trace, never
 * claimed by the client. `rawMs` only floors the bonus so a discount can never
 * undercut the store's trusted-time floor. */
export function driftDiscount(rawMs, trace, variant) {
  const bonus = driftBonusMs(traceDriftCombo(trace, DRIFT_POWER[variant] ?? null));
  return Math.min(bonus, Math.max(0, rawMs - 1000));
}
