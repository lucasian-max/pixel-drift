const FORMER_GATE = { x: -20.509087, z: -32.056204, layout: 'c950717543920480' };
// The seam fix (55456c9) moved the gate 15 m along the same road. The
// validator's 35 m allowance overlaps both gates; normal lap endpoints
// cluster much closer to the actual gate, including the 5 m launch roll.
const ENDPOINT_RADIUS = 7;

export function formerMesaTraceLayout(trace) {
  if (!Array.isArray(trace) || trace.length < 2) return undefined;
  const nearFormerGate = (p) => Math.hypot(
    (p?.x ?? p?.[0]) - FORMER_GATE.x, (p?.z ?? p?.[1]) - FORMER_GATE.z,
  ) <= ENDPOINT_RADIUS;
  if (nearFormerGate(trace[0]) && nearFormerGate(trace.at(-1))) return FORMER_GATE.layout;
}
