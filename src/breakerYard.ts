import * as THREE from 'three';
import type { Collider } from './world';

type Point = { x: number; z: number };
type XYZ = [number, number, number];

const amber = 0xe8a545, dark = 0x2b3940, steel = 0x627178, rust = 0xa64c36;
const cream = 0xd8ceb0, bolt = 0x343b40;
const shipX = 57;
const cargo = [0xb0523d, 0x428880, 0xd09b49, 0x465c80, 0x9b6148];
const stacks: [number, number, number, number, number][] = [
  [-72, -33, 2, 0, 1], [-53, -58, 2, 1, 0], [-38, -63, 3, 0, 0],
  [-25, -60, 2, 2, 0], [-9, -56, 3, 3, 0], [4, -66, 2, 0, 0],
  [17, -66, 3, 1, 0], [29, -57, 2, 2, 0], [41, -53, 2, 0, 0],
  [-41, -33, 2, 3, 0], [-27, -28, 2, 1, 0], [-12, -27, 3, 0, 0],
  [1, -34, 2, 2, 0], [14, -33, 2, 3, 0], [27, -25, 3, 1, 0],
  [-45, -17, 2, 0, 1], [-44, -3, 2, 2, 1], [-78, 8, 3, 1, 1],
  [-32, 35, 2, 3, 0], [-19, 34, 2, 0, 0], [-5, 36, 2, 1, 0],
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
      rect(['#757974', '#6b716e', '#707571', '#666e6b'][tone], x, z, 7.94, 7.94);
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
  for (const z of [-73, -69, 9, 22, 33]) {
    const x0 = z < 0 ? -83 : -18, x1 = z < 0 ? 61 : 75;
    rect('#524d42', x0, z - 0.24, x1 - x0, 0.48);
    for (let x = x0; x < x1; x += 1.5) rect('#a29c84', x, z - 0.43, 0.16, 0.86);
    for (const side of [-1, 1]) rect('#343d43', x0, z + side * 0.18, x1 - x0, 0.09);
  }
  for (const [x, z, w, d] of [[41, -31, 33, 68], [-54, -67, 96, 8], [-47, -36, 70, 11], [-37, 31, 39, 9]]) {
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
  for (const [x, z, n] of [[-41, 14, 7], [-2, 25, 10], [61, -43, 5], [89, -12, 4], [79, 46, 4]]) {
    rect('#515d5c', x, z, n * 2.8, 5.3);
    rect('#bbb196', x, z, n * 2.8, 0.12);
    for (let i = 0; i <= n; i++) rect('#bbb196', x + i * 2.8, z, 0.12, 4.6);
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
  g.restore();
}

export function buildBreakerYard(track: readonly Point[], roadHalf: number, colliders: Collider[]) {
  const yard = new THREE.Group();
  yard.name = 'breaker-yard';
  const items: { matrix: THREE.Matrix4; color: number }[] = [];
  const transform = new THREE.Object3D();
  const axis = new THREE.Vector3(0, 1, 0);
  const a3 = new THREE.Vector3(), b3 = new THREE.Vector3();
  const save = (color: number) => {
    transform.updateMatrix();
    items.push({ matrix: transform.matrix.clone(), color });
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
      const color = cargo[(index + k * 2) % cargo.length];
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
    }
  }

  const stations = [[-25, 0.6], [-20, 3.6], [-14, 6.9], [-8, 8.9], [-2, 9.7],
    [4, 10], [10, 10], [16, 10], [22, 9.65], [28, 8.45], [32, 5.7]];
  const hullBands = [[0.24, 1.35], [0.59, 2.15], [0.86, 4], [0.98, 6.7], [1, 8.5]];
  const hullPoint = (z: number, breadth: number, k: number, side: number): XYZ =>
    [shipX + side * breadth * hullBands[k][0], hullBands[k][1] + Math.max(0, -z - 14) * 0.11, z];
  const plate = (polygons: XYZ[][], color: number) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(
      polygons.flatMap(([a, b, c, d]) => [...a, ...b, ...c, ...a, ...c, ...d]), 3,
    ));
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }));
    yard.add(mesh);
  };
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
        const installed = i >= 6 || (i >= 3 && k === 1) || (i === 2 && k === 4) || (i === 5 && k === 2);
        if (installed) panels[k].push([last[k - 1], ribs[k - 1], ribs[k], last[k]]);
      }
      if (i >= 6) panels[0].push([last[4], ribs[4], [shipX, ribs[4][1], z], [shipX, last[4][1], prevZ]]);
    }
  }
  for (let k = 0; k < panels.length; k++) plate(panels[k], [0x687266, rust, 0x843e32, 0x3e565a, 0x526866][k]);
  plate(hullBands.slice(1).map((_, i) =>
    [hullPoint(32, 5.7, i, -1), hullPoint(32, 5.7, i, 1), hullPoint(32, 5.7, i + 1, 1), hullPoint(32, 5.7, i + 1, -1)]), dark);
  for (const [z, breadth] of stations) {
    const r = breadth + 0.55;
    colliders.push({ x: shipX, z, r });
    box(Math.max(1.8, breadth * 1.34), 0.33, 0.75, rust, shipX, 0.2, z);
    box(Math.max(1.1, breadth * 0.46), 1.28, 0.68, steel, shipX, 0.82, z);
    if (z <= 4) {
      const left = hullPoint(z, breadth, 4, -1), right = hullPoint(z, breadth, 4, 1);
      beam(left, right, 0.26, 0xbe865e);
      beam([shipX, 1.5, z], left, 0.18, rust);
      beam([shipX, 1.5, z], right, 0.18, rust);
    }
  }
  box(0.42, 0.38, 56.8, rust, shipX, 1.64, 3.4);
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
  for (const side of [-1, 1]) {
    const x = shipX + side * 11.7;
    for (const z of [-9, -4, 1, 6, 11, 16]) {
      box(0.21, 6.8, 0.21, steel, x, 3.4, z);
      if (z === 16) continue;
      box(1.38, 0.16, 5, 0x9a7655, x, 3.2, z + 2.5);
      box(1.38, 0.16, 5, 0x9a7655, x, 5.9, z + 2.5);
      beam([x, 0.4, z], [x, 3.15, z + 5], 0.12, steel);
      beam([x, 3.35, z + 5], [x, 6.65, z], 0.12, steel);
      for (const y of [3.9, 6.7]) box(0.14, 0.12, 5, amber, x + side * 0.68, y, z + 2.5);
    }
    reserve(x, 3.5, 25, 1.65, true);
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
  crane(55, 18, 30, 16);
  crane(-22, -69, 33, 12.8);
  crane(27, -73, 29, 11.5);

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
    [69, -30, 0.4], [88, 24, -1], [68, 52, 3], [28, 42, 3], [-48, 29, 1.5], [-74, 23, 1.5]]) {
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

  for (const [x, z, facing] of [[-5, -28, 0], [35, -25, 0], [72, -37, -0.4], [90, 23, 1.5], [45, 37, 0], [-45, 32, 1.4]]) {
    if (!reserve(x, z, 2.3, 2.3, false, 3.4)) continue;
    box(1.55, 0.36, 1.89, dark, x, 0.35, z, facing);
    box(1.42, 0.58, 1.65, amber, x, 0.78, z, facing);
    box(0.88, 0.49, 0.98, dark, x, 1.23, z, facing);
    box(1.12, 0.12, 1.09, amber, x, 1.54, z, facing);
    box(0.18, 0.84, 1.04, steel, x + Math.cos(facing) * 0.85, 0.8, z - Math.sin(facing) * 0.85, facing);
  }
  for (const [x, z] of [[31, -14], [34, -6], [33, 27], [34, 31], [23, 32], [-37, -23], [-34, -22], [-15, 32]]) {
    if (!reserve(x, z, 2.0, 1.45)) continue;
    box(1.8, 0.17, 1.3, 0x7d5b3e, x, 0.085, z);
    for (let k = -1; k <= 1; k++) {
      box(0.45, 1.05, 0.46, k ? rust : steel, x + 0.52 * k, 0.69, z);
      for (const y of [0.35, 0.94]) box(0.49, 0.09, 0.5, bolt, x + 0.52 * k, y, z);
    }
  }
  const mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), items.length,
  );
  const color = new THREE.Color();
  items.forEach((item, i) => {
    mesh.setMatrixAt(i, item.matrix);
    mesh.setColorAt(i, color.setHex(item.color));
  });
  yard.add(mesh);
  return yard;
}
