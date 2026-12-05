export function layoutId(roadHalf, start, points) {
  const geometry = JSON.stringify([
    roadHalf, +start.x.toFixed(4), +start.z.toFixed(4), +start.heading.toFixed(5),
    points.map(([x, z]) => [+x.toFixed(2), +z.toFixed(2)]),
  ]);
  let hash = 0xcbf29ce484222325n;
  for (let i = 0; i < geometry.length; i++) {
    hash = BigInt.asUintN(64, (hash ^ BigInt(geometry.charCodeAt(i))) * 0x100000001b3n);
  }
  return hash.toString(16).padStart(16, '0');
}

// Untagged records belong to the layouts live before versioning was introduced.
export const legacyLayoutIds = Object.freeze({
  coast: '0b375876424d4c5a',
  alpine: '6d206e8fb21dc7b0',
  sakura: 'ba0a0200ed12135e',
  mesa: '987d2557329afd77',
  interlagos: 'ee6d5663201819cb',
});

export function legacyLayoutId(map) {
  return Object.hasOwn(legacyLayoutIds, map) ? legacyLayoutIds[map] : undefined;
}

// Untagged browser PBs and runs may predate Mesa's start-gate move.
export function browserLegacyLayoutId(map) {
  return map === 'mesa' ? 'c950717543920480' : legacyLayoutId(map);
}
