import { MathUtils } from 'three';

type TrackPoint = { x: number; z: number };

const BASE_CHASE_ZOOM = 0.22;
const STRAIGHT_ZOOM = 0.07;
const LOOKAHEAD = 18;

export function chaseZoomOut(track: readonly TrackPoint[], index: number, speed: number): number {
  const pace = MathUtils.smoothstep(speed, 8, 26);
  if (!pace) return BASE_CHASE_ZOOM;

  const start = track[index];
  let last = start;
  let walked = 0;
  for (let step = 1; step < track.length; step++) {
    const next = track[(index + step) % track.length];
    const dx = next.x - last.x, dz = next.z - last.z;
    const length = Math.hypot(dx, dz);
    if (walked + length >= LOOKAHEAD) {
      const t = (LOOKAHEAD - walked) / length;
      const chord = Math.hypot(last.x - start.x + dx * t, last.z - start.z + dz * t);
      const straightness = MathUtils.smoothstep(chord / LOOKAHEAD, 0.975, 0.998);
      return BASE_CHASE_ZOOM + STRAIGHT_ZOOM * pace * straightness;
    }
    walked += length;
    last = next;
  }
  return BASE_CHASE_ZOOM;
}
