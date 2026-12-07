import { TUNNEL_RADIUS } from './tunnel-limits.mjs';
import { LAP_GATE_RADIUS } from './layout-cutover.mjs';

type Position = { x: number; z: number };

export function tunnelViewHeight(aspect: number, pitch: number): number {
  return TUNNEL_RADIUS * 2.1 * Math.max(1 / aspect, Math.sin(pitch));
}

export function tunnelAim(origin: Position, pointer: Position, gate?: Position): Position {
  const dx = pointer.x - origin.x, dz = pointer.z - origin.z;
  const d = Math.hypot(dx, dz);
  let f = d > TUNNEL_RADIUS ? TUNNEL_RADIUS / d : 1;
  if (gate && Math.hypot(origin.x + dx * f - gate.x, origin.z + dz * f - gate.z) > LAP_GATE_RADIUS) {
    const x = origin.x - gate.x, z = origin.z - gate.z;
    const dot = x * dx + z * dz;
    const radius = LAP_GATE_RADIUS - 1;
    const discriminant = dot ** 2 - d ** 2 * (x ** 2 + z ** 2 - radius ** 2);
    // Take the farthest point on the original aim ray that stays in the
    // finish gate. If the ray misses the gate, don't jump across the line.
    const exit = discriminant >= 0 ? (-dot + Math.sqrt(discriminant)) / d ** 2 : 0;
    f = exit > 0 && exit < f ? exit : 0;
  }
  return { x: origin.x + dx * f, z: origin.z + dz * f };
}
