interface Point {
  x: number;
  z: number;
}

export interface BoardFootprint extends Point {
  rot: number;
  w: number;
}

export function boardHitsProp(board: BoardFootprint, prop: Point & { r: number }): boolean {
  const dx = prop.x - board.x, dz = prop.z - board.z;
  const c = Math.cos(board.rot), s = Math.sin(board.rot);
  const along = Math.abs(dx * c - dz * s);
  const depth = Math.abs(dx * s + dz * c);
  return Math.hypot(Math.max(0, along - board.w / 2), Math.max(0, depth - 0.09)) <= prop.r;
}

export function clearTracksidePosition(x: number, z: number, dx: number, dz: number,
  clear: (x: number, z: number) => boolean): Point | undefined {
  if (clear(x, z)) return { x, z };
  for (let step = 0.5; step <= 4; step += 0.5) {
    for (const offset of [step, -step]) {
      const px = x + dx * offset, pz = z + dz * offset;
      if (clear(px, pz)) return { x: px, z: pz };
    }
  }
}
