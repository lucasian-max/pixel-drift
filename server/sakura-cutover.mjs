import { legacyLayoutId } from '../src/layout-id.mjs';
import { RULES } from './anticheat.mjs';

const PRE_REDRAW = { x: -57.998935, z: 0.457491, layout: legacyLayoutId('sakura') };
const REDRAW = { x: -33.606914, z: 32.193712, layout: 'b4adad250c0087e2' };
const MERGED_AT = '2026-12-05T01:59:24Z';
const cutover = Date.parse(process.env.SPRITE_SAKURA_LAYOUT_CUTOVER ?? MERGED_AT);
if (!Number.isFinite(cutover)) throw new Error('SPRITE_SAKURA_LAYOUT_CUTOVER must be an ISO timestamp');

export function sakuraTraceLayout(trace) {
  if (!Array.isArray(trace) || trace.length < 2) return undefined;
  const ends = [trace[0], trace.at(-1)];
  const matches = [PRE_REDRAW, REDRAW].filter(({ x, z }) => ends.every((p) =>
    Math.hypot((p?.x ?? p?.[0]) - x, (p?.z ?? p?.[1]) - z) <= RULES.START_SLACK + 0.01,
  ));
  // Sakura's validator circles overlap; only use endpoints when they rule out one gate.
  return matches.length === 1 ? matches[0].layout : undefined;
}

export function legacySakuraLayout(record, cutoff = cutover) {
  return sakuraTraceLayout(record.trace)
    ?? (Date.parse(record.at) >= cutoff ? REDRAW.layout : PRE_REDRAW.layout);
}
