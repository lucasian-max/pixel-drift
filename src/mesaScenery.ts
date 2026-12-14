import * as THREE from 'three';
import { CAR_COLLISION_RADIUS } from './car';

type Box = (g: THREE.Group, w: number, h: number, d: number, color: number,
  x: number, y: number, z: number) => THREE.Object3D;
type Footprint = { x: number; z: number; r: number; base: number; top: number };
type Collider = Pick<Footprint, 'x' | 'z' | 'r'>;

const timber = 0x654637, rust = 0xa1553c, steel = 0x66564a, cream = 0xe6ca93;
const teal = 0x52847c, dark = 0x352e28, bone = 0xf0dbad;

function placard(g: THREE.Group, label: string, subtitle: string, w: number, h: number,
  x: number, y: number, z: number, style: 'paint' | 'shot' | 'neon' = 'paint') {
  const canvas = document.createElement('canvas');
  canvas.width = 128; canvas.height = 48;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#713f32';
  ctx.fillRect(0, 0, 128, 48);
  ctx.fillStyle = style === 'neon' ? '#432027' : style === 'shot' ? '#ddd1a9' : '#dfbf87';
  ctx.fillRect(3, 3, 122, 42);
  if (style === 'neon') {
    ctx.fillStyle = '#fd7650';
    ctx.fillRect(4, 4, 120, 2);
    ctx.fillRect(4, 42, 120, 2);
    ctx.fillStyle = '#fff1b5';
  } else ctx.fillStyle = '#714737';
  ctx.textAlign = 'center';
  ctx.font = 'bold 19px monospace';
  ctx.fillText(label, 64, 22, 115);
  ctx.font = 'bold 11px monospace';
  ctx.fillText(subtitle, 64, 37);
  ctx.fillStyle = '#a97951';
  for (const [a, b, c] of [[6, 9, 11], [112, 34, 8], [24, 43, 17], [100, 5, 12]]) ctx.fillRect(a, b, c, 1);
  if (style === 'shot') {
    for (const [a, b] of [[19, 14], [28, 28], [101, 8], [113, 30], [91, 35]]) {
      ctx.fillStyle = '#f2e5c1';
      ctx.fillRect(a - 1, b - 1, 7, 7);
      ctx.fillStyle = '#392d26';
      ctx.fillRect(a, b, 5, 5);
      ctx.clearRect(a + 1, b + 1, 3, 3);
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.magFilter = map.minFilter = THREE.NearestFilter;
  map.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, alphaTest: 0.5 }));
  sign.name = label;
  sign.position.set(x, y, z);
  sign.rotation.x = style === 'neon' ? -1.05 : -Math.PI / 4;
  g.add(sign);
  return sign;
}

export function dressMesa(group: THREE.Group, box: Box, bakeBoxes: (group: THREE.Group) => void,
  roadHalf: number, nearbyRoad: (x: number, z: number, dist: number) => boolean,
  visualObstacles: Footprint[], colliders: Collider[]) {
  const scenery = buildMesaScenery(box, (bounds, solid) => {
    const { x, z, r } = bounds;
    const runoff = roadHalf + 1.5;
    if (nearbyRoad(x, z, r + runoff + (solid ? CAR_COLLISION_RADIUS : 0) + 0.1)) return false;
    visualObstacles.push(bounds);
    return true;
  }, bakeBoxes, (collider) => colliders.push(collider));
  group.add(scenery.group);
  return () => scenery.update(performance.now() / 1000);
}

function buildMesaScenery(box: Box, reserve: (bounds: Footprint, solid: boolean) => boolean,
  bakeMovingBoxes: (group: THREE.Group) => void, addCollider: (collider: Collider) => void) {
  const root = new THREE.Group();
  root.name = 'mesa-handplaced';
  const animations: ((seconds: number) => void)[] = [];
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
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const solidBox: Box = (g, w, h, d, color, x, y, z) => {
    const mesh = box(g, w, h, d, color, x, y, z);
    const r = Math.min(w, d) / 2;
    const span = Math.max(w, d) - r * 2;
    const steps = Math.max(1, Math.ceil(span / Math.min(r * 3, 1.1)));
    const circles: Collider[] = [];
    for (let i = 0; i <= (span ? steps : 0); i++) {
      const offset = span * (i / steps - 0.5);
      const p = g.localToWorld(v(x + (w > d ? offset : 0), 0, z + (w > d ? 0 : offset)));
      const circle = { x: p.x, z: p.z, r };
      circles.push(circle);
      addCollider(circle);
    }
    (g.userData.contacts ??= []).push({ x, z, w, d, circles });
    return mesh;
  };
  const signpost = (g: THREE.Group, label: string, subtitle: string, width: number, shot = false) => {
    for (const x of width > 3 ? [-width * 0.35, width * 0.35] : [0]) {
      solidBox(g, 0.18, 2.1, 0.18, shot ? steel : timber, x, 1.05, -0.35);
    }
    placard(g, label, subtitle, width, 1.35, 0, 1.95, 0, shot ? 'shot' : 'paint');
  };
  const wheel = (g: THREE.Group, x: number, y: number, z: number, r: number) => {
    const point = (i: number) => v(x + r * Math.sin(i * Math.PI / 6), y + r * Math.cos(i * Math.PI / 6), z);
    for (let i = 0; i < 12; i++) {
      beam(g, point(i), point(i + 1), 0.15, timber);
      if (i % 2 === 0) beam(g, v(x, y, z), point(i), 0.075, 0xb58052);
    }
    box(g, 0.31, 0.31, 0.25, dark, x, y, z);
  };
  const skull = (g: THREE.Group) => {
    solidBox(g, 0.23, 2.55, 0.26, timber, 0, 1.27, -0.17);
    box(g, 0.69, 0.43, 0.36, bone, 0, 2.48, 0.05);
    box(g, 0.33, 0.51, 0.31, cream, 0, 2.1, 0.13);
    box(g, 0.21, 0.18, 0.09, dark, 0, 1.96, 0.31);
    for (const side of [-1, 1]) {
      box(g, 0.18, 0.16, 0.08, dark, side * 0.19, 2.43, 0.26);
      beam(g, v(side * 0.28, 2.62, 0.13), v(side * 0.86, 2.75, 0.17), 0.18, cream);
      beam(g, v(side * 0.83, 2.75, 0.17), v(side * 1.06, 3.06, 0.20), 0.11, bone);
    }
  };
  const bush = (g: THREE.Group, x: number, z: number, s: number) => {
    solidBox(g, 0.26 * s, 0.32 * s, 0.26 * s, 0x67593c, x, 0.16 * s, z);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      const tip = v(x + Math.cos(a) * 0.56 * s, (1.55 + (i % 3) * 0.33) * s, z + Math.sin(a) * 0.56 * s);
      const knee = v(x + Math.cos(a) * 0.36 * s, 0.82 * s, z + Math.sin(a) * 0.36 * s);
      beam(g, v(x, 0, z), knee, 0.08 * s, 0x67593c);
      beam(g, knee, tip, 0.09 * s, 0x6f7e42);
      box(g, 0.13 * s, 0.23 * s, 0.13 * s, i % 2 ? 0xb44e32 : 0xe28a4e, tip.x, tip.y, tip.z);
    }
  };
  const barrel = (g: THREE.Group, x: number, z: number, s: number) => {
    solidBox(g, 0.88 * s, 0.95 * s, 0.88 * s, 0x5f7744, x, 0.48 * s, z);
    box(g, 0.75 * s, 0.24 * s, 0.75 * s, 0x98a95d, x, 0.97 * s, z);
    box(g, 0.44 * s, 0.12 * s, 0.44 * s, 0xe3bb66, x, 1.12 * s, z);
    for (const i of [-1, 0, 1]) for (const side of [-1, 1]) {
      box(g, 0.10 * s, 0.76 * s, 0.11 * s, 0x9c9d62, x + i * 0.27 * s, 0.49 * s, z + side * 0.46 * s);
      box(g, 0.11 * s, 0.76 * s, 0.10 * s, 0x9c9d62, x + side * 0.46 * s, 0.49 * s, z + i * 0.27 * s);
    }
  };
  const tumble = (g: THREE.Group, x: number, z: number, s: number) => {
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, b = a + 1.2;
      const branch = (t: number, y: number, r: number) => v(x + s * r * Math.cos(t), y * s, z + s * r * Math.sin(t));
      const mid = branch(a, 0.51 + 0.18 * Math.sin(a * 3), 0.64);
      const tint = i % 3 ? 0x8b603d : 0xc39255;
      beam(g, branch(b, 0.09, 0.27), mid, 0.072 * s, tint);
      beam(g, mid, branch(b, 0.83, 0.33), 0.072 * s, tint);
    }
  };

  const rollingTumbleweed = (g: THREE.Group, x: number, z: number, s: number, phase: number) => {
    const rolling = new THREE.Group();
    rolling.name = 'rolling-tumbleweed';
    tumble(rolling, 0, 0, s);
    const pivot = new THREE.Group();
    rolling.position.y = -0.46 * s;
    pivot.add(rolling);
    bakeMovingBoxes(pivot);
    g.add(pivot);
    pivot.position.set(x, 0.49 * s, z);
    animations.push((t) => {
      const drift = Math.sin(t * 1.9 + phase);
      pivot.position.z = z + drift * 0.72;
      pivot.rotation.x = drift * 1.1;
    });
  };

  const station = site('last-gas', -25, -46, 6.0, 7.8, -0.12);
  if (station) {
    const put = box.bind(null, station);
    const solid = solidBox.bind(null, station);
    put(9.0, 0.15, 6.45, 0xa48666, 0, 0.075, 0);
    solid(6.8, 2.25, 2.55, cream, 0, 1.25, -1.8);
    put(6.83, 0.72, 2.59, teal, 0, 0.52, -1.8);
    put(7.3, 0.27, 3.1, rust, 0, 2.47, -1.8);
    for (const x of [-2.3, 1.2]) {
      put(1.35, 0.83, 0.1, dark, x, 1.43, -0.48);
      for (const y of [1.24, 1.55]) put(1.45, 0.105, 0.12, timber, x, y, -0.39).rotation.z = y < 1.4 ? -0.07 : 0.09;
    }
    put(0.88, 1.8, 0.15, teal, -0.52, 1.04, -0.43);
    put(7.5, 0.27, 1.6, 0xf2d2a2, 0, 3.0, 0.65);
    put(7.5, 0.27, 0.30, 0xe06744, 0, 3.06, 1.52);
    put(6.3, 0.20, 0.33, teal, 0, 3.14, 0.51);
    for (const x of [-3.3, 3.3]) solid(0.22, 2.65, 0.22, timber, x, 1.47, 1.43);
    put(4.5, 0.18, 0.95, 0xb19b79, 0, 0.23, 2.29);
    for (const x of [-1.5, 0, 1.5]) {
      solid(0.76, 1.24, 0.53, 0xbd4e39, x, 0.83, 2.32);
      put(0.69, 0.36, 0.54, bone, x, 1.59, 2.34);
      put(0.38, 0.16, 0.05, dark, x, 1.61, 2.63);
      put(0.07, 0.79, 0.11, dark, x + 0.42, 0.93, 2.42).rotation.z = -0.21;
    }
    solid(0.4, 6.8, 0.46, teal, -1.35, 3.4, -0.87);
    const marque = new THREE.Group();
    marque.position.set(-1.35, 6.75, -0.38);
    marque.rotation.y = -0.95;
    station.add(marque);
    const sign = placard(marque, 'LAST GAS', '200 MI  /  CLOSED', 6.7, 2.25, 0, 0, 0, 'neon');
    animations.push((t) => {
      const flicker = Math.sin(t * 7.5) > 0.70 && Math.sin(t * 22) > 0.15;
      sign.material.color.setScalar(flicker ? 0.63 : 1);
    });
    rollingTumbleweed(station, 3.4, 1.75, 1.03, 0);
  }

  const mill = site('dry-windmill', 42, 6, 4.3, 9.4, 0.56);
  if (mill) {
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      solidBox(mill, 0.36, 0.30, 0.36, steel, x * 1.22, 0.15, z * 0.95);
      beam(mill, v(x * 1.22, 0, z * 0.95), v(x * 0.28, 5.4, z * 0.24), 0.16, steel);
    }
    for (const [y, s] of [[1.55, 0.95], [3.2, 0.62]]) {
      for (const z of [-s * 0.8, s * 0.8]) box(mill, s * 2, 0.13, 0.13, rust, 0, y, z);
      for (const x of [-s, s]) box(mill, 0.13, 0.13, s * 1.6, rust, x, y, 0);
    }
    beam(mill, v(-1.1, 0.6, 0.83), v(0.65, 3.2, 0.48), 0.11, steel);
    beam(mill, v(0.65, 3.2, 0.48), v(-0.33, 5.3, 0.25), 0.11, steel);
    const rotor = new THREE.Group();
    rotor.name = 'windmill-rotor';
    box(rotor, 0.67, 0.67, 0.45, bone, 0, 0, 0);
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6;
      const x = Math.sin(angle), y = Math.cos(angle);
      const next = angle + Math.PI / 6;
      beam(rotor, v(x * 2.8, y * 2.8, 0), v(Math.sin(next) * 2.8, Math.cos(next) * 2.8, 0), 0.19, rust);
      box(rotor, 0.14, 2.8, 0.13, steel, x * 1.4, y * 1.4, 0).rotation.z = -angle;
      if (i !== 6) box(rotor, 0.72, 1.42, 0.12, i % 2 ? 0xc27a4d : bone,
        x * 1.96, y * 1.96, 0.09).rotation.z = 0.24 - angle;
    }
    bakeMovingBoxes(rotor);
    rotor.position.set(0, 5.45, 1.10);
    rotor.rotation.x = -1.32;
    mill.add(rotor);
    animations.push((t) => { rotor.rotation.z = t * 1.85 + Math.sin(t * 0.8) * 0.38; });
    box(mill, 0.16, 0.15, 1.45, steel, 0, 5.4, -0.65);
    box(mill, 0.09, 0.65, 0.85, cream, 0, 5.57, -1.43);
    solidBox(mill, 1.7, 0.39, 0.76, timber, 1.35, 0.22, 1.1);
    box(mill, 1.49, 0.04, 0.55, 0x947156, 1.35, 0.42, 1.1);
    tumble(mill, -1.75, 1.4, 1.1);
  }

  const claim = site('old-claim', -41, -15, 2.8, 2.8, -Math.PI / 2);
  if (claim) {
    for (const x of [-1.4, 1.4]) {
      box(claim, 0.27, 2.6, 0.31, timber, x, 1.3, -0.74).rotation.z = x * 0.025;
      solidBox(claim, 0.85, 0.38, 0.8, rust, x, 0.19, -0.76);
    }
    box(claim, 3.5, 0.29, 0.34, timber, 0, 2.55, -0.74);
    placard(claim, 'OLD CLAIM', 'NO. 07', 3.05, 1.05, 0, 2.15, -0.40);
    for (const x of [-0.5, 0.52]) box(claim, 0.08, 0.07, 1.86, steel, x, 0.11, 0.65);
    for (const z of [-0.06, 0.51, 1.09, 1.62]) box(claim, 1.44, 0.08, 0.18, timber, 0, 0.042, z);
    solidBox(claim, 1.25, 0.52, 0.92, rust, 0, 0.48, 0.7);
    box(claim, 1.06, 0.04, 0.73, dark, 0, 0.76, 0.7);
    for (const x of [-0.69, 0.69]) for (const z of [0.38, 1.03]) box(claim, 0.14, 0.28, 0.28, steel, x, 0.21, z);
    const fallenWheel = new THREE.Group();
    fallenWheel.position.set(1.46, 0, 0.85);
    fallenWheel.rotation.set(-0.45, 0.95, 0);
    claim.add(fallenWheel);
    wheel(fallenWheel, 0, 0.78, 0, 0.79);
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
  const poles = [-10, -3, 4].map((x) => site('telegraph-pole', x, -43.8, 1.35, 5.7));
  for (const [i, pole] of poles.entries()) {
    if (!pole) continue;
    solidBox(pole, 0.24, 4.8, 0.24, timber, 0, 2.4, 0);
    box(pole, 0.18, 0.16, 2.2, timber, 0, 4.45, 0);
    for (const z of [-0.85, 0.85]) box(pole, 0.17, 0.16, 0.18, 0x719294, 0, 4.61, z);
    if (i === 1) {
      const bird = new THREE.Group();
      bird.name = 'vulture';
      bird.position.y = 4.8;
      bird.rotation.y = 0.45;
      pole.add(bird);
      for (const x of [-0.13, 0.13]) box(bird, 0.12, 0.24, 0.18, 0xad8154, x, 0.10, 0);
      box(bird, 0.62, 0.47, 0.43, dark, 0, 0.43, 0.02);
      box(bird, 0.48, 0.20, 0.38, 0x51443c, 0, 0.55, -0.11);
      box(bird, 0.37, 0.18, 0.36, bone, 0, 0.66, 0.15);
      box(bird, 0.24, 0.25, 0.25, 0xb86958, 0, 0.79, 0.24);
      box(bird, 0.13, 0.13, 0.20, 0xc39457, 0, 0.75, 0.43);
      box(bird, 0.33, 0.10, 0.39, dark, 0, 0.30, -0.36).rotation.x = -0.34;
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

  const welcome = site('welcome-board', -4, -22, 2.75, 2.65, -2.15);
  if (welcome) {
    signpost(welcome, 'MIRAGE MESA', 'RED ROCK CIRCUIT', 4.7);
    barrel(welcome, -1.65, 0.65, 0.65);
  }
  const warning = site('no-water', -13, 22, 1.7, 2.65, -2.2);
  if (warning) {
    signpost(warning, 'NO WATER', 'DRY WASH', 2.95);
    tumble(warning, 0.86, 0.87, 0.86);
  }
  const limit = site('speed-sign', -41, -10, 1.45, 2.65, -1.05);
  if (limit) signpost(limit, 'SPEED 25', 'SLOW DOWN', 2.65, true);
  const bones = site('cattle-skull', -62, -10, 1.95, 3.2, 0.30);
  if (bones) {
    skull(bones);
    tumble(bones, -1.10, 0.70, 0.88);
  }
  const archScrub = site('arch-scrub', -24, -20, 2.4, 2.85);
  if (archScrub) {
    bush(archScrub, -0.8, 0.10, 1.18);
    barrel(archScrub, 0.63, 0.50, 1.05);
    tumble(archScrub, 0.8, -0.8, 1.35);
  }

  const garden = site('saguaro-undergrowth', 13.3, -43.5, 2.75, 2.85, 0.35);
  if (garden) {
    bush(garden, 0.9, -0.14, 1.18);
    bush(garden, -0.8, 0.54, 0.76);
    barrel(garden, -1.64, -0.52, 1.1);
    barrel(garden, 1.49, 0.82, 0.78);
    rollingTumbleweed(garden, -0.25, 1.18, 1.15, 2.4);
  }
  const pocket = site('hairpin-cacti', 24, 21, 2.15, 2.85, 0.66);
  if (pocket) {
    bush(pocket, -0.72, 0.42, 1.1);
    barrel(pocket, 0.84, -0.18, 1.16);
    barrel(pocket, 0.18, -0.76, 0.63);
  }

  const pickup = site('pickup-shell', -16, -43.5, 3.25, 2.05, 1.12);
  if (pickup) {
    solidBox(pickup, 2.1, 0.38, 5.1, 0x824230, 0, 0.33, 0);
    box(pickup, 2.19, 0.54, 1.48, 0xbd6944, 0, 0.77, 1.88);
    box(pickup, 1.97, 0.08, 1.18, 0xd38b61, 0, 1.07, 1.9);
    box(pickup, 1.66, 0.25, 0.06, dark, 0, 0.82, 2.64);
    box(pickup, 2.05, 0.14, 0.23, steel, 0, 0.48, 2.62);
    box(pickup, 1.96, 0.58, 1.65, 0xb5684b, 0, 0.77, 0.31);
    for (const x of [-0.91, 0.91]) {
      for (const z of [-0.56, 1.02]) box(pickup, 0.15, 0.88, 0.15, rust, x, 1.47, z);
      box(pickup, 0.19, 0.49, 2.0, 0xa65b43, x, 0.73, -1.61);
      box(pickup, 0.11, 0.16, 0.68, 0xdc9968, x * 1.13, 0.87, 0.25);
      box(pickup, 0.33, 0.21, 0.08, x < 0 ? bone : dark, x, 0.84, 2.64);
      for (const z of [-1.76, 1.54]) box(pickup, 0.30, 0.53, 0.62, dark, x * 1.18, 0.28, z);
    }
    box(pickup, 1.95, 0.13, 1.77, 0xa5573e, 0, 1.93, 0.22).rotation.z = -0.06;
    box(pickup, 1.72, 0.36, 0.15, rust, 0, 0.64, -2.61);
    for (const x of [-0.66, -0.36, 0, 0.36, 0.66]) box(pickup, 0.08, 0.06, 1.75, steel, x, 0.55, -1.60);
  }

  const dust = site('dust-devil', -25, 20, 3.1, 4.1, 0, false);
  if (dust) {
    const swirls = new THREE.Group();
    swirls.name = 'dust-funnel';
    for (let i = 0; i < 37; i++) {
      const a = i * 0.61;
      const y = 0.18 + i * 0.10;
      const r = 0.46 + i * 0.043;
      box(swirls, 0.47 + i * 0.018, 0.095 + i * 0.004, 0.20, i % 3 ? 0xe6bd8f : 0xf3d3a6,
        r * Math.cos(a) + y * 0.12, y, r * Math.sin(a)).rotation.y = -a - Math.PI / 2;
    }
    bakeMovingBoxes(swirls);
    dust.add(swirls);
    animations.push((t) => {
      swirls.rotation.y = t * 3.4;
      swirls.position.set(Math.sin(t * 0.72) * 0.38, 0, Math.cos(t * 0.72) * 0.31);
    });
  }
  return { group: root, update: (seconds: number) => {
    for (const animate of animations) animate(seconds);
  } };
}
