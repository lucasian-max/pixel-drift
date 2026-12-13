import * as THREE from 'three';

type Box = (g: THREE.Group, w: number, h: number, d: number, color: number,
  x: number, y: number, z: number) => THREE.Object3D;
type Footprint = { x: number; z: number; r: number; base: number; top: number };

const timber = 0x654637, rust = 0xa1553c, steel = 0x66564a, cream = 0xe6ca93;
const teal = 0x52847c, dark = 0x352e28;

function placard(g: THREE.Group, label: string, subtitle: string, w: number, h: number, x: number, y: number, z: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 128; canvas.height = 48;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#713f32';
  ctx.fillRect(0, 0, 128, 48);
  ctx.fillStyle = '#dfbf87';
  ctx.fillRect(3, 3, 122, 42);
  ctx.fillStyle = '#714737';
  ctx.textAlign = 'center';
  ctx.font = 'bold 19px monospace';
  ctx.fillText(label, 64, 22);
  ctx.font = 'bold 11px monospace';
  ctx.fillText(subtitle, 64, 37);
  ctx.fillStyle = '#a97951';
  for (const [a, b, c] of [[6, 9, 11], [112, 34, 8], [24, 43, 17], [100, 5, 12]]) ctx.fillRect(a, b, c, 1);
  const map = new THREE.CanvasTexture(canvas);
  map.magFilter = map.minFilter = THREE.NearestFilter;
  map.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }));
  sign.position.set(x, y, z);
  sign.rotation.x = -Math.PI / 4;
  g.add(sign);
}

export function buildMesaScenery(box: Box, reserve: (bounds: Footprint, solid: boolean) => boolean) {
  const root = new THREE.Group();
  root.name = 'mesa-handplaced';
  const site = (name: string, x: number, z: number, r: number, top: number, yaw = 0, solid = true) => {
    const bounds = { x, z, r, base: 0, top };
    if (!reserve(bounds, solid)) return;
    const g = new THREE.Group();
    g.name = name;
    g.position.set(x, 0, z);
    g.rotation.y = yaw;
    g.userData.footprint = bounds;
    root.add(g);
    return g;
  };
  const beam = (g: THREE.Group, a: THREE.Vector3, b: THREE.Vector3, w: number, color: number) => {
    const mid = a.clone().lerp(b, 0.5);
    box(g, w, a.distanceTo(b), w, color, mid.x, mid.y, mid.z).quaternion
      .setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  };

  const station = site('last-gas', -25, -46, 5.2, 4);
  if (station) {
    const put = box.bind(null, station);
    put(8.1, 0.15, 5.65, 0xa48666, 0, 0.075, 0);
    put(6.8, 2.25, 2.55, cream, 0, 1.25, -1.0);
    put(6.83, 0.72, 2.59, teal, 0, 0.52, -1.0);
    put(7.3, 0.27, 3.1, rust, 0, 2.47, -1.05);
    for (const x of [-2.3, 1.2]) {
      put(1.35, 0.83, 0.1, dark, x, 1.43, 0.32);
      for (const y of [1.24, 1.55]) put(1.45, 0.105, 0.12, timber, x, y, 0.41).rotation.z = y < 1.4 ? -0.07 : 0.09;
    }
    put(0.88, 1.8, 0.15, teal, -0.52, 1.04, 0.37);
    put(6.0, 0.20, 1.8, cream, -0.35, 2.07, 1.18);
    put(6.0, 0.17, 0.08, rust, -0.35, 2.15, 2.1);
    for (const x of [-3.2, 2.5]) put(0.15, 2.02, 0.15, timber, x, 1.14, 2.0);
    for (const x of [-1.5, 0.65]) {
      put(0.57, 1.12, 0.46, rust, x, 0.72, 1.73);
      put(0.47, 0.3, 0.48, cream, x, 1.23, 1.74);
      put(0.24, 0.11, 0.04, dark, x, 1.24, 2.0);
      put(0.06, 0.77, 0.08, dark, x + 0.34, 0.65, 1.79).rotation.z = -0.17;
    }
    for (const x of [-2.4, 2.4]) put(0.16, 1.4, 0.18, steel, x, 3.1, -0.7);
    placard(station, 'LAST GAS', '200 MI  /  CLOSED', 5.6, 1.55, 0, 3.42, -0.15);
  }

  const mill = site('dry-windmill', 42, 6, 3.4, 7.4, -0.65);
  if (mill) {
    const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      beam(mill, v(x * 1.22, 0, z * 0.95), v(x * 0.28, 5.4, z * 0.24), 0.16, steel);
    }
    for (const [y, s] of [[1.55, 0.95], [3.2, 0.62]]) {
      for (const z of [-s * 0.8, s * 0.8]) box(mill, s * 2, 0.13, 0.13, rust, 0, y, z);
      for (const x of [-s, s]) box(mill, 0.13, 0.13, s * 1.6, rust, x, y, 0);
    }
    beam(mill, v(-1.1, 0.6, 0.83), v(0.65, 3.2, 0.48), 0.11, steel);
    beam(mill, v(0.65, 3.2, 0.48), v(-0.33, 5.3, 0.25), 0.11, steel);
    const rotor = new THREE.Group();
    rotor.position.set(0, 5.4, 0.58);
    rotor.rotation.x = -0.35;
    mill.add(rotor);
    box(rotor, 0.32, 0.32, 0.45, steel, 0, 0, 0);
    for (let i = 0; i < 10; i++) {
      const angle = i * Math.PI / 5;
      const x = Math.sin(angle), y = Math.cos(angle);
      box(rotor, 0.065, 1.54, 0.08, steel, x * 0.77, y * 0.77, 0).rotation.z = -angle;
      if (i !== 6) box(rotor, 0.39, 0.91, 0.07, i % 2 ? rust : 0xb88d67,
        x * 1.41, y * 1.41, 0.04).rotation.z = 0.24 - angle;
    }
    box(mill, 0.16, 0.15, 1.45, steel, 0, 5.4, -0.65);
    box(mill, 0.09, 0.65, 0.85, cream, 0, 5.57, -1.43);
    box(mill, 1.7, 0.39, 0.76, timber, 1.35, 0.22, 1.1);
    box(mill, 1.49, 0.04, 0.55, 0x947156, 1.35, 0.42, 1.1);
  }

  const claim = site('old-claim', -41, -15, 2.8, 2.8, -Math.PI / 2);
  if (claim) {
    for (const x of [-1.4, 1.4]) {
      box(claim, 0.27, 2.6, 0.31, timber, x, 1.3, -0.74).rotation.z = x * 0.025;
      box(claim, 0.85, 0.38, 0.8, rust, x, 0.19, -0.76);
    }
    box(claim, 3.5, 0.29, 0.34, timber, 0, 2.55, -0.74);
    placard(claim, 'OLD CLAIM', 'NO. 07', 3.05, 1.05, 0, 2.15, -0.40);
    for (const x of [-0.5, 0.52]) box(claim, 0.08, 0.07, 1.86, steel, x, 0.11, 0.65);
    for (const z of [-0.06, 0.51, 1.09, 1.62]) box(claim, 1.44, 0.08, 0.18, timber, 0, 0.042, z);
    box(claim, 1.25, 0.52, 0.92, rust, 0, 0.48, 0.7);
    box(claim, 1.06, 0.04, 0.73, dark, 0, 0.76, 0.7);
    for (const x of [-0.69, 0.69]) for (const z of [0.38, 1.03]) box(claim, 0.14, 0.28, 0.28, steel, x, 0.21, z);
  }

  const clay = site('cracked-clay', -18, 22, 4.8, 0.04, 0.12, false);
  if (clay) {
    const outline = new THREE.Shape([
      [-4.3, -0.4], [-2.7, -1.55], [-0.5, -1.9], [2.7, -1.35], [4.1, -0.4],
      [3.5, 0.7], [1.4, 1.5], [-1.5, 1.65], [-3.6, 1],
    ].map(([x, z]) => new THREE.Vector2(x, -z)));
    const pan = new THREE.Mesh(new THREE.ShapeGeometry(outline), new THREE.MeshBasicMaterial({ color: 0xd7ae8b }));
    pan.rotation.x = -Math.PI / 2;
    pan.position.y = 0.019;
    clay.add(pan);
    const crack = (a: number[], b: number[]) => {
      const dx = b[0] - a[0], dz = b[1] - a[1];
      box(clay, Math.hypot(dx, dz), 0.024, 0.073, 0x966f58,
        (a[0] + b[0]) / 2, 0.024, (a[1] + b[1]) / 2).rotation.y = -Math.atan2(dz, dx);
    };
    const seam = [[-4, -0.27], [-2.55, 0.22], [-1.38, -0.37], [-0.26, 0.35], [1.11, -0.17], [2.46, 0.48], [3.84, -0.28]];
    seam.slice(1).forEach((end, i) => crack(seam[i], end));
    for (let i = 1; i < seam.length - 1; i++) {
      crack(seam[i], [seam[i][0] + 0.25, i % 2 ? -1.34 : 1.28]);
    }
  }

  const line = new THREE.Group();
  const poles = [-10, -3, 4].map((x) => site('telegraph-pole', x, -43.8, 1.35, 5.1));
  for (const [i, pole] of poles.entries()) {
    if (!pole) continue;
    box(pole, 0.24, 4.8, 0.24, timber, 0, 2.4, 0);
    box(pole, 0.18, 0.16, 2.2, timber, 0, 4.45, 0);
    for (const z of [-0.85, 0.85]) box(pole, 0.17, 0.16, 0.18, 0x719294, 0, 4.61, z);
    if (i === 1) {
      box(pole, 0.49, 0.19, 0.20, dark, 0.12, 4.94, 0);
      box(pole, 0.13, 0.14, 0.13, cream, 0.35, 5.03, 0);
      box(pole, 0.12, 0.07, 0.08, rust, 0.44, 5.01, 0);
    }
    const next = poles[i + 1];
    if (!next) continue;
    for (const z of [-0.85, 0.85]) {
      const point = (t: number) => new THREE.Vector3(
        THREE.MathUtils.lerp(pole.position.x, next.position.x, t), 4.68 - 2.6 * t * (1 - t), pole.position.z + z);
      for (let j = 0; j < 7; j++) beam(line, point(j / 7), point((j + 1) / 7), 0.058, steel);
    }
  }
  root.add(line);
  return root;
}
