import { legacyLayoutId } from '../src/layout-id.mjs';
import { FROSTBITE_REDRAW, frostbiteTraceLayout } from '../src/layout-cutover.mjs';

const cutover = Date.parse(process.env.SPRITE_FROSTBITE_LAYOUT_CUTOVER ?? FROSTBITE_REDRAW.mergedAt);
if (!Number.isFinite(cutover)) throw new Error('SPRITE_FROSTBITE_LAYOUT_CUTOVER must be an ISO timestamp');

export function legacyFrostbiteLayout(record, cutoff = cutover) {
  return frostbiteTraceLayout(record.trace)
    ?? (Date.parse(record.at) >= cutoff ? FROSTBITE_REDRAW.layout : legacyLayoutId('alpine'));
}
