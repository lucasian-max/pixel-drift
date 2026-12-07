export const DUNE_RUNNER_VARIANT = 2;
export const TUNNEL_RADIUS = 80;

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

export function signedTunnelProgress(arc, from, to) {
  const direction = signedCircuitArc(arc, from, to);
  const count = arc.length - 1;
  if (direction > 0) return ((to - from + count) % count) / count;
  if (direction < 0) return -((from - to + count) % count) / count;
  return 0;
}
