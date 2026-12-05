import { browserLegacyLayoutId, legacyLayoutId } from './layout-id.mjs';

export const LAP_GATE_RADIUS = 35;

export const FROSTBITE_REDRAW = {
  x: 18.7949, z: -49.0105, layout: '34b42c9dda0744a6', mergedAt: '2026-12-05T01:44:41Z',
};
export const SAKURA_REDRAW = {
  x: -33.606914, z: 32.193712, layout: 'b4adad250c0087e2', mergedAt: '2026-12-05T01:59:24Z',
};
const FROSTBITE_FORMER = { x: -18.5161, z: 36.6530, layout: legacyLayoutId('alpine') };
const SAKURA_FORMER = { x: -57.998935, z: 0.457491, layout: legacyLayoutId('sakura') };
const MESA_FORMER = { x: -20.509087, z: -32.056204, layout: browserLegacyLayoutId('mesa') };
const MESA_MOVED = { x: -5.49246, z: -32.14843, layout: legacyLayoutId('mesa') };

function nearGate(trace, gate, radius) {
  return Array.isArray(trace) && trace.length >= 2 && [trace[0], trace.at(-1)].every((p) =>
    Math.hypot((p?.x ?? p?.[0]) - gate.x, (p?.z ?? p?.[1]) - gate.z) <= radius,
  );
}

function uniqueGateLayout(trace, gates) {
  const matches = gates.filter((gate) => nearGate(trace, gate, LAP_GATE_RADIUS + 0.01));
  return matches.length === 1 ? matches[0].layout : undefined;
}

export function frostbiteTraceLayout(trace) {
  return uniqueGateLayout(trace, [FROSTBITE_FORMER, FROSTBITE_REDRAW]);
}

export function sakuraTraceLayout(trace) {
  return uniqueGateLayout(trace, [SAKURA_FORMER, SAKURA_REDRAW]);
}

// Mesa moved the gate 15 m along the same road. Use a tighter radius that
// still covers the 5 m launch roll without also matching the other gate.
export function formerMesaTraceLayout(trace) {
  if (nearGate(trace, MESA_FORMER, 7)) return MESA_FORMER.layout;
}

export function movedMesaTraceLayout(trace) {
  if (nearGate(trace, MESA_MOVED, 7)) return MESA_MOVED.layout;
}

export function legacyRecordingLayout(map, trace, requireTrace) {
  if (map === 'alpine') return frostbiteTraceLayout(trace);
  if (map === 'sakura') return sakuraTraceLayout(trace);
  if (map === 'mesa') return movedMesaTraceLayout(trace) ?? formerMesaTraceLayout(trace);
  if (!requireTrace) return browserLegacyLayoutId(map);
}
