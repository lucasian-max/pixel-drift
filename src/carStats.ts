import { CAR_POWERS } from './powers';

/**
 * Per-car handling, and the garage ratings derived from it.
 *
 * car.ts reads these numbers every frame. The garage reads the *ratings*
 * below, which are computed from the same numbers, so the stats screen can
 * never drift away from what the cars actually do. scripts/car-stats.check.mjs
 * guards the ordering in CI.
 */
export interface CarStats {
  /** top speed on tarmac, units/s (30 was the value all three cars shared) */
  top: number;
  /** throttle acceleration, units/s² (21 was shared) */
  accel: number;
  /** road grip multiplier, 1 = the old shared value */
  grip: number;
  /** steering-lock multiplier, 1 = the old shared value */
  steer: number;
  /** power-cooldown multiplier, 1 = exactly what ./powers says */
  power: number;
}

export const CAR_STATS: CarStats[] = [
  // PEARL GT — the tidy one: best grip, quickest lock, and close to Group B on
  // raw tarmac pace so clean lines stay competitive.
  { top: 36.5, accel: 32, grip: 1.16, steer: 1.08, power: 1.05 },
  // GROUP B — the loud one: highest top end and launch, lowest grip. Point it
  // before you squeeze it.
  { top: 37, accel: 32.5, grip: 0.78, steer: 0.88, power: 1.00 },
  // DUNE RUNNER — rally chassis: competitive tarmac pace, off-road surface
  // immunity, and the tunnel placement with an exit surge.
  { top: 34.25, accel: 30, grip: 1.08, steer: 0.97, power: 0.90 },
];

export interface OffRoadStats {
  /** off-road speed & acceleration factor (0.62 = standard grass penalty) */
  surface: number;
  /** off-road rolling drag (2.1 = standard grass bog) */
  drag: number;
}

export const CAR_OFFROAD: OffRoadStats[] = [
  { surface: 0.62, drag: 2.1 },  // PEARL GT
  { surface: 0.62, drag: 2.1 },  // GROUP B
  { surface: 0.92, drag: 0.8 },  // DUNE RUNNER — rips across sand/grass kerbs
];

/**
 * Rated 1..10 against fixed anchors rather than against each other: a 9 means
 * "9/10 of what this game can do", so the ratings stay stable if a fourth car
 * joins. The anchors are the edges of the tuning space, not the current field.
 * POWER is not derived: what a power does is a design number, so the power
 * table carries it (./powers `rating`).
 */
const AXES = [
  { label: 'SPEED', lo: 27, hi: 38.25 },
  { label: 'ACCEL', lo: 20, hi: 35 },
  { label: 'GRIP', lo: 0.70, hi: 1.20 },
  { label: 'HANDLING', lo: 0.80, hi: 1.10 },
  // not derived from a value: the power table's own strength rating
  { label: 'POWER', lo: 0, hi: 1 },
];

/** the derived axes: everything before POWER */
const DERIVED = AXES.length - 1;

/** 1..10 for a value between lo and hi. */
function rate(value: number, lo: number, hi: number): number {
  const t = (value - lo) / (hi - lo);
  return Math.max(1, Math.min(10, Math.round(1 + t * 9)));
}

export interface StatRow {
  label: string;
  /** 1..10, drawn as filled segments */
  rating: number;
  /** true when no other car rates higher on this axis: the garage's accent */
  best: boolean;
}

function ratingsFor(variant: number): number[] {
  const s = CAR_STATS[variant] ?? CAR_STATS[0];
  const values = [s.top, s.accel, s.grip, s.steer].slice(0, DERIVED);
  return [
    ...values.map((v, i) => rate(v, AXES[i].lo, AXES[i].hi)),
    CAR_POWERS[variant]?.rating ?? 5,
  ];
}

/** Best rating any car reaches on each axis: the accented "class leader" mark. */
const FIELD_BEST = AXES.map((_, axis) =>
  Math.max(...CAR_STATS.map((__, v) => ratingsFor(v)[axis]))
);

export function carStatRows(variant: number): StatRow[] {
  const mine = ratingsFor(variant);
  return AXES.map((axis, i) => ({
    label: axis.label,
    rating: mine[i],
    best: mine[i] === FIELD_BEST[i],
  }));
}
