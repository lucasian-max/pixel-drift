interface Point {
  x: number;
  z: number;
}

export interface BoardFootprint extends Point {
  rot: number;
  w: number;
}

interface HeightSpan {
  base: number;
  top: number;
}

export function boardHitsProp(board: BoardFootprint, prop: Point & { r: number }): boolean {
  const dx = prop.x - board.x, dz = prop.z - board.z;
  const c = Math.cos(board.rot), s = Math.sin(board.rot);
  const along = Math.abs(dx * c - dz * s);
  const depth = Math.abs(dx * s + dz * c);
  return Math.hypot(Math.max(0, along - board.w / 2), Math.max(0, depth - 0.09)) <= prop.r;
}

export function boardCrowdsProp(board: BoardFootprint & HeightSpan, prop: Point & HeightSpan & { r: number }): boolean {
  // At pitches of 45° or more, a metre of height can hide at most a metre
  // of ground separation, regardless of the chase camera's yaw.
  const reach = Math.max(board.top - prop.base, prop.top - board.base);
  return boardHitsProp(board, { ...prop, r: prop.r + reach + 0.25 });
}

export function clearTracksidePosition(x: number, z: number, dx: number, dz: number,
  clear: (x: number, z: number) => boolean, limit = 4): Point | undefined {
  if (clear(x, z)) return { x, z };
  for (let step = 0.5; step <= limit; step += 0.5) {
    for (const offset of [step, -step]) {
      const px = x + dx * offset, pz = z + dz * offset;
      if (clear(px, pz)) return { x: px, z: pz };
    }
  }
}

export function clearBoardPosition(x: number, z: number, rot: number,
  clear: (x: number, z: number) => boolean): Point | undefined {
  if (clear(x, z)) return { x, z };
  for (let distance = 0.5; distance <= 8; distance += 0.5) {
    for (let i = 0; i < 16; i++) {
      const yaw = rot + i * Math.PI / 8;
      const px = x + distance * Math.sin(yaw), pz = z + distance * Math.cos(yaw);
      if (clear(px, pz)) return { x: px, z: pz };
    }
  }
}
