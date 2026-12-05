import { legacyLayoutId } from '../src/layout-id.mjs';
import { RULES } from './anticheat.mjs';

const PRE_REDRAW = { x: -18.5161, z: 36.6530, layout: legacyLayoutId('alpine') };
const REDRAW = { x: 18.7949, z: -49.0105, layout: '34b42c9dda0744a6' };
const MERGED_AT = '2026-12-05T01:44:41Z';
const cutover = Date.parse(process.env.SPRITE_FROSTBITE_LAYOUT_CUTOVER ?? MERGED_AT);
if (!Number.isFinite(cutover)) throw new Error('SPRITE_FROSTBITE_LAYOUT_CUTOVER must be an ISO timestamp');

export function frostbiteTraceLayout(trace) {
  if (!Array.isArray(trace) || trace.length < 2) return undefined;
  const ends = [trace[0], trace.at(-1)];
  // The two start gates are farther apart than two validation radii.
  return [PRE_REDRAW, REDRAW].find(({ x, z }) => ends.every((p) =>
    Math.hypot((p?.x ?? p?.[0]) - x, (p?.z ?? p?.[1]) - z) <= RULES.START_SLACK + 0.01,
  ))?.layout;
}

export function legacyFrostbiteLayout(record, cutoff = cutover) {
  return frostbiteTraceLayout(record.trace)
    ?? (Date.parse(record.at) >= cutoff ? REDRAW.layout : PRE_REDRAW.layout);
}
