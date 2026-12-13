import { MathUtils } from 'three';

type TrackPoint = { x: number; z: number };

const BASE_CHASE_ZOOM = 0.22;
const STRAIGHT_ZOOM = 0.07;
const LOOKAHEAD = 18;

export function chaseZoomOut(track: readonly TrackPoint[], index: number, speed: number, wide = false): number {
  const baseZoom = wide ? 0.82 + 0.55 * MathUtils.smoothstep(speed, 15, 24) : BASE_CHASE_ZOOM;
  const pace = MathUtils.smoothstep(speed, 8, 26);
  if (!pace) return baseZoom;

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
      return baseZoom + STRAIGHT_ZOOM * pace * straightness;
    }
    walked += length;
    last = next;
  }
  return baseZoom;
}

export function chaseLookAhead(track: readonly TrackPoint[], index: number, speed: number): TrackPoint {
  const start = track[index];
  const distance = 28 * MathUtils.smoothstep(speed, 5, 24);
  const count = track.length - 1;
  let walked = 0, last = start;
  for (let step = 1; step < count; step++) {
    const next = track[(index + step) % count];
    const length = Math.hypot(next.x - last.x, next.z - last.z);
    if (length && walked + length >= distance) {
      const t = (distance - walked) / length;
      return { x: (last.x - start.x + (next.x - last.x) * t) * 0.5,
        z: (last.z - start.z + (next.z - last.z) * t) * 0.5 };
    }
    walked += length;
    last = next;
  }
  return { x: 0, z: 0 };
}
