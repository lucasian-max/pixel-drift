import * as THREE from 'three';

type Point = { x: number; z: number };
export type RailSound = { x: number; y: number; z: number; speed: number; vx: number; vz: number;
  distance: number; underBridge: boolean; inTunnel: boolean; horn: number };

const route = [
  [59, -64], [40, -69], [0, -69], [-40, -68], [-67, -66], [-80, -60], [-77, -53],
  [-62, -49], [-20, -49], [25, -47], [50, -42], [61, -29], [60, -11], [48, 1],
  [12, 4], [-37, 5], [-67, 7], [-89, 9], [-96, 19], [-88, 34], [-65, 44],
  [-25, 46], [16, 53], [44, 57], [74, 55], [92, 43], [103, 24], [108, -3],
  [108, -29], [108, -43], [101, -55], [94, -56], [86, -56], [76, -56],
  [68, -56], [62, -58],
] as const;

const sync = [
  [54, -81, 1], [-64, -80, 4], [-90, -63, 6], [-66, -40, 7], [19, -37, 9],
  [48, -20, 11], [10, -9, 14], [-64, -6, 16], [-81, 13, 18], [-41, 30, 21],
  [37, 45, 23], [81, 20, 26], [87, -22, 29], [87, -56, 33], [76, -73, 35],
] as const;

function closest(points: readonly Point[], x: number, z: number) {
  let best = Infinity, index = 0;
  points.forEach((p, i) => {
    const distance = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (distance < best) { best = distance; index = i; }
  });
  return index;
}

export function buildPassRail(road: Point[], groundAt: (x: number, z: number) => number) {
  const horizontal = new THREE.CatmullRomCurve3(route.map(([x, z]) => new THREE.Vector3(x, 0, z)), true);
  const points = horizontal.getSpacedPoints(900);
  const boreMouth = closest(points, 50, -42);
  const boreExit = closest(points, -97, 24);
  const mouthGrade = groundAt(points[boreMouth].x, points[boreMouth].z);
  const exitGrade = groundAt(points[boreExit].x, points[boreExit].z);
  for (const [i, p] of points.entries()) {
    const wolfCut = THREE.MathUtils.smoothstep(p.z, -1, 5) * (1 - THREE.MathUtils.smoothstep(p.z, 12, 18))
      * THREE.MathUtils.smoothstep(p.x, -99, -91) * (1 - THREE.MathUtils.smoothstep(p.x, -72, -65));
    const cut = THREE.MathUtils.smoothstep(p.x, 90, 105) * THREE.MathUtils.smoothstep(-p.z, 32, 49);
    const exit = THREE.MathUtils.smoothstep(p.x, 56, 66) * (1 - THREE.MathUtils.smoothstep(Math.abs(p.z + 56), 0.7, 5));
    const crossingGrade = THREE.MathUtils.lerp(1.2, 9.1,
      THREE.MathUtils.smoothstep(p.x, 64, 75) * (1 - THREE.MathUtils.smoothstep(p.x, 101, 110))
      * (1 - THREE.MathUtils.smoothstep(Math.abs(p.z + 56), 3, 10)));
    p.y = THREE.MathUtils.lerp(groundAt(p.x, p.z), crossingGrade, Math.max(cut, exit, (crossingGrade - 1.2) / 7.9))
      - 5.5 * wolfCut;
    if (i >= boreMouth && i <= boreExit) {
      const depth = THREE.MathUtils.smoothstep(i, boreMouth, boreMouth + 26)
        * (1 - THREE.MathUtils.smoothstep(i, boreExit - 34, boreExit));
      const portalGrade = THREE.MathUtils.lerp(mouthGrade, exitGrade, (i - boreMouth) / (boreExit - boreMouth));
      p.y = THREE.MathUtils.lerp(portalGrade, -37, depth);
    }
  }
  const distances = [0];
  for (let i = 1; i < points.length; i++) distances.push(distances[i - 1] + points[i].distanceTo(points[i - 1]));
  const length = distances.at(-1)!;
  const wrap = (s: number) => THREE.MathUtils.euclideanModulo(s, length);
  const at = (s: number) => {
    const d = wrap(s);
    let lo = 0, hi = distances.length - 1;
    while (hi - lo > 1) {
      const mid = (hi + lo) >> 1;
      if (distances[mid] <= d) lo = mid;
      else hi = mid;
    }
    return points[lo].clone().lerp(points[hi], (d - distances[lo]) / (distances[hi] - distances[lo]));
  };
  const tangent = (s: number) => at(s + 0.8).sub(at(s - 0.8)).normalize();
  const start = closest(road, sync[0][0], sync[0][1]);
  const count = road.length - 1;
  const progress = (i: number) => THREE.MathUtils.euclideanModulo(i - start, count);
  const marks = sync.map(([x, z, i], j) => ({
    road: j === 0 ? 0 : progress(closest(road, x, z)),
    rail: distances[closest(points, route[i][0], route[i][1])],
  }));
  marks.push({ road: count, rail: length + marks[0].rail });
  const forRacer = (racer: Point & { trackIndex?: number }) => {
    const index = (racer.trackIndex ?? closest(road, racer.x, racer.z)) % count;
    const a0 = road[(index - 1 + count) % count], b0 = road[index], c0 = road[(index + 1) % count];
    const dx = c0.x - a0.x, dz = c0.z - a0.z;
    const f = THREE.MathUtils.clamp(2 * ((racer.x - b0.x) * dx + (racer.z - b0.z) * dz) / (dx * dx + dz * dz), -0.5, 0.5);
    const along = progress(index + f);
    const next = marks.findIndex(m => m.road > along);
    const a = marks[next - 1], b = marks[next];
    return THREE.MathUtils.lerp(a.rail, b.rail, (along - a.road) / (b.road - a.road));
  };
  const station = distances[closest(points, -21, -69)];
  const tunnels = [distances[boreMouth], distances[boreExit]];
  return { at, tangent, length, forRacer, station, tunnels, crossing: marks[13].rail, start: marks[0].rail };
}
