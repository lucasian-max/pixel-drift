import * as THREE from 'three';
import type { Collider } from './world';

type Point = { x: number; z: number };
type XYZ = [number, number, number];
type XZ = [number, number];

type BowFootprint = { foot: XZ[]; post: XZ[][] };
const carFootprints = new WeakMap<THREE.Object3D, BowFootprint>();
const bowFoot = { width: 1.8, height: 0.33, depth: 0.75, y: 0.2 };
const bowPost = { width: 1.1, height: 1.28, depth: 0.68, y: 0.82 };
function convexFootprint(points: XZ[]) {
  const halfHull = (sorted: XZ[]) => {
    const edge: XZ[] = [];
    for (const p of sorted) {
      while (edge.length > 1) {
        const a = edge[edge.length - 2], b = edge[edge.length - 1];
        if ((b[0] - a[0]) * (p[1] - a[1]) > (b[1] - a[1]) * (p[0] - a[0])) break;
        edge.pop();
      }
      edge.push(p);
    }
    return edge.slice(0, -1);
  };
  points.sort(([x, z], [a, b]) => x - a || z - b);
  return halfHull(points).concat(halfHull(points.reverse()));
}

function carFootprint(model: THREE.Object3D, steer: number) {
  let body = carFootprints.get(model);
  const mounts = (model.userData.frontMounts as THREE.Object3D[] | undefined) ?? [];
  model.updateWorldMatrix(true, true);
  const inverse = model.matrixWorld.clone().invert();
  const local = new THREE.Matrix4(), vertex = new THREE.Vector3();
  const append = (part: THREE.Object3D, footprint: BowFootprint, adjustment?: THREE.Matrix4) => {
    if (!(part instanceof THREE.Mesh) || part.userData.isOutline) return;
    const vertices = part.geometry.getAttribute('position');
    if (!vertices) return;
    local.multiplyMatrices(inverse, part.matrixWorld);
    if (adjustment) local.premultiply(adjustment);
    const points: XZ[] = [];
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < vertices.count; i++) {
      vertex.fromBufferAttribute(vertices, i).applyMatrix4(local);
      minY = Math.min(minY, vertex.y);
      maxY = Math.max(maxY, vertex.y);
      points.push([-vertex.x, -vertex.z]);
    }
    const reaches = ({ height, y }: typeof bowFoot) => minY <= y + height / 2 && maxY >= y - height / 2;
    if (reaches(bowFoot)) footprint.foot.push(...points);
    if (reaches(bowPost)) footprint.post.push(convexFootprint(points));
  };
  if (!body) {
    const points: BowFootprint = { foot: [], post: [] };
    model.traverse((part) => {
      for (let p: THREE.Object3D | null = part; p !== model && p; p = p.parent) {
        if (mounts.includes(p)) return;
      }
      append(part, points);
    });
    points.foot = convexFootprint(points.foot);
    body = points;
    carFootprints.set(model, body);
  }
  const points = { foot: body.foot.slice(), post: body.post.slice() };
  for (const mount of mounts) {
    const { x, y, z } = mount.position;
    const delta = (mount.userData.baseY ?? mount.rotation.y) + steer - mount.rotation.y;
    const adjustment = new THREE.Matrix4().makeTranslation(x, y, z)
      .multiply(new THREE.Matrix4().makeRotationY(delta)).multiply(new THREE.Matrix4().makeTranslation(-x, -y, -z));
    mount.traverse(part => append(part, points, adjustment));
  }
  points.foot = convexFootprint(points.foot);
  return points;
}

const amber = 0xe8a545, dark = 0x2b3940, steel = 0x627178, rust = 0xa64c36;
const cream = 0xd8ceb0, bolt = 0x343b40;
const shipX = 57;
const shipZ = 6;
const sternZ = 36;
const cargo = [0xb0523d, 0x428880, 0xd09b49, 0x465c80, 0x9b6148];
const reefer = cargo.length;
const railGate: Point = { x: -63.7, z: -5.7 };
const weaveCrane = { x: -13, z: -58.5, span: 12, top: 10.8 };
const workLights = [[-70, -6, 9, 5], [-15, -44, 10, 5], [60, -32, 9, 5],
  [71, -20, 7, 8], [76, 0, 7, 10], [76, 18, 7, 9], [68, 33, 8, 7],
  [60, 42, 10, 6], [16, 54, 11, 5]];

export function breakerDockCamera(index: number, car: Point, yaw: number, baseZoom: number, aspect: number) {
  const blend = THREE.MathUtils.smoothstep(index, 401, 460)
    * (1 - THREE.MathUtils.smoothstep(index, 650, 707));
  const side = (shipX - car.x) * Math.cos(yaw) - (shipZ - car.z) * Math.sin(yaw);
  return {
    zoom: (0.59 + (baseZoom + 0.59) * Math.max(0, 1.5 / aspect - 1)) * blend,
    offset: THREE.MathUtils.clamp(side * 0.52, -10, 10) * blend,
  };
}

export function breakerDockOffset(offset: number, halfWidth: number) {
  const limit = halfWidth * 0.45;
  return THREE.MathUtils.clamp(offset, -limit, limit);
}
const stacks: [number, number, number, number, number][] = [
  [-72, -33, 2, 0, 1], [-53, -58, 2, 1, 0], [-38, -63, 3, 0, 0],
  [-25, -60, 2, 2, 0], [-9, -56, 3, 3, 0], [4, -66, 2, 0, 0],
  [17, -66, 3, 1, 0], [29, -57, 2, 2, 0], [41, -53, 2, 0, 0],
  [-41, -33, 2, 3, 0], [-27, -28, 2, 1, 0], [-12, -27, 3, 0, 0],
  [1, -34, 2, 2, 0], [14, -33, 2, 3, 0], [27, -25, 3, 1, 0],
  [-45, -17, 2, 0, 1], [-44, -3, 2, 2, 1], [-78, 8, 3, 1, 1],
  [-32, 35, 2, 3, 0], [-19, 34, 2, 0, 0], [-5, 36, 2, 1, 0],
  [-90, -34, 3, 3, 1], [-91, -22, 3, 1, 1], [-91, -10, 2, 2, 1],
  [-88, 4, 2, reefer, 1], [-88, 15, 2, reefer, 1], [-88, 26, 1, reefer, 1],
  [-33, 23, 2, 2, 0], [-21, 23, 3, 3, 0], [-33, 28, 2, 1, 0],
  [-21, 28, 2, 0, 0], [7, 40, 1, reefer, 0], [19, 40, 2, reefer, 0],
  [31, 40, 1, reefer, 0], [5, 8, 2, 0, 0], [17, 8, 2, 1, 0], [29, 8, 2, 3, 0],
  [-51, 70, 2, 1, 0], [-39, 70, 3, 3, 0], [-27, 70, 2, 2, 0], [-15, 70, 2, 0, 0],
  [92, -33, 2, reefer, 1], [95, 0, 1, 3, 1], [93, 35, 2, 1, 1],
];
const pads = [[41, -31, 33, 68], [-54, -67, 96, 8], [-47, -36, 70, 11], [-37, 31, 39, 9],
  [-95, -41, 11, 75], [-39, 20, 27, 11], [-3, 4.5, 39, 7], [0, 36, 37, 7],
  [-57, 66, 49, 8], [88, -39, 9, 16], [90, -7, 7, 21], [88, 27, 9, 24]];
const bays: [number, number, number, string, number?][] = [
  [-41, 14, 7, 'C'], [-2, 25, 10, 'D'], [61, -43, 5, 'E'], [89, -12, 4, 'F'],
  [79, 46, 4, 'G'], [-81, -28, 8, 'H', -Math.PI / 2], [-44, 62, 10, 'J'], [79, 35, 6, 'K', -Math.PI / 3],
];

export function paintBreakerYard(g: CanvasRenderingContext2D, half: number, ppu: number) {
  g.save();
  g.scale(ppu, ppu);
  g.translate(half, half);
  const rect = (color: string, x: number, z: number, w: number, d: number) => {
    g.fillStyle = color;
    g.fillRect(x, z, w, d);
  };
  for (let x = -104; x < half; x += 8) {
    for (let z = -104; z < half; z += 8) {
      const tone = (Math.abs(x * z + 7 * x - z) >>> 3) % 4;
      rect(['#79716a', '#6c6963', '#736b64', '#646764'][tone], x, z, 7.94, 7.94);
      if (tone === 1) rect('#646c69', x + 1.2, z + 1.5, 3.5, 0.09);
    }
  }
  rect('#475958', -half, -half, half * 2, half - 77);
  rect('#35595f', -half, -half, half * 2, half - 80);
  rect('#545952', -half, -80, half * 2, 1.25);
  rect('#aba081', -half, -80, half * 2, 0.2);
  for (let i = 0; i < 190; i++) {
    const x = ((i * 73.21) % (half * 2)) - half;
    const z = -81 - (i * 3.69) % (half - 81);
    rect(i % 3 ? '#436b6b' : '#638280', x, z, 0.8 + (i % 5) * 0.57, 0.1);
  }
  for (const [x, z, rx, rz] of [[-33, -87, 17, 3], [3, -89, 9, 2.8], [23, -92, 12, 3.4]]) {
    g.beginPath();
    g.ellipse(x, z, rx, rz, 0.05, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(176,206,183,0.23)';
    g.lineWidth = 0.08;
    g.stroke();
  }
  for (const z of [-73, -69, 9, 22, 33]) {
    const x0 = z < 0 ? -83 : -18, x1 = z < 0 ? 61 : 75;
    rect('#524d42', x0, z - 0.24, x1 - x0, 0.48);
    for (let x = x0; x < x1; x += 1.5) rect('#a29c84', x, z - 0.43, 0.16, 0.86);
    for (const side of [-1, 1]) rect('#343d43', x0, z + side * 0.18, x1 - x0, 0.09);
  }
  for (const [x, z, w, d] of pads) {
    rect('#826e54', x, z, w, d);
    rect('#99866b', x + 0.35, z + 0.35, w - 0.7, d - 0.7);
    rect('#9d764c', x + 0.65, z + 0.65, w - 1.3, d - 1.3);
    for (let u = x; u < x + w; u += 1.65) {
      rect('#e4b65e', u + 0.24, z + 0.28, 0.81, 0.21);
      rect('#e4b65e', u + 0.24, z + d - 0.49, 0.81, 0.21);
    }
  }
  for (const [x, z, w, d] of [[46, -28, 23, 63], [-44, -16, 30, 20], [-5, -22, 25, 17], [58, -55, 24, 15]]) {
    rect('rgba(39,42,41,0.26)', x, z, w, d);
  }
  for (const [x, z, levels, , turned] of stacks) {
    rect('rgba(39,42,41,0.21)', x - (turned ? 1.9 : 4.9) + 1.1, z - (turned ? 4.9 : 1.8) + 0.2,
      (turned ? 3.9 : 9.8) + levels * 0.36, (turned ? 9.8 : 3.8) + levels * 0.45);
  }
  for (const [x, z, n, zone, yaw = 0] of bays) {
    g.save();
    g.translate(x, z);
    g.rotate(yaw);
    rect('#515d5c', 0, 0, n * 2.8, 5.3);
    rect('#bbb196', 0, 0, n * 2.8, 0.12);
    g.font = 'bold 0.78px monospace';
    g.textAlign = 'center';
    for (let i = 0; i <= n; i++) {
      rect('#bbb196', i * 2.8, 0, 0.12, 4.6);
      if (i < n) g.fillText(zone + (i + 1), i * 2.8 + 1.4, 4.26);
    }
    g.restore();
  }
  for (const [x, z, span, yaw] of [[-55, 7, 82, 0], [-68, -17, 53, -Math.PI / 2],
    [94, -25, 66, -Math.PI / 2], [-65, 62, 93, 0], [-28, -52, 44, 0], [27, -34, 46, 0]]) {
    g.save();
    g.translate(x, z);
    g.rotate(yaw);
    for (const s of [-1, 1]) rect('#a6a191', 0, 2.05 * s, span, 0.08);
    for (let u = 1; u < span; u += 3.2) rect('#c2af79', u, 0, 1.52, 0.095);
    for (let u = 4; u < span; u += 16) {
      g.beginPath();
      g.moveTo(u + 1.5, 0);
      g.lineTo(u + 0.62, -0.43);
      g.lineTo(u + 0.62, 0.43);
      g.fillStyle = '#c2af79';
      g.fill();
    }
    g.restore();
  }
  const stain = (x: number, z: number, size: number, angle: number, damp: boolean) => {
    for (let k = 0; k < 3; k++) {
      g.beginPath();
      g.ellipse(x + k * size * 0.46, z + (k % 2) * 0.22, size * (1 - k * 0.18), size * 0.38, angle, 0, Math.PI * 2);
      g.fillStyle = damp ? 'rgba(55,80,84,0.38)' : 'rgba(49,44,40,0.16)';
      g.fill();
    }
    if (damp) rect('rgba(194,207,198,0.24)', x - size * 0.4, z + 0.2, size * 0.8, 0.07);
  };
  for (let i = 0; i < 82; i++) {
    stain((i * 71.36) % 196 - 98, (i * 29.81) % 151 - 73, 0.38 + (i % 6) * 0.37, i * 1.7, i % 4 === 0);
  }
  for (const [x, z, size, angle] of [[-69, 33, 1.2, 1.5], [-16, -52, 2.5, 0.33], [-3, -34, 1.6, -0.7],
    [54, -46, 2.4, 0.4], [69, -40, 2.2, -0.27], [77, 47, 2.3, -1], [50, 41, 1.6, 0.85]]) {
    stain(x, z, size, angle, true);
  }
  for (const [x, z, yaw] of [[-41, -21, 0], [-7, 19, 0], [33, -22, 0], [77, -35, 0.5], [89, 36, 1.4], [45, 40, -0.4]]) {
    g.save();
    g.translate(x, z);
    g.rotate(yaw);
    rect('#414749', -4, -0.55, 8, 1.1);
    for (let i = -3.65; i < 3.6; i += 0.7) {
      g.save();
      g.translate(i, 0);
      g.rotate(-0.45);
      rect('#d2a756', -0.14, -0.53, 0.28, 1.06);
      g.restore();
    }
    g.restore();
  }
  g.textAlign = 'left';
  g.font = 'bold 1.6px monospace';
  g.fillStyle = '#e4c993';
  g.fillText('DOCK 04  /  STAY CLEAR', 42, -28.5);
  g.fillText('B  /  LOAD OUT', -32, -29);
  g.fillText('A  /  FREIGHT', -31, -58);
  g.fillText('REEFER PARK   /   KEEP LIVE', 2, 38);
  g.fillText('INSPECTION  03', 0, 29);
  g.fillText('WEST GATE', -83, 33);
  g.restore();
}

const trackFrame = (track: readonly Point[], spot: Point) => {
  let i = 0, best = Infinity;
  for (let j = 0; j < track.length - 1; j++) {
    const p = track[j], distance = (p.x - spot.x) ** 2 + (p.z - spot.z) ** 2;
    if (distance < best) { i = j; best = distance; }
  }
  const a = track[(i + track.length - 2) % (track.length - 1)], b = track[i + 1];
  return { ...track[i], angle: Math.atan2(b.z - a.z, b.x - a.x) + Math.PI / 2 };
};

export function paintBreakerRoad(g: CanvasRenderingContext2D, half: number, ppu: number,
  track: readonly Point[], roadHalf: number) {
  g.save();
  g.scale(ppu, ppu);
  g.translate(half, half);
  const rect = (color: string, x: number, z: number, w: number, d: number) => {
    g.fillStyle = color;
    g.fillRect(x, z, w, d);
  };
  const at = (spot: Point, draw: () => void) => {
    const { x, z, angle } = trackFrame(track, spot);
    g.save();
    g.translate(x, z);
    g.rotate(angle);
    draw();
    g.restore();
  };
  for (const [x, z, rx, rz] of workLights) {
    g.save();
    g.translate(x, z);
    g.scale(rx, rz);
    const light = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    light.addColorStop(0, 'rgba(255,166,72,0.24)');
    light.addColorStop(0.46, 'rgba(246,151,58,0.13)');
    light.addColorStop(1, 'rgba(246,151,58,0)');
    g.fillStyle = light;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }
  at(railGate, () => {
    const span = 17;
    rect('#484a4c', -span, -2.1, span * 2, 4.2);
    for (let u = -span + 0.3; u < span; u += 1.05) {
      rect('#343539', u, -1.89, 0.26, 3.78);
      rect('#83634e', u, -1.72, 0.12, 3.44);
    }
    for (const v of [-1.35, 1.35]) {
      rect('#20272c', -span, v - 0.19, span * 2, 0.43);
      rect('#969894', -span, v, span * 2, 0.14);
      rect('#c9b69a', -span, v + 0.04, span * 2, 0.055);
    }
    for (const v of [-2.65, 2.4]) {
      for (let u = -roadHalf; u < roadHalf - 0.15; u += 0.59) {
        rect('#e0ae61', u, v, 0.34, 0.22);
      }
    }
  });
  for (const [x, z, label, sub, side] of [
    [-63.2, 0, 'RAIL', 'SLOW', 0], [-49.6, -43.3, '01', 'INBOUND', 1],
    [-13.3, -40.4, '07', 'STACKS', -1], [13.3, -50.6, '09', 'STACKS', 1],
    [47.1, -37.3, 'B-17', 'DRY DOCK', 0], [82.8, 10.8, 'KEEP', 'CLEAR', -1],
    [69.7, 39, 'HOT', 'WORK', 1], [27.7, 55.1, '04', 'REEFERS', 0], [-26, 53.8, 'OUT', 'GATE C', -1],
  ] as const) {
    at({ x, z }, () => {
      const u = side * 1.45;
      g.textAlign = 'center';
      g.fillStyle = '#dac5a0';
      g.font = 'bold 1.72px monospace';
      g.fillText(label, u, 0.1, 5.4);
      g.font = 'bold 0.8px monospace';
      g.fillText(sub, u, 1.14, 5.4);
      g.fillStyle = '#e3aa62';
      g.beginPath();
      g.moveTo(u, -2.46);
      g.lineTo(u + 0.56, -1.71);
      g.lineTo(u - 0.56, -1.71);
      g.closePath();
      g.fill();
      if (!side) return;
      for (let n = -2; n <= 2; n++) {
        g.save();
        g.translate(-side * (roadHalf - 1.04), n * 0.74);
        g.rotate(side * 0.6);
        rect('rgba(230,167,98,0.62)', -0.55, -0.095, 1.1, 0.19);
        g.restore();
      }
    });
  }
  for (const [x, z] of [[-19, -40.7], [59, -33], [78.3, 27], [-9, 51]]) {
    at({ x, z }, () => {
      for (const [u, width, tint] of [[-3.56, 2.28, '#4f5f66'], [-1.19, 2.28, '#495861'],
        [1.18, 2.32, '#4c5b5e']] as const) {
        rect('#282e34', u - 0.055, -0.96, width + 0.11, 2.02);
        rect(tint, u, -0.89, width, 1.84);
        rect('#86908c', u + 0.12, -0.83, width - 0.24, 0.09);
        rect('#9b6449', u + 0.12, 0.76, width - 0.24, 0.1);
        for (const v of [-0.66, 0.63]) {
          for (let i = 0.16; i < width; i += 0.39) rect('#b19b81', u + i, v, 0.085, 0.085);
        }
        for (let i = 0.27; i < width - 0.11; i += 0.39) {
          rect('#627079', u + i, -0.41, 0.11, 0.48);
          rect('#3b484e', u + i + 0.075, -0.3, 0.08, 0.48);
        }
      }
    });
  }
  g.restore();
}

export function buildBreakerYard(track: readonly Point[], roadHalf: number, colliders: Collider[]) {
  const yard = new THREE.Group();
  yard.name = 'breaker-yard';
  const hull = new THREE.Group();
  hull.name = 'breaker-hull';
  yard.add(hull);
  type Instance = { matrix: THREE.Matrix4; color: number };
  const items: Instance[] = [], hullItems: Instance[] = [], rounds: Instance[] = [];
  let boxes = items;
  const transform = new THREE.Object3D();
  const axis = new THREE.Vector3(0, 1, 0);
  const a3 = new THREE.Vector3(), b3 = new THREE.Vector3();
  const save = (color: number, batch = boxes) => {
    transform.updateMatrix();
    batch.push({ matrix: transform.matrix.clone(), color });
  };
  const box = (w: number, h: number, d: number, color: number, x: number, y: number, z: number, yaw = 0) => {
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.rotation.set(0, yaw, 0);
    save(color);
  };
  const beam = (a: XYZ, b: XYZ, width: number, color: number) => {
    a3.set(...a); b3.set(...b);
    transform.position.copy(a3).lerp(b3, 0.5);
    b3.sub(a3);
    transform.scale.set(width, b3.length(), width);
    transform.quaternion.setFromUnitVectors(axis, b3.normalize());
    save(color);
  };
  const cylinder = (r: number, h: number, color: number, x: number, y: number, z: number, axle?: number) => {
    transform.position.set(x, y, z);
    transform.scale.set(r * 2, h, r * 2);
    transform.rotation.set(axle === undefined ? 0 : Math.PI / 2, axle ?? 0, 0, 'YXZ');
    save(color, rounds);
  };
  const dist = (x: number, z: number) => Math.min(...track.map((p) => Math.hypot(x - p.x, z - p.z)));
  const reserve = (x: number, z: number, along: number, across: number, turned = false, runoff = 4) => {
    const n = Math.ceil(along / across);
    const segment = along / n;
    const r = Math.hypot(segment, across) / 2;
    const footprint = Array.from({ length: n }, (_, i) => {
      const d = (i + 0.5) * segment - along / 2;
      return { x: x + (turned ? 0 : d), z: z + (turned ? d : 0), r };
    });
    if (footprint.some((p) => dist(p.x, p.z) - p.r < roadHalf + runoff)) return false;
    colliders.push(...footprint);
    return true;
  };

  for (const [x, z, levels, index, turned] of stacks) {
    if (!reserve(x, z, 9.8, 3.65, !!turned)) continue;
    const put = (w: number, h: number, d: number, color: number, u: number, y: number, v: number) =>
      box(w, h, d, color, x + (turned ? v : u), y, z + (turned ? -u : v), turned * Math.PI / 2);
    for (let k = 0; k < levels; k++) {
      const y = k * 2.35 + 1.17;
      const chilled = index === reefer;
      const color = chilled ? (k % 2 ? 0xb2beb4 : 0xd2d0b8) : cargo[(index + k * 2) % cargo.length];
      const shade = new THREE.Color(color).multiplyScalar(0.66).getHex();
      const light = new THREE.Color(color).lerp(new THREE.Color(cream), 0.27).getHex();
      put(9.6, 2.32, 3.45, shade, 0, y, 0);
      put(9.25, 0.13, 3.24, light, 0, y + 1.14, 0);
      for (const side of [-1, 1]) {
        put(9.6, 0.14, 0.14, color, 0, y - 1.08, side * 1.72);
        for (let i = -4.15; i <= 4.2; i += 0.42) put(0.21, 1.96, 0.14, color, i, y, side * 1.75);
        for (const u of [-4.74, 4.74]) put(0.18, 2.32, 0.18, light, u, y, side * 1.72);
        put(1.16, 0.43, 0.06, shade, -2.65, y + 0.45, side * 1.85);
        put(0.78, 0.08, 0.07, cream, -2.72, y + 0.5, side * 1.89);
        put(0.41, 0.06, 0.07, cream, -2.85, y + 0.36, side * 1.89);
        for (const v of [-1.19, -0.49, 0.51, 1.23]) {
          put(0.09, 1.78, 0.065, steel, side * 4.87, y, v);
          put(0.10, 0.1, 0.28, bolt, side * 4.87, y - 0.45, v);
        }
      }
      for (let i = -3.7; i <= 3.8; i += 0.49) put(0.12, 0.08, 2.98, color, i, y + 1.2, 0);
      if (chilled) {
        put(0.18, 1.83, 2.94, 0x8c9b93, -4.85, y + 0.02, 0);
        put(0.22, 0.94, 0.91, dark, -4.94, y + 0.32, -0.76);
        for (let j = -2; j <= 2; j++) put(0.23, 0.052, 0.78, steel, -5.01, y + j * 0.135 + 0.32, -0.76);
        put(0.23, 0.24, 0.40, 0x68a88a, -4.98, y - 0.35, 0.83);
        for (const s of [-1, 1]) put(3.75, 0.26, 0.05, 0x568e8b, 1.25, y - 0.45, s * 1.85);
      }
    }
  }

  const stations = [[-25, 0.6], [-20, 3.6], [-14, 6.9], [-8, 8.9], [-2, 9.7],
    [4, 10], [10, 10], [16, 10], [22, 9.65], [28, 9.1], [32, 8.1], [sternZ, 6]];
  const hullBands = [[0.24, 1.35], [0.59, 2.15], [0.86, 4], [0.98, 6.7], [1, 8.5]];
  const hullPoint = (z: number, breadth: number, k: number, side: number): XYZ =>
    [shipX + side * breadth * hullBands[k][0], hullBands[k][1] + Math.max(0, -z - 14) * 0.11, z];
  const plate = (polygons: XYZ[][], color: number, parent = yard) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(
      polygons.flatMap(([a, b, c, d]) => [...a, ...b, ...c, ...a, ...c, ...d]), 3,
    ));
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }));
    parent.add(mesh);
  };
  boxes = hullItems;
  const panels: XYZ[][][] = [[], [], [], [], []];
  for (const side of [-1, 1]) {
    for (const [i, [z, breadth]] of stations.entries()) {
      const ribs = hullBands.map((_, k) => hullPoint(z, breadth, k, side));
      for (let k = 1; k < ribs.length; k++) beam(ribs[k - 1], ribs[k], 0.3, i < 5 ? 0xbb7951 : dark);
      if (!i) continue;
      const [prevZ, prevBreadth] = stations[i - 1];
      const last = hullBands.map((_, k) => hullPoint(prevZ, prevBreadth, k, side));
      for (const k of [0, 2, 4]) beam(last[k], ribs[k], 0.28, k === 4 ? 0xbc8d65 : dark);
      for (let k = 1; k < ribs.length; k++) {
        const installed = (i >= 6 && !(i === 8 && k >= 3)) || (i >= 3 && k === 1)
          || (i === 2 && k === 4) || (i === 5 && k === 2);
        if (installed) panels[k].push([last[k - 1], ribs[k - 1], ribs[k], last[k]]);
      }
      if (i >= 6 && i !== 8) panels[0].push([last[4], ribs[4], [shipX, ribs[4][1], z], [shipX, last[4][1], prevZ]]);
    }
  }
  for (let k = 0; k < panels.length; k++) plate(panels[k], [0x74827b, rust, 0x923f2e, 0x476568, 0x60817d][k], hull);
  plate(hullBands.slice(1).map((_, i) =>
    [hullPoint(sternZ, 6, i, -1), hullPoint(sternZ, 6, i, 1),
      hullPoint(sternZ, 6, i + 1, 1), hullPoint(sternZ, 6, i + 1, -1)]), 0x476568, hull);
  const bowEnd = 4;
  const bow = stations.filter(([z]) => z <= bowEnd);
  const bowStart = bow[0][0];
  const boxContact = (corners: XZ[], width: number, boxDepth: number) => {
    if (corners.length < 3) return;
    const axes = [[1, 0], [0, 1], ...corners.map(([a, b], i) => {
      const [c, d] = corners[(i + 1) % corners.length];
      const length = Math.hypot(d - b, c - a);
      return [(b - d) / length, (c - a) / length];
    })];
    let contact = { nx: 0, nz: 0, depth: Infinity };
    for (const [ax, az] of axes) {
      const extent = (Math.abs(ax) * width + Math.abs(az) * boxDepth) / 2;
      const projections = corners.map(([a, b]) => a * ax + b * az);
      const forward = extent - Math.min(...projections), backward = extent + Math.max(...projections);
      const depth = Math.min(forward, backward);
      if (depth <= 0) return;
      if (depth < contact.depth) {
        const side = forward < backward ? 1 : -1;
        contact = { nx: ax * side, nz: az * side, depth };
      }
    }
    return contact;
  };
  const bowContact = (x: number, z: number, heading: number, model: THREE.Object3D, steer: number) => {
    if (Math.abs(x - shipX) > 3.5 || Math.abs(z - bowStart) > 3.5) return;
    const cos = Math.cos(heading), sin = Math.sin(heading);
    const { foot, post } = carFootprint(model, steer);
    const supportContact = (points: XZ[], { width, depth }: typeof bowFoot) =>
      boxContact(points.map(([u, v]) =>
        [x - shipX + cos * u + sin * v, z - bowStart - sin * u + cos * v]), width, depth);
    let contact = supportContact(foot, bowFoot);
    for (const part of post) {
      const hit = supportContact(part, bowPost);
      if (hit && (!contact || hit.depth > contact.depth)) contact = hit;
    }
    return contact;
  };
  // Inscribe overlapping circles inside the tapered bow's plan-view outline.
  const bowEdges = bow.slice(1).map(([z, breadth], i) => {
    const [prevZ, prevBreadth] = bow[i];
    const slope = (breadth - prevBreadth) / (z - prevZ);
    return { z, breadth, slope, normalLength: Math.hypot(1, slope) };
  });
  for (let z = bowStart + 0.5; z < bowEnd; z++) {
    const r = Math.min(z - bowStart, ...bowEdges.map(
      (edge) => (edge.breadth + edge.slope * (z - edge.z)) / edge.normalLength,
    ));
    colliders.push({ x: shipX, z, r });
  }
  for (const [z, breadth] of stations) {
    if (z >= bowEnd && z < sternZ) colliders.push({ x: shipX, z, r: Math.min(breadth + 0.55, sternZ - z) });
    box(Math.max(bowFoot.width, breadth * 1.34), bowFoot.height, bowFoot.depth, rust, shipX, bowFoot.y, z);
    box(Math.max(bowPost.width, breadth * 0.46), bowPost.height, bowPost.depth, steel, shipX, bowPost.y, z);
    if (z <= 4) {
      const left = hullPoint(z, breadth, 4, -1), right = hullPoint(z, breadth, 4, 1);
      beam(left, right, 0.26, 0xbe865e);
      beam([shipX, 1.5, z], left, 0.18, rust);
      beam([shipX, 1.5, z], right, 0.18, rust);
    }
  }
  for (const x of [-4, -2, 0, 2, 4]) colliders.push({ x: shipX + x, z: sternZ - 2, r: 2 });
  box(0.42, 0.38, sternZ - bowStart, rust, shipX, 1.64, (sternZ + bowStart) / 2);
  box(10, 2.05, 6.6, cream, shipX, 9.55, 24);
  box(11.2, 1.12, 5.65, cream, shipX, 11.0, 24.5);
  box(11.35, 0.36, 5.85, dark, shipX, 11.7, 24.5);
  for (let x = -4.7; x <= 4.8; x += 1.15) box(0.88, 0.56, 0.11, 0x2d424b, shipX + x, 11.02, 21.61);
  for (const side of [-1, 1]) for (let z = 22.2; z < 27.5; z += 0.83) {
    box(0.07, 0.52, 0.57, dark, shipX + side * 5.63, 11.02, z);
  }
  box(2.3, 2.5, 1.75, rust, shipX, 12.85, 26.4);
  box(2.5, 0.56, 1.9, dark, shipX, 14.0, 26.4);
  box(0.2, 2.8, 0.2, steel, shipX + 2.6, 12.5, 22.3);
  box(1.8, 0.15, 0.2, cream, shipX + 2.6, 13.6, 22.3);
  for (const z of [7, 12, 17]) {
    box(12.8, 0.37, 3.5, steel, shipX, 8.66, z);
    box(12.3, 0.14, 3.05, dark, shipX, 8.92, z);
    for (const x of [-5.4, 0, 5.4]) box(0.22, 0.06, 2.8, cream, shipX + x, 9.02, z);
  }
  boxes = items;
  const dockWall: Point[] = [{ x: 64, z: -18 }, { x: 70, z: -10 }, { x: 72, z: -4 },
    { x: 73, z: 5 }, { x: 73, z: 15 },
    { x: 71, z: 23 }, { x: 66, z: 31 }, { x: 60, z: 37 }, { x: 50, z: 41 }];
  for (let i = 1; i < dockWall.length; i++) {
    const a = dockWall[i - 1], b = dockWall[i];
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const yaw = Math.atan2(a.z - b.z, b.x - a.x);
    const count = Math.ceil(length / 1.55), step = length / count;
    for (let j = 0; j < count; j++) {
      const t = (j + 0.5) / count, x = THREE.MathUtils.lerp(a.x, b.x, t), z = THREE.MathUtils.lerp(a.z, b.z, t);
      const r = Math.hypot(step, 0.86) / 2;
      if (dist(x, z) < roadHalf + r + 2) continue;
      colliders.push({ x, z, r });
      box(step - 0.025, 0.58, 0.8, 0x505c59, x, 0.29, z, yaw);
      box(step - 0.025, 0.16, 0.86, 0xb4a185, x, 0.65, z, yaw);
      box(step * 0.30, 0.08, 0.87, amber, x, 0.75, z, yaw);
      if (j !== 1) continue;
      cylinder(0.29, 0.54, dark, x, 1, z);
      cylinder(0.42, 0.13, rust, x, 1.31, z);
    }
  }
  const welds = [[62.3, 3.35, -14], [68.9, 3.35, 5], [68.9, 3.35, 19], [57, 3.35, 37.4]] as const;
  for (const [x, y, z] of welds) {
    const stern = z > sternZ;
    const w = stern ? 3.65 : 1.65, d = stern ? 1.65 : 3.65;
    if (!reserve(x, z, w, d, !stern, 2)) continue;
    box(w, 0.20, d, 0x977956, x, y - 1.4, z);
    for (const u of [-1, 1]) for (const v of [-1, 1]) {
      const px = x + u * (w / 2 - 0.13), pz = z + v * (d / 2 - 0.13);
      box(0.17, y - 0.48, 0.17, steel, px, (y - 0.48) / 2, pz);
      if (v < 0) beam([px, 0.18, pz], [px, y - 1.48, z + d / 2 - 0.13], 0.11, steel);
    }
    box(0.47, 0.48, 0.42, dark, x, y - 0.72, z);
    box(0.41, 0.40, 0.36, 0xb9a15f, x, y - 0.29, z);
    box(0.34, 0.32, 0.35, 0x395965, x - 0.26, y - 0.04, z);
    box(0.60, 0.76, 0.48, rust, x + (stern ? 1.05 : 0), y - 0.96, z + (stern ? 0 : 0.96));
  }

  const crane = (x: number, z: number, span: number, top: number) => {
    const l = x - span / 2, r = x + span / 2;
    for (const leg of [l, r]) {
      for (const end of [-1, 1]) {
        box(1.1, 0.58, 1.6, dark, leg, 0.29, z + end * 2.2);
        beam([leg, 0.55, z + end * 2.2], [leg, top - 0.6, z + end * 0.7], 0.63, amber);
        box(0.86, 0.22, 0.86, bolt, leg, 1.2, z + end * 2.12);
      }
      box(0.68, 0.45, 3.6, rust, leg, top * 0.48, z);
      reserve(leg, z, 6, 1.6, true);
    }
    for (const side of [-1, 1]) {
      const zz = z + side * 0.72;
      box(span + 3.4, 0.44, 0.48, amber, x, top, zz);
      box(span + 3.4, 0.25, 0.28, rust, x, top - 1.58, zz);
      const n = Math.ceil(span / 2.9);
      for (let i = 0; i < n; i++) {
        const a = l - 1.4 + (span + 2.8) * i / n;
        const b = l - 1.4 + (span + 2.8) * (i + 1) / n;
        beam([a, top - 1.54, zz], [b, top - 0.1, zz], 0.17, amber);
        box(0.19, 1.45, 0.21, amber, a, top - 0.8, zz);
      }
    }
    const trolley = x - span * 0.24;
    box(1.95, 0.5, 1.72, dark, trolley, top - 1.8, z);
    box(1.15, 1.22, 0.82, cream, trolley + 1.45, top - 2.36, z + 0.9);
    box(0.75, 0.59, 0.07, 0x42606a, trolley + 1.45, top - 2.25, z + 1.34);
    for (const d of [-0.55, 0.55]) beam([trolley + d, top - 2.05, z], [trolley + d, top - 5.1, z], 0.045, dark);
    box(1.8, 0.27, 0.52, rust, trolley, top - 5.15, z);
  };
  crane(56, 18, 32, 16);
  crane(-22, -69, 33, 12.8);
  crane(27, -73, 29, 11.5);
  crane(weaveCrane.x, weaveCrane.z, weaveCrane.span, weaveCrane.top);

  const floodlight = (x: number, z: number, yaw: number) => {
    if (!reserve(x, z, 1.15, 1.15)) return;
    box(0.82, 0.44, 0.82, bolt, x, 0.22, z);
    box(0.23, 6.85, 0.23, steel, x, 3.42, z);
    box(1.14, 0.17, 0.23, dark, x, 6.48, z, yaw);
    for (const d of [-0.39, 0.39]) {
      const u = x + Math.cos(yaw) * d, v = z - Math.sin(yaw) * d;
      box(0.62, 0.31, 0.33, bolt, u, 6.71, v, yaw);
      box(0.53, 0.22, 0.04, 0xffe4a7, u + 0.18 * Math.sin(yaw), 6.71, v + 0.18 * Math.cos(yaw), yaw);
    }
  };
  for (const [x, z, yaw] of [[-74, -42, 1], [-40, -60, 0], [14, -64, 0], [31, -26, 3],
    [69, -30, 0.4], [88, 24, -1], [68, 52, 3], [28, 44, 3], [-48, 29, 1.5], [-74, 23, 1.5],
    [-96, -47, 1.5], [-80, -14, 1.5], [-90, 53, 1], [-63, 66, 3], [-5, 73, 3],
    [41, 68, 3], [93, -57, -1], [96, 47, -1], [19, 18, 0], [-13, 31, 3]]) {
    floodlight(x, z, yaw);
  }
  const warehouse = (x: number, z: number, w: number, d: number, wall: number) => {
    if (!reserve(x, z, w + 1, d + 1)) return;
    box(w, 3.8, d, wall, x, 1.9, z);
    box(w + 0.5, 0.45, d + 0.36, dark, x, 3.9, z);
    box(w + 0.5, 0.14, 0.31, 0xb5a789, x, 4.15, z + d / 2);
    for (const s of [-1, 1]) {
      box(w, 0.19, 0.08, cream, x, 3.68, z + s * (d / 2 + 0.03));
      for (let u = -w / 2 + 1; u < w / 2; u += 2.6) {
        box(1.48, 0.54, 0.08, 0x344951, x + u, 2.93, z + s * (d / 2 + 0.06));
        box(1.26, 0.09, 0.10, 0x718989, x + u, 3.11, z + s * (d / 2 + 0.09));
      }
    }
    for (let u = -w / 2 + 1.2; u < w / 2; u += 1.25) {
      box(0.10, 0.07, d - 0.25, 0x546163, x + u, 4.17, z);
    }
    for (const u of [-w * 0.23, w * 0.23]) {
      box(3.25, 2.22, 0.18, dark, x + u, 1.11, z + d / 2);
      for (let y = 0.14; y < 2.22; y += 0.18) box(3.02, 0.07, 0.19, steel, x + u, y, z + d / 2);
      box(3.12, 0.32, 1.33, steel, x + u, 4.22, z - d * 0.18);
      box(2.93, 0.09, 1.15, 0x759290, x + u, 4.41, z - d * 0.18);
    }
    box(1.27, 2.3, 1.27, steel, x + w * 0.34, 4.31, z - d * 0.25);
    box(1.51, 0.18, 1.51, dark, x + w * 0.34, 5.47, z - d * 0.25);
  };
  warehouse(-30, -7, 25, 13, 0x9b765d);
  warehouse(7, -13, 20, 12, 0x7a8780);
  warehouse(69, -48, 16, 8, 0x94775e);
  warehouse(-81, 40, 12, 11, 0x80786d);

  const rig = (x: number, z: number, yaw: number) => {
    const at = (u: number, y: number, v: number): XYZ =>
      [x + Math.cos(yaw) * u + Math.sin(yaw) * v, y, z - Math.sin(yaw) * u + Math.cos(yaw) * v];
    return {
      put: (w: number, h: number, d: number, color: number, u: number, y: number, v: number) =>
        box(w, h, d, color, ...at(u, y, v), yaw),
      strut: (a: XYZ, b: XYZ, width: number, color: number) => beam(at(...a), at(...b), width, color),
      wheel: (u: number, v: number, r: number) => {
        cylinder(r, 0.25, bolt, ...at(u, r, v), yaw);
        cylinder(r * 0.46, 0.29, steel, ...at(u, r, v), yaw);
      },
    };
  };
  for (const [x, z, yaw] of [[-5, -28, 0], [35, -25, 0], [72, -37, -0.4], [91, 19, 1.5],
    [45, 37, 0], [-45, 32, 1.4], [-49, -23, 1], [12, 36, 0], [-72, -12, 1.5]]) {
    if (!reserve(x, z, 3.6, 3.6, false, 2.6)) continue;
    const { put, wheel } = rig(x, z, yaw);
    put(1.9, 0.40, 1.18, amber, -0.21, 0.53, 0);
    put(0.79, 0.42, 0.85, dark, -0.34, 0.93, 0);
    put(1.0, 0.17, 1.00, amber, -0.31, 1.71, 0);
    for (const v of [-0.48, 0.48]) {
      for (const u of [-0.77, 0.17]) put(0.08, 0.83, 0.08, bolt, u, 1.27, v);
      put(0.15, 1.35, 0.12, steel, 0.76, 0.86, v * 0.78);
      put(1.08, 0.085, 0.13, steel, 1.25, 0.21, v * 0.78);
      for (const u of [-0.75, 0.55]) wheel(u, v * 1.25, 0.28);
    }
  }
  for (const [x, z, turned] of [[-80, -26, 1], [24, 17, 0], [82, 55, 1], [3, 66, 0]]) {
    if (!reserve(x, z, 8.3, 5.2, !!turned)) continue;
    const { put, strut, wheel } = rig(x, z, turned * Math.PI / 2);
    for (const v of [-2, 2]) {
      put(6.6, 0.74, 0.62, amber, 0, 0.97, v);
      put(6.6, 0.45, 0.5, amber, 0, 5.7, v);
      for (const u of [-2.75, 2.75]) {
        put(0.48, 5, 0.52, amber, u, 3.16, v);
        wheel(u, v, 0.54);
        strut([u * 0.65, 5.46, v], [u, 4.3, v], 0.19, rust);
      }
    }
    put(0.56, 0.34, 4.9, amber, 2.42, 5.51, 0);
    put(0.56, 0.34, 4.9, amber, -2.42, 5.51, 0);
    put(1.41, 1.23, 1.34, cream, 1.56, 4.63, 1.9);
    put(0.78, 0.62, 0.07, dark, 1.56, 4.82, 2.59);
    for (const v of [-1.1, 1.1]) strut([0, 5.72, v], [0, 3.6, v], 0.10, steel);
    put(1.1, 0.28, 2.64, rust, 0, 3.6, 0);
  }
  for (const [x, z, turned] of [[-10, 13, 0], [89, -25, 1], [38, 66, 0]]) {
    if (!reserve(x, z, 7.4, 3.35, !!turned)) continue;
    const { put, strut, wheel } = rig(x, z, turned * Math.PI / 2);
    put(4.55, 0.71, 2.4, amber, -0.8, 0.95, 0);
    put(1.05, 0.88, 1.02, dark, -0.85, 1.69, -0.83);
    put(1.19, 0.15, 1.12, amber, -0.85, 2.15, -0.83);
    put(0.72, 0.79, 2.23, rust, -3.02, 0.98, 0);
    for (const v of [-1.19, 1.19]) for (const u of [-2.25, 0.93]) wheel(u, v, 0.58);
    strut([-1.91, 1.5, 0.29], [2.81, 3.55, 0.29], 0.48, amber);
    strut([-0.89, 1.25, 0.29], [1.84, 3.12, 0.29], 0.24, steel);
    put(0.54, 0.21, 2.87, rust, 2.87, 3.54, 0.22);
    for (const v of [-0.98, 1.43]) put(0.2, 0.46, 0.2, dark, 2.89, 3.29, v);
  }
  for (const [x, z, turned, tint] of [[-81, 55, 1, cargo[1]], [-76, 35, 1, cargo[0]],
    [13, 29, 0, cargo[3]], [-22, 61, 0, cream], [20, 69, 0, cargo[1]], [92, 55, 1, cargo[0]],
    [65, 61, 0, cargo[3]], [80, -55, 0, cargo[2]], [5, -58, 0, cargo[1]]]) {
    if (!reserve(x, z, 12.4, 3.15, !!turned, 3.5)) continue;
    const { put, wheel } = rig(x, z, turned * Math.PI / 2);
    put(11.7, 0.35, 2.55, dark, 0, 0.80, 0);
    put(2.54, 2.31, 2.65, cream, 4.55, 1.71, 0);
    put(0.09, 0.64, 2.24, 0x3b505a, 5.86, 2.20, 0);
    put(0.08, 0.25, 2.32, steel, 5.87, 1.29, 0);
    put(7.83, 2.65, 2.75, tint, -1.52, 2.33, 0);
    put(7.72, 0.10, 2.72, cream, -1.52, 3.68, 0);
    for (const v of [-1.34, 1.34]) {
      put(1.22, 0.62, 0.09, 0x3b505a, 5.03, 2.20, v);
      put(7.60, 0.13, 0.14, cream, -1.52, 1.16, v);
      for (const u of [-4.85, -3.90, -2.95, 2.96, 5.08]) wheel(u, v * 0.92, 0.49);
      for (let u = -5.05; u < 2.35; u += 0.72) put(0.08, 2.32, 0.08, tint, u, 2.33, v * 1.04);
    }
  }
  for (const [x, z] of [[31, -14], [34, -6], [33, 27], [34, 31], [23, 32], [-37, -23], [-34, -22], [-15, 32]]) {
    if (!reserve(x, z, 2.0, 1.45)) continue;
    box(1.8, 0.17, 1.3, 0x7d5b3e, x, 0.085, z);
    for (let k = -1; k <= 1; k++) {
      box(0.45, 1.05, 0.46, k ? rust : steel, x + 0.52 * k, 0.69, z);
      for (const y of [0.35, 0.94]) box(0.49, 0.09, 0.5, bolt, x + 0.52 * k, y, z);
    }
  }
  for (const [x, z, levels] of [[-48, 15, 3], [-39, -25, 2], [-16, -50, 3], [-4, -31, 3], [22, -34, 2],
    [29, -20, 3], [49, -27, 2], [75, -34, 3], [76, 51, 2], [50, 64, 3], [-6, 44, 2], [36, 28, 3],
    [-83, -7, 3], [-81, 18, 2], [-11, 64, 2]]) {
    if (!reserve(x, z, 2.2, 1.7, false, 2.5)) continue;
    for (let k = 0; k < levels; k++) {
      const u = x + (k % 2) * 0.14, y = k * 0.18;
      for (const a of [-0.65, 0, 0.65]) box(0.25, 0.14, 1.21, 0x775e45, u + a, y + 0.07, z);
      for (const b of [-0.52, -0.26, 0, 0.26, 0.52]) box(1.67, 0.055, 0.16, 0xae865a, u, y + 0.15, z + b);
    }
  }
  for (const [x, z] of [[-46, -27], [-20, -53], [32, -28], [44, -23], [77, -28], [91, -8], [80, 48],
    [56, 38], [42, 27], [36, 34], [14, 17], [-8, 23], [-37, 9], [-86, -45], [-82, 25], [-57, 66], [-6, 69]]) {
    if (!reserve(x, z, 1.6, 1.6, false, 2.35)) continue;
    cylinder(0.68, 0.95, bolt, x, 0.53, z);
    for (let y = 0.19; y < 0.99; y += 0.135) cylinder(0.68, 0.054, 0x444748, x, y, z);
    for (const y of [0.08, 1.04]) cylinder(0.77, 0.15, 0xb3905d, x, y, z);
    cylinder(0.19, 0.06, dark, x, 1.14, z);
  }
  const fence = (x: number, z: number, span: number, turned: number) => {
    if (!reserve(x, z, span, 0.72, !!turned, 4.4)) return;
    const { put, strut } = rig(x, z, turned * Math.PI / 2);
    const panels = Math.ceil(span / 3), step = span / panels;
    for (const y of [0.38, 1.21, 2.08]) put(span, 0.08, 0.075, steel, 0, y, 0);
    for (let i = 0; i <= panels; i++) {
      const u = i * step - span / 2;
      put(0.15, 2.2, 0.15, dark, u, 1.12, 0);
      put(0.31, 0.17, 0.31, steel, u, 0.085, 0);
      if (i === panels) continue;
      for (let d = 0.24; d < step - 0.1; d += 0.24) put(0.025, 1.69, 0.022, 0x778582, u + d, 1.22, 0);
      strut([u, 0.4, 0], [u + step, 2.08, 0], 0.031, dark);
    }
  };
  fence(-96, -17, 47, 1);
  fence(-96, 23, 22, 1);
  fence(-35, 77, 48, 0);
  fence(22, 77, 45, 0);
  fence(97, -39, 30, 1);
  fence(97, 26, 31, 1);
  fence(8, 3.5, 24, 0);
  fence(-44, 24, 17, 1);

  for (let x = -91; x < 94; x += 6.4) {
    if (!reserve(x, -78.9, 1.3, 1.3)) continue;
    cylinder(0.53, 0.15, 0x7d796c, x, 0.08, -78.9);
    cylinder(0.29, 0.68, bolt, x, 0.42, -78.9);
    cylinder(0.39, 0.17, rust, x, 0.77, -78.9);
    box(0.95, 0.15, 0.23, amber, x, 0.74, -78.9);
  }
  const tugX = 2, tugZ = -86.4;
  reserve(tugX, tugZ, 12, 4.4);
  const tugEdge: [number, number][] = [[-5.5, -1.27], [-4.2, -2.04], [3.3, -2.04], [5.95, -0.67],
    [5.95, 0.67], [3.3, 2.04], [-4.2, 2.04], [-5.5, 1.27]];
  const tugPoint = (i: number, y: number, scale: number): XYZ => {
    const [u, v] = tugEdge[i % tugEdge.length];
    return [tugX + u * scale, y, tugZ + v * scale];
  };
  plate(tugEdge.map((_, i) => [tugPoint(i, 0.02, 0.86), tugPoint(i + 1, 0.02, 0.86),
    tugPoint(i + 1, 0.88, 1), tugPoint(i, 0.88, 1)]), dark);
  plate(tugEdge.map((_, i) => [tugPoint(i, 0.89, 1), tugPoint(i + 1, 0.89, 1),
    [tugX + 0.04, 0.89, tugZ], [tugX, 0.89, tugZ]]), 0x895444);
  for (let i = 0; i < tugEdge.length; i++) beam(tugPoint(i, 0.92, 1), tugPoint(i + 1, 0.92, 1), 0.14, cream);
  box(3.3, 1.60, 2.75, cream, tugX + 0.87, 1.69, tugZ);
  box(2.81, 0.61, 2.89, 0x385058, tugX + 1.13, 2.35, tugZ);
  box(3.08, 0.18, 2.97, 0xc3bda0, tugX + 1.10, 2.69, tugZ);
  cylinder(0.36, 1.30, rust, tugX - 1.72, 1.64, tugZ - 0.71);
  cylinder(0.43, 0.19, bolt, tugX - 1.72, 2.28, tugZ - 0.71);
  box(0.09, 1.42, 0.09, cream, tugX + 1.6, 3.36, tugZ);
  box(1.16, 0.08, 0.08, dark, tugX + 1.6, 3.7, tugZ);
  for (const dx of [-3.43, -1.3, 1.4, 3.35]) {
    cylinder(0.34, 0.27, bolt, tugX + dx, 0.63, tugZ + 2, 0);
  }
  for (const [x, post] of [[-3.6, -7.8], [4.6, 5]]) beam([tugX + x, 1.06, tugZ + 1.15], [post, 0.75, -78.9], 0.07, cream);

  const label = (text: string, width: number, height: number, x: number, y: number, z: number, yaw: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = 192;
    canvas.height = 48;
    const g = canvas.getContext('2d')!;
    g.fillStyle = '#decbb0';
    g.font = 'bold 39px monospace';
    g.textAlign = 'center';
    g.fillText(text, 96, 39);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.magFilter = map.minFilter = THREE.NearestFilter;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height),
      new THREE.MeshLambertMaterial({ map, alphaTest: 0.45 }));
    mesh.position.set(x, y, z);
    mesh.rotation.y = yaw;
    hull.add(mesh);
  };
  label('B-17', 5.8, 1.55, 66.84, 5.4, 10, Math.PI / 2);
  label('B-17', 5.8, 1.55, 47.16, 5.4, 10, -Math.PI / 2);
  label('B-17', 8.2, 2.14, shipX, 5.9, sternZ + 0.04, 0);

  const rail = trackFrame(track, railGate);
  const beacons: THREE.MeshBasicMaterial[] = [];
  for (const side of [-1, 1]) {
    const offset = side * 7.35;
    const x = rail.x + Math.cos(rail.angle) * offset, z = rail.z + Math.sin(rail.angle) * offset;
    if (!reserve(x, z, 1, 1, false, 1.8)) continue;
    box(0.58, 0.2, 0.58, dark, x, 0.1, z);
    box(0.155, 2.72, 0.16, steel, x, 1.4, z);
    for (let y = 0.45; y < 1.72; y += 0.36) box(0.17, 0.15, 0.18, rust, x, y, z);
    for (const flip of [-1, 1]) {
      beam([x - 0.55, 2.86 + flip * 0.34, z], [x + 0.55, 2.86 - flip * 0.34, z], 0.15, cream);
    }
    const bulb = new THREE.MeshBasicMaterial({ color: amber });
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.27, 0.31), bulb);
    lens.position.set(x, 2.37, z);
    yard.add(lens);
    beacons.push(bulb);
  }
  for (const [x, z] of [[64, -42], [67, -41], [70, -39], [80, 46], [83, 43], [86, 40]]) {
    if (!reserve(x, z, 1.6, 1.6, false, 2.4)) continue;
    for (const y of [0.25, 0.66]) {
      cylinder(0.72, 0.39, dark, x, y, z);
      cylinder(0.35, 0.41, bolt, x, y, z);
      for (let j = 0; j < 10; j++) {
        const a = j * Math.PI / 5;
        box(0.12, 0.28, 0.10, 0x465058, x + 0.7 * Math.cos(a), y, z + 0.7 * Math.sin(a), -a);
      }
    }
  }
  for (const [x, z] of [[58, -24], [63, -21], [70, 22], [66, 33]]) {
    if (!reserve(x, z, 2.7, 2.4, false, 2.3)) continue;
    const { put } = rig(x, z, (x + z) * 0.13);
    for (const u of [-0.82, 0.82]) put(0.17, 0.28, 1.8, steel, u, 0.14, 0);
    put(2.45, 0.15, 1.6, 0x9e5440, 0, 0.31, 0);
    for (const v of [-0.53, 0, 0.53]) put(2.43, 0.05, 0.08, rust, 0, 0.4, v);
  }

  const material = new THREE.MeshLambertMaterial();
  const color = new THREE.Color();
  const batch = (geometry: THREE.BufferGeometry, instances: Instance[], parent = yard) => {
    const mesh = new THREE.InstancedMesh(geometry, material, instances.length);
    instances.forEach((item, i) => {
      mesh.setMatrixAt(i, item.matrix);
      mesh.setColorAt(i, color.setHex(item.color));
    });
    parent.add(mesh);
  };
  const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
  batch(boxGeometry, items);
  batch(boxGeometry, hullItems, hull);
  batch(new THREE.CylinderGeometry(0.5, 0.5, 1, 10), rounds);
  const actor = (name: string, x: number, y: number, z: number) => {
    const group = new THREE.Group();
    group.name = name;
    group.position.set(x, y, z);
    yard.add(group);
    return group;
  };
  const actorParts = new Map<THREE.Group, Instance[]>();
  const actorBox = (parent: THREE.Group, w: number, h: number, d: number,
    color: number, x: number, y: number, z: number) => {
    const parts = actorParts.get(parent) ?? [];
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.rotation.set(0, 0, 0);
    save(color, parts);
    actorParts.set(parent, parts);
  };
  const load = actor('breaker-swing-load', weaveCrane.x, weaveCrane.top - 1, weaveCrane.z);
  for (const u of [-1.55, 1.55]) actorBox(load, 0.046, 3.35, 0.046, bolt, u, -1.69, 0);
  actorBox(load, 4.8, 0.21, 1.85, amber, 0, -3.36, 0);
  actorBox(load, 4.7, 1.66, 1.89, 0x3f7e86, 0, -4.3, 0);
  for (let u = -2.18; u < 2.35; u += 0.29) {
    actorBox(load, 0.09, 1.52, 1.95, 0x578f93, u, -4.29, 0);
  }
  for (const y of [-3.54, -5.08]) actorBox(load, 4.75, 0.14, 1.98, 0x34616b, 0, y, 0);
  const hook = actor('breaker-hull-hook', 70, 14.2, 18);
  actorBox(hook, 0.095, 5.35, 0.095, dark, 0, -2.67, 0);
  actorBox(hook, 0.7, 0.43, 0.34, amber, 0, -5.31, 0);
  const hookMesh = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.095, 4, 9, Math.PI * 1.55),
    new THREE.MeshLambertMaterial({ color: dark }));
  hookMesh.position.set(0, -5.78, 0);
  hookMesh.rotation.z = 1.55;
  hook.add(hookMesh);

  const carrier = actor('breaker-service-carrier', 93, 0, -15);
  for (const x of [-1.03, 1.03]) {
    actorBox(carrier, 0.32, 0.38, 3.7, rust, x, 0.62, 0);
    actorBox(carrier, 0.30, 0.24, 3.5, amber, x, 3.82, 0);
    for (const z of [-1.27, 1.27]) {
      actorBox(carrier, 0.27, 3.16, 0.29, amber, x, 2.05, z);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.3, 0.32, 10),
        new THREE.MeshLambertMaterial({ color: bolt }));
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.4, z);
      carrier.add(wheel);
    }
  }
  for (const z of [-1.33, 1.33]) actorBox(carrier, 2.6, 0.26, 0.29, amber, 0, 3.78, z);
  actorBox(carrier, 0.72, 0.74, 0.83, steel, 0.8, 3.35, -1.22);
  actorBox(carrier, 0.64, 0.42, 0.88, 0x304f59, 0.8, 3.42, -1.22);
  actorBox(carrier, 1.5, 1.45, 2.64, cargo[0], 0, 1.44, 0);
  for (let z = -1.2; z < 1.3; z += 0.26) actorBox(carrier, 1.56, 1.35, 0.08, rust, 0, 1.44, z);
  const actorGeometry = new THREE.BoxGeometry(1, 1, 1);
  for (const [parent, parts] of actorParts) {
    const mesh = new THREE.InstancedMesh(actorGeometry, material, parts.length);
    parts.forEach((part, i) => {
      mesh.setMatrixAt(i, part.matrix);
      mesh.setColorAt(i, color.setHex(part.color));
    });
    parent.add(mesh);
  }

  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = glowCanvas.height = 16;
  const glowContext = glowCanvas.getContext('2d')!;
  const glowFade = glowContext.createRadialGradient(8, 8, 0, 8, 8, 8);
  glowFade.addColorStop(0, '#fff');
  glowFade.addColorStop(0.4, 'rgba(255,255,255,0.66)');
  glowFade.addColorStop(1, 'rgba(255,255,255,0)');
  glowContext.fillStyle = glowFade;
  glowContext.fillRect(0, 0, 16, 16);
  const glow = new THREE.CanvasTexture(glowCanvas);
  const particles = (name: string, count: number, size: number, color: number, opacity: number, map: THREE.Texture | null = null) => {
    const geometry = new THREE.BufferGeometry();
    const position = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
    position.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('position', position);
    const cloud = new THREE.Points(geometry, new THREE.PointsMaterial({ size, color, opacity, map,
      transparent: true, depthWrite: false, toneMapped: false }));
    cloud.name = name;
    cloud.frustumCulled = false;
    yard.add(cloud);
    return { cloud, position };
  };
  const sparkCount = 13;
  const sparks = particles('breaker-welding-sparks', sparkCount * welds.length, 2, 0xffae49, 0.94);
  const arcs = particles('breaker-welding-arcs', welds.length, 10, 0xc1f8ff, 0.95, glow);
  const steam = particles('breaker-stack-steam', 14, 17, 0xb4c9c8, 0.23, glow);
  const update = (time: number) => {
    load.position.x = weaveCrane.x + Math.sin(time * 0.47) * 2.1;
    load.rotation.z = Math.sin(time * 1.24) * 0.11;
    hook.rotation.z = Math.sin(time * 1.42) * 0.12;
    hook.rotation.x = Math.sin(time * 1.21) * 0.09;
    carrier.position.z = -14 + Math.sin(time * 0.31) * 5;
    for (const [i, bulb] of beacons.entries()) {
      bulb.color.setHex((Math.floor(time * 2.8) + i) % 2 ? 0xffce64 : 0x9b4b25);
    }
    for (const [i, [x, y, z]] of welds.entries()) {
      const phase = (time + i * 0.19) % 1.34;
      const active = phase < 0.92;
      arcs.position.setXYZ(i, x, active && Math.sin(time * 73 + i) > -0.31 ? y : -5, z);
      for (let j = 0; j < sparkCount; j++) {
        const age = (phase * 2.2 + j / sparkCount) % 1;
        const spread = Math.sin(j * 2.4) * age;
        const fall = age * (0.5 + (j % 4) * 0.32);
        const stern = z > sternZ;
        sparks.position.setXYZ(i * sparkCount + j, x + (stern ? spread * 1.2 : fall),
          active ? y + age * (0.65 + (j % 3) * 0.28) - age * age * 1.72 : -5, z + (stern ? fall : spread * 1.2));
      }
    }
    for (let i = 0; i < steam.position.count; i++) {
      const age = (time * 0.37 + i / steam.position.count) % 1;
      steam.position.setXYZ(i, shipX + age * 4.2 + Math.sin(i * 1.7) * age,
        14.34 + age * 3.9, 26.4 + age * (1.4 + Math.cos(i * 1.2) * 1.9));
    }
    sparks.position.needsUpdate = arcs.position.needsUpdate = steam.position.needsUpdate = true;
  };
  update(0);
  return { group: yard, update, bowContact };
}
