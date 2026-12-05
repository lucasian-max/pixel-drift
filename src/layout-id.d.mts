export function layoutId(
  roadHalf: number, start: { x: number; z: number; heading: number }, points: [number, number][],
): string;
export function legacyLayoutId(map: string): string | undefined;
export function browserLegacyLayoutId(map: string): string | undefined;
