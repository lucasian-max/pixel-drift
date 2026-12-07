export const DUNE_RUNNER_VARIANT = 2;
export const TUNNEL_RADIUS = 40;
export const TUNNEL_ARC_LIMIT = 2 * TUNNEL_RADIUS;

export function circuitArc(count, segmentLength) {
  const arc = [0];
  for (let i = 0; i < count; i++) arc.push(arc[i] + segmentLength(i, (i + 1) % count));
  return arc;
}

export function signedCircuitArc(arc, from, to) {
  const total = arc[arc.length - 1];
  const d = arc[to] - arc[from];
  if (d > total / 2) return d - total;
  if (d < -total / 2) return d + total;
  return d;
}
