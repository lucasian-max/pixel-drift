import { browserLegacyLayoutId } from './layout-id.mjs';

export const localBestKey = (map: string, layout: string) => `pixel-drift:best:${map}:${layout}`;

export function localBestKeys(map: string, layout: string): string[] {
  const keys = [localBestKey(map, layout)];
  if (layout === browserLegacyLayoutId(map)) keys.push(`pixel-drift:best:${map}`, `sprite-drift:best:${map}`);
  return keys;
}

export function readLocalBest(storage: Pick<Storage, 'getItem'>, map: string, layout: string, floorMs: number): number {
  for (const key of localBestKeys(map, layout)) {
    const value = Number(storage.getItem(key));
    if (Number.isFinite(value) && value > 0 && value * 1000 >= floorMs) return value;
  }
  return 0;
}
