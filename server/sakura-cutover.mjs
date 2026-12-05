import { legacyLayoutId } from '../src/layout-id.mjs';
import { SAKURA_REDRAW, sakuraTraceLayout } from '../src/layout-cutover.mjs';

const cutover = Date.parse(process.env.SPRITE_SAKURA_LAYOUT_CUTOVER ?? SAKURA_REDRAW.mergedAt);
if (!Number.isFinite(cutover)) throw new Error('SPRITE_SAKURA_LAYOUT_CUTOVER must be an ISO timestamp');

export function legacySakuraLayout(record, cutoff = cutover) {
  return sakuraTraceLayout(record.trace)
    ?? (Date.parse(record.at) >= cutoff ? SAKURA_REDRAW.layout : legacyLayoutId('sakura'));
}
