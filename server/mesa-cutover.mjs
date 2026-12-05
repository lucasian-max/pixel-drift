const FORMER_GATE = { x: -20.509087, z: -32.056204, layout: 'c950717543920480' };
const MOVED_GATE = { x: -5.49, z: -32.15, layout: '987d2557329afd77' };
// The seam fix (55456c9) moved the gate 15 m along the same road. The
// validator's 35 m allowance overlaps both gates; normal lap endpoints
// cluster much closer to the actual gate, including the 5 m launch roll.
const ENDPOINT_RADIUS = 7;

function nearGate(trace, gate) {
  if (!Array.isArray(trace) || trace.length < 2) return undefined;
  return [trace[0], trace.at(-1)].every((p) => Math.hypot(
    (p?.x ?? p?.[0]) - gate.x, (p?.z ?? p?.[1]) - gate.z,
  ) <= ENDPOINT_RADIUS);
}

export function formerMesaTraceLayout(trace) {
  if (nearGate(trace, FORMER_GATE)) return FORMER_GATE.layout;
}

export function movedMesaTraceLayout(trace) {
  if (nearGate(trace, MOVED_GATE)) return MOVED_GATE.layout;
}
