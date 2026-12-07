import { TUNNEL_RADIUS } from './tunnel-limits.mjs';

/** One superpower per car. Activated with F, on a cooldown. */
export interface CarPower {
  name: string;
  blurb: string;
  duration: number;
  cooldown: number;
  color: number;
  /** multipliers while active */
  speed: number;
  accel: number;
  grip: number;
  steer: number;
  /** forward impulse on activation */
  burst?: number;
  /** pass through colliders (Night Cloak) */
  ghost?: boolean;
  /** yellow lightning arcs (Group B) */
  zap?: boolean;
  /** forward blink distance in metres, applied on activation (TUNNEL) */
  blink?: number;
  /** freeze the game and aim a placement anywhere inside the blink radius */
  aim?: boolean;
  /** pearl orbs orbiting the car */
  orbs?: boolean;
  /** grip multiplier while the power is active (drift powers lower it) */
  driftGrip?: number;
  /** drift-score multiplier while active */
  driftScore?: number;
  /** conversion from stored drift charge to an exit boost */
  exitBoost?: number;
  /** one-line stat summary shown on the power card */
  effect?: string;
  /** one line of plain language for the garage's power plate: what it does in
      a driver's words, never the multipliers (those live in `effect`) */
  tagline?: string;
  /** 1..10 strength of what the power does, for the garage POWER bar */
  rating?: number;
}

export const CAR_POWERS: CarPower[] = [
  {
    name: 'PEARL DRIFT',
    blurb: 'Better control: sharper steering, controlled drift grip, and a real pace surge out of corners.',
    effect: 'SPEED ×1.12 · STEERING ×1.35',
    tagline: 'SHARPER STEERING AND CORNER-EXIT PACE',
    rating: 6, duration: 4, cooldown: 7.5, color: 0x9ff5e8,
    speed: 1.12, accel: 1.35, grip: 1.0, steer: 1.35,
    driftGrip: 0.82, driftScore: 3.5, exitBoost: 1.0, orbs: true,
  },
  {
    name: 'THUNDERCLAP',
    blurb: 'Makes you go faster: a launch shove, stronger acceleration, higher top speed, and a wilder rear.',
    effect: 'TOP SPEED ×1.16 · ACCEL ×1.55',
    tagline: 'HIGHER TOP SPEED WITH A WILDER REAR',
    rating: 7, duration: 2.5, cooldown: 10, color: 0xffe14a,
    speed: 1.16, accel: 1.55, grip: 0.92, steer: 1.05, burst: 2.0,
    zap: true,
  },
  {
    name: 'TUNNEL',
    blurb: `Takes you somewhere else: time stops, aim within ${TUNNEL_RADIUS} m, and emerge with an exit surge.`,
    effect: `PLACE ≤ ${TUNNEL_RADIUS} m · 1.5 s SURGE`,
    tagline: `TELEPORT WITHIN ${TUNNEL_RADIUS} M WITH AN EXIT SURGE`,
    // earthy amber, not violet: the card fill and the HUD charge bar share this hex, the
    // FX pick their own lighter sand tones (DUST in src/wormFx.ts)
    rating: 9, duration: 1.5, cooldown: 8, color: 0xe8a33d,
    speed: 1.15, accel: 1.25, grip: 1.0, steer: 1.0,
    blink: TUNNEL_RADIUS, aim: true, ghost: true,
  },
];

export const powerColour = (i: number) => `#${(CAR_POWERS[i]?.color ?? 0xffffff).toString(16).padStart(6, '0')}`;
