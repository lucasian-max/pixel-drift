import * as THREE from 'three';
import type { Collider, World } from './world';

const FLOOR = [
  { y: 0, paint: '#3bc9d1', ink: '#287c8c', label: '01  STREET' },
  { y: 6.4, paint: '#ffb748', ink: '#a27237', label: '02  AMBER' },
  { y: 12.8, paint: '#f570ba', ink: '#9f477a', label: '03  MAGENTA' },
  { y: 21, paint: '#a391ff', ink: '#6659a3', label: '04  ROOFTOP' },
] as const;
const ASCENT = 30;
const EXPRESS = 40;
const ROOF: [number, number][] = [
  [-33, -10], [-24, -23], [-9, -24], [2, -14], [5, 1], [10, 15], [22, 19], [33, 12],
];
const plateaus = [[0, 5], [8, 13], [16, 21], [24, ASCENT + ROOF.length]] as const;
const wrap = (i: number, n: number) => (i % n + n) % n;
const smooth = (x: number) => x * x * (3 - 2 * x);

function spiralPoint(i: number, offset = 0): [number, number] {
  const a = 3 * Math.PI * i / ASCENT + offset;
  const r = 107 - 74 * i / ASCENT;
  return [Math.cos(a) * r, Math.sin(a) * r];
}

export const midnightCtrl: [number, number][] = [
  ...Array.from({ length: ASCENT }, (_, i) => spiralPoint(i)),
  ...ROOF,
  ...Array.from({ length: EXPRESS }, (_, j) => spiralPoint(ASCENT - j, Math.PI)),
  [131.67, 0], [130, -12], [122, -20], [112, -18], [107, -10],
];

function elevation(s: number): number {
  for (let f = 0; f < plateaus.length; f++) {
    const [a, b] = plateaus[f];
    if (s <= b) {
      if (f === 0 || s >= a) return FLOOR[f].y;
      const prev = plateaus[f - 1][1];
      return THREE.MathUtils.lerp(FLOOR[f - 1].y, FLOOR[f].y, smooth((s - prev) / (a - prev)));
    }
  }
  const descent = s - plateaus[3][1];
  return FLOOR[3].y * (1 - smooth(Math.min(1, descent / (EXPRESS - 3))));
}

function floorAt(s: number, y: number) {
  if (s > plateaus[3][1]) {
    return y > 17 ? 3 : y > 9.6 ? 2 : y > 3.2 ? 1 : 0;
  }
  return s >= 23 ? 3 : s >= 15 ? 2 : s >= 7 ? 1 : 0;
}

type P2 = { x: number; z: number };
type Frame = P2 & { y: number; dx: number; dz: number; yaw: number; s: number; floor: number };
type Box = [x: number, y: number, z: number, w: number, h: number, d: number, yaw: number];
type AddBox = (color: string, ...v: Box) => void;

function finishBoxes(group: THREE.Group, batches: Map<string, Box[]>) {
  const geo = new THREE.BoxGeometry();
  const dummy = new THREE.Object3D();
  for (const [color, boxes] of batches) {
    const instance = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color }), boxes.length);
    boxes.forEach(([x, y, z, w, h, d, yaw], i) => {
      dummy.position.set(x, y, z);
      dummy.scale.set(w, h, d);
      dummy.rotation.y = yaw;
      dummy.updateMatrix();
      instance.setMatrixAt(i, dummy.matrix);
    });
    group.add(instance);
  }
}

function sign(text: string, color: string, w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#101522'; c.fillRect(0, 0, 256, 64);
  c.fillStyle = color;
  c.fillRect(0, 0, 256, 4); c.fillRect(0, 60, 256, 4);
  c.font = 'bold 26px monospace';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, 128, 33);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.NearestFilter;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, toneMapped: false }));
}

function skyline(box: AddBox, group: THREE.Group, frames: Frame[], roadHalf: number) {
  let seed = 1313;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
  const bodies = ['#141c31', '#202740', '#1a253a', '#22233b'];
  const windows = ['#b18756', '#efd299', '#76adbf', '#45577c'];
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(430, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      vertexShader: `varying vec3 v;
        void main() { v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
      fragmentShader: `varying vec3 v;
        void main() {
          float up = normalize(v).y;
          vec3 color = mix(vec3(.063,.084,.151),vec3(.006,.01,.037),smoothstep(-.06,.42,up));
          color += vec3(.06,.028,.06) * pow(max(0.,normalize(v).x),4.) * exp(-abs(up)*9.);
          gl_FragColor = vec4(color,1.);
          #include <colorspace_fragment>
        }`,
    }),
  );
  glow.renderOrder = -10;
  group.add(glow);
  box('#111827', 0, -3.1, 0, 600, 1.4, 600, 0);
  for (let n = -9; n <= 9; n++) {
    const at = n * 29;
    box('#1c2330', at, -2.36, 0, 4.8, 0.05, 530, 0);
    box('#1c2330', 0, -2.32, at, 530, 0.05, 4.8, 0);
  }
  const block = (x: number, z: number, w: number, d: number, h: number) => {
    const body = bodies[Math.floor(rand() * bodies.length)];
    box(body, x, h / 2 - 2.3, z, w, h, d, 0);
    box('#343b50', x, h - 2.1, z, w + 0.35, 0.4, d + 0.35, 0);
    box(body, x + 1.2, h - 1.35, z, w * 0.42, 1.2, d * 0.48, 0);
    box('#2a2e40', x, (h - 1.4) / 2 - 2.3, z, w + 0.08, h - 1.4, 0.36, 0);
    if (h > 30) {
      box('#545166', x, h + 1.1, z, 0.2, 4.8, 0.2, 0);
      box('#ff6673', x, h + 3.5, z, 0.42, 0.26, 0.42, 0);
    }
    for (let y = -0.3; y < h - 3.1; y += 2.65) {
      for (let a = -w / 2 + 1.4; a <= w / 2 - 1; a += 2.65) for (const face of [-1, 1]) {
        if (rand() < 0.59) box(windows[Math.floor(rand() * 4)], x + a, y, z + face * d / 2, 1.15, 0.78, 0.06, 0);
      }
      for (let a = -d / 2 + 1.4; a <= d / 2 - 1; a += 2.65) for (const face of [-1, 1]) {
        if (rand() < 0.59) box(windows[Math.floor(rand() * 4)], x + face * w / 2, y, z + a, 0.06, 0.78, 1.15, 0);
      }
    }
  };
  for (let ix = -10; ix <= 10; ix++) for (let iz = -10; iz <= 10; iz++) {
    const x = ix * 13 + 4, z = iz * 13 + 4;
    const r = Math.hypot(x, z);
    if (r < 28 || r > 145 || rand() < 0.16) continue;
    const w = 5 + rand() * 3, d = 5 + rand() * 3;
    const clearance = roadHalf + Math.hypot(w, d) / 2;
    const h = r > 122 ? 9 + rand() * 15 : 4 + rand() * 8;
    if (frames.some((p) => p.y < h + 1 && Math.hypot(p.x - x, p.z - z) < clearance + 2.7)) continue;
    block(x, z, w, d, h);
    box('#252c39', x, -2.26, z, w + 2.7, 0.11, d + 2.7, 0);
    box('#b35d6b', x + w / 2, -0.2, z, 0.07, 0.17, 1.6, 0);
  }
  for (let ix = -8; ix <= 8; ix++) for (let iz = -8; iz <= 8; iz++) {
    const x = ix * 29 + 12 + (rand() - 0.5) * 5;
    const z = iz * 29 + 12 + (rand() - 0.5) * 5;
    const r = Math.hypot(x, z);
    if (r < 145 || r > 294 || rand() < 0.18) continue;
    const h = 5 + rand() ** 2 * (r > 200 ? 43 : 17);
    const w = 8 + rand() * 10, d = 8 + rand() * 10;
    block(x, z, w, d, h);
  }
  for (let i = 0; i < 110; i++) {
    const theta = rand() * 2 * Math.PI, up = 0.22 + rand() * 0.65;
    const r = 395 * Math.sqrt(1 - up * up), b = 0.14 + rand() * 0.4;
    box(i % 4 ? '#546789' : '#9eacc5', r * Math.cos(theta), 395 * up, r * Math.sin(theta), b, b, b, 0);
  }
}

export function buildMidnightSpiral(
  scene: THREE.Scene, track: P2[], start: World['start'], roadHalf: number, half: number,
): World {
  const group = new THREE.Group();
  group.name = 'midnight-spiral';
  scene.add(group);
  const n = track.length - 1;
  const frames = track.slice(0, n).map((p, i): Frame => {
    const a = track[wrap(i - 1, n)], b = track[(i + 1) % n];
    const len = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const dx = (b.x - a.x) / len, dz = (b.z - a.z) / len;
    const s = i * midnightCtrl.length / n, y = elevation(s);
    return { ...p, y, dx, dz, yaw: Math.atan2(dx, dz), s, floor: floorAt(s, y) };
  });
  const project = (x: number, z: number) => {
    let d2 = Infinity, nearest = 0;
    for (let i = 0; i < n; i++) {
      const p = frames[i], d = (x - p.x) ** 2 + (z - p.z) ** 2;
      if (d < d2) { d2 = d; nearest = i; }
    }
    let y = frames[nearest].y;
    d2 = Infinity;
    for (const i of [wrap(nearest - 1, n), nearest]) {
      const a = frames[i], b = frames[(i + 1) % n];
      const dx = b.x - a.x, dz = b.z - a.z;
      const t = THREE.MathUtils.clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
      const d = (x - a.x - dx * t) ** 2 + (z - a.z - dz * t) ** 2;
      if (d < d2) { d2 = d; y = THREE.MathUtils.lerp(a.y, b.y, t); }
    }
    return { y, d2 };
  };
  const groundAt = (x: number, z: number) => project(x, z).y;
  const roadAt = (x: number, z: number) => project(x, z).d2 <= roadHalf ** 2;
  const rail = roadHalf + 0.8;
  const colliders: Collider[] = [];
  const batches = new Map<string, Box[]>();
  const box: AddBox = (color, ...spec) => {
    const batch = batches.get(color);
    if (batch) batch.push(spec); else batches.set(color, [spec]);
  };
  skyline(box, group, frames, roadHalf);
  box('#272e3e', -17, 9.55, 6.5, 13, 22.4, 18, 0);
  box('#515a70', -17, 20.91, 6.5, 13.45, 0.31, 18.45, 0);
  box('#766aa4', -17, 20.65, 6.5, 13.63, 0.16, 18.63, 0);
  box('#353e51', -17, 22, 11.2, 4.6, 2.0, 5.2, 0);
  box('#79829c', -17, 23.05, 11.2, 4.9, 0.14, 5.5, 0);
  box('#938adc', -15.5, 22.2, 13.83, 0.7, 0.16, 0.15, 0);
  for (let i = 0; i < 3; i++) {
    const z = 0.5 + i * 2.2;
    box('#262e40', -15.5, 21.47, z, 2.3, 0.8, 1.55, 0);
    box('#68758c', -15.5, 21.9, z, 2.5, 0.11, 1.73, 0);
    for (let k = -3; k <= 3; k++) box('#343e51', -15.5 + k * 0.28, 21.97, z, 0.12, 0.045, 1.27, 0);
  }
  box('#434d63', -20.5, 24.0, 10.7, 0.16, 5, 0.16, 0);
  box('#ef6384', -20.5, 26.53, 10.7, 0.32, 0.22, 0.32, 0);

  const strip = (name: string, left: number, right: number, lift: number,
    paints: (f: Frame, i: number) => string, leftY = lift, rightY = lift,
    concrete = false) => {
    const pos: number[] = [], rgb: number[] = [];
    const color = new THREE.Color();
    const put = (p: Frame, offset: number, y: number) =>
      pos.push(p.x + p.dz * offset, p.y + y, p.z - p.dx * offset);
    for (let i = 0; i < n; i++) {
      const a = frames[i], b = frames[(i + 1) % n];
      put(a, left, leftY); put(a, right, rightY); put(b, right, rightY);
      put(a, left, leftY); put(b, right, rightY); put(b, left, leftY);
      color.set(paints(a, i));
      for (let k = 0; k < 6; k++) rgb.push(color.r, color.g, color.b);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3));
    const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
    if (concrete) {
      material.onBeforeCompile = (shader) => {
        shader.vertexShader = 'varying vec2 vDeck;\n' + shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nvDeck = position.xz;');
        shader.fragmentShader = 'varying vec2 vDeck;\n' + shader.fragmentShader.replace('#include <color_fragment>', `
          #include <color_fragment>
          vec2 fleck = floor(vDeck * vec2(8., 6.));
          float grain = fract(sin(dot(fleck, vec2(12.9898, 78.233))) * 43758.54);
          diffuseColor.rgb *= (.88 + grain * .23);
        `);
      };
    }
    const mesh = new THREE.Mesh(geo, material);
    mesh.name = name;
    group.add(mesh);
  };
  strip('concrete-road', -rail, rail, 0, (f, i) => {
    const colors = [
      ['#414954', '#424b55', '#444c56'], ['#4e4847', '#4f4948', '#514a48'],
      ['#494653', '#4a4654', '#4b4856'], ['#3f4659', '#40485a', '#424a5b'],
    ];
    return colors[f.floor][Math.floor(i / 5) % 3];
  }, 0, 0, true);
  for (const side of [-1, 1]) {
    strip('deck-fascia', rail * side, rail * side, 0, () => '#222a38', -1, 0);
    strip('painted-fascia', (rail + 0.025) * side, (rail + 0.025) * side, 0,
      (f) => FLOOR[f.floor].ink, -0.75, -0.56);
    strip('concrete-barrier', rail * side, rail * side, 0, () => '#596174', 0, 0.67);
    strip('barrier-trim', (rail - 0.10) * side, (rail + 0.12) * side, 0.68, (f) => FLOOR[f.floor].ink);
    strip('wayfinding-line', (roadHalf - 0.22) * side, roadHalf * side, 0.016, (f) => FLOOR[f.floor].paint);
  }

  const addAt = (f: Frame, color: string, side: number, forward: number,
    up: number, w: number, h: number, d: number, rotate = 0) =>
    box(color, f.x + side * f.dz + forward * f.dx, f.y + up,
      f.z - side * f.dx + forward * f.dz, w, h, d, f.yaw + rotate);
  const at = (s: number) => frames[Math.round(s * n / midnightCtrl.length) % n];
  const board = (f: Frame, text: string, color: string, side: number, up: number, w: number,
    forward = 0, h = w * 0.25) => {
    const panel = sign(text, color, w, h);
    panel.position.set(f.x + side * f.dz + forward * f.dx, f.y + up, f.z - side * f.dx + forward * f.dz);
    panel.rotation.y = f.yaw + Math.PI;
    group.add(panel);
  };
  const portal = (f: Frame, text: string, floor: number) => {
    for (const side of [-1, 1]) {
      addAt(f, '#232e3e', side * (rail + 0.42), 0, 2.15, 0.72, 4.3, 1.05);
      addAt(f, FLOOR[floor].ink, side * (rail - 0.01), -0.53, 2.25, 0.3, 1.6, 0.08);
    }
    addAt(f, '#273244', 0, 0.09, 4.65, rail * 2 + 1.6, 1.25, 1.18);
    addAt(f, FLOOR[floor].paint, 0, 0, 4.01, rail * 2, 0.06, 0.59);
    board(f, text, FLOOR[floor].paint, 0, 4.65, 6.9, -0.53, 1.19);
  };
  portal(at(0), 'MIDNIGHT SPIRAL', 0);
  portal(at(7.6), FLOOR[1].label, 1);
  portal(at(15.8), FLOOR[2].label, 2);
  portal(at(24.2), FLOOR[3].label, 3);
  portal(at(39), 'EXIT  /  DOWN', 3);
  for (let j = -6; j < 6; j++) for (let k = 0; k < 2; k++) {
    const f = at(0);
    addAt(f, (j + k) % 2 ? '#e0dce1' : '#222b39', (j + 0.5) * 0.8, (k - 0.5) * 0.8,
      0.021, 0.8, 0.027, 0.8);
  }
  const pools: number[] = [], poolColors: number[] = [];
  const lightPool = (f: Frame) => {
    const color = new THREE.Color(FLOOR[f.floor].paint);
    const put = (side: number, along: number, alpha: number) => {
      const x = f.x + side * f.dz + along * f.dx;
      const z = f.z - side * f.dx + along * f.dz;
      pools.push(x, groundAt(x, z) + 0.027, z);
      poolColors.push(color.r, color.g, color.b, alpha);
    };
    const center = rail - 1.55;
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6, b = (k + 1) * Math.PI / 6;
      put(center, 0, 0.31);
      put(center + 1.45 * Math.cos(a), 3.8 * Math.sin(a), 0);
      put(center + 1.45 * Math.cos(b), 3.8 * Math.sin(b), 0);
    }
  };
  let spaced = 0, station = 0;
  for (let i = 0; i < n; i++) {
    const f = frames[i], next = frames[(i + 1) % n];
    spaced += Math.hypot(f.x - next.x, f.z - next.z);
    if (spaced < 1.55) continue;
    spaced = 0;
    station++;
    const level = FLOOR[f.floor], covered = f.s < 24 && station % 2 === 0;
    for (const side of [-1, 1]) {
      const out = side * rail;
      colliders.push({ x: f.x + out * f.dz, z: f.z - out * f.dx, r: 0.36, solidDuringPower: true });
      if (station % 3 === 0) {
        addAt(f, '#657086', out, 0, 0.95, 0.24, 0.65, 0.29);
        addAt(f, level.paint, out - side * 0.07, 0, 1.29, 0.13, 0.06, 0.34);
      }
      if (station % 12 === 0) {
        addAt(f, '#252d3b', out, 0, (f.y - 1.5) * -0.5, 0.85, f.y + 1.5, 0.95);
        addAt(f, level.ink, out, 0, -0.43, 0.97, 0.37, 1.05);
      }
    }
    if (station % 4 === 0) addAt(f, '#b9a9a4', 0, 0, 0.015, 0.12, 0.019, 2.4);
    if (station % 7 === 0) addAt(f, '#353c49', 0, 0, 0.009, rail * 2, 0.009, 0.073);
    if (station % 8 === 0) {
      lightPool(f);
      addAt(f, '#202b3d', rail, 0, 1.25, 0.2, 2.5, 0.27);
      addAt(f, '#efe4d0', rail - 0.28, 0, 2.54, 0.76, 0.13, 0.31);
      addAt(f, level.ink, rail - 0.16, 0, 0.44, 0.13, 0.17, 0.8);
      addAt(f, level.ink, rail - 0.17, 0, 0.017, 0.35, 0.010, 2.4);
      for (let k = 0; k < 3; k++) {
        addAt(f, '#2d3545', rail - 0.44, (k - 1) * 0.15, 0.023, 0.31, 0.012, 0.05);
      }
    }
    if (covered) {
      const canopy = (station % 16 < 12);
      addAt(f, '#30384a', rail + 1.42, 0, -0.22, 3.2, 0.41, 4.05);
      addAt(f, canopy ? '#3d4556' : '#323b4f', rail + 2.38, 0, 3.78, 4.05, 0.48, 4.05);
      addAt(f, level.ink, rail + 0.42, 0, 3.53, 0.17, 0.38, 4.05);
      addAt(f, '#535d71', rail + 2.13, 0, 3.81, 3.6, 0.31, 0.21);
      if (station % 4 === 0) {
        addAt(f, '#576176', rail + 1.24, 0, 1.7, 0.38, 3.5, 0.48);
        addAt(f, '#171f30', rail + 1.18, 0, 0.72, 0.49, 1.1, 0.55);
        addAt(f, level.paint, rail + 1.18, 0, 1.3, 0.51, 0.25, 0.57);
        addAt(f, '#d4c9ba', rail + 2.22, 0, 3.51, 0.22, 0.09, 1.78);
      }
      if (station % 8 === 2) {
        const parked = ['#8c5157', '#657587', '#809396', '#a1946a'][Math.floor(station / 8) % 4];
        addAt(f, '#222633', rail + 2.1, 0, 0.23, 1.5, 0.5, 2.7);
        addAt(f, parked, rail + 2.1, 0, 0.52, 1.52, 0.39, 2.75);
        addAt(f, '#333e54', rail + 2.1, 0.08, 0.85, 1.22, 0.28, 1.4);
        addAt(f, '#d37c59', rail + 2.1, -1.37, 0.54, 1.22, 0.13, 0.07);
      }
    }
    if (f.s >= 24 && f.s < 38 && station % 13 === 0) {
      const side = -1;
      addAt(f, '#3d475b', side * (rail + 1.35), 0, -0.16, 2.7, 0.32, 5.2);
      addAt(f, '#697588', side * (rail + 2.55), 0, 0.22, 0.2, 0.43, 5.2);
      addAt(f, '#252d40', side * (rail + 1.48), 0, 0.42, 0.89, 0.82, 2.1);
      addAt(f, '#536f73', side * (rail + 1.48), 0, 0.82, 0.72, 0.16, 1.86);
    }
  }
  for (const [s, floor] of [[3.9, 0], [11, 1], [18.9, 2], [28.5, 3]]) {
    const f = at(s), level = FLOOR[floor];
    board(f, level.label, level.paint, -rail + 0.05, 2.1, 3.4);
    addAt(f, '#30394b', -rail - 0.06, 0.09, 1.18, 0.35, 2.37, 0.42);
    for (let j = -1; j <= 1; j++) {
      addAt(f, level.paint, j * 1.05 - roadHalf / 2, 1.1, 0.028, 0.14, 0.02, 1.2, -0.72);
      addAt(f, level.paint, j * 1.05 - roadHalf / 2, 2, 0.028, 0.14, 0.02, 1.2, 0.72);
    }
  }
  const poolGeo = new THREE.BufferGeometry();
  poolGeo.setAttribute('position', new THREE.Float32BufferAttribute(pools, 3));
  poolGeo.setAttribute('color', new THREE.Float32BufferAttribute(poolColors, 4));
  const poolMesh = new THREE.Mesh(poolGeo, new THREE.MeshBasicMaterial({
    vertexColors: true, side: THREE.DoubleSide, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -1,
  }));
  group.add(poolMesh);
  finishBoxes(group, batches);

  const skid = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.85),
    new THREE.MeshBasicMaterial({ color: '#22222e', transparent: true, opacity: 0.56, depthWrite: false }), 640);
  skid.count = 0;
  skid.frustumCulled = false;
  group.add(skid);
  const decal = new THREE.Object3D();
  decal.rotation.order = 'YXZ';
  decal.rotation.x = -Math.PI / 2;
  let mark = 0, lastX = Infinity, lastZ = Infinity;
  return {
    group, colliders, track, start, roadHalf, half, sky: '#111831',
    minimapPath: track.filter((_, i) => i % 3 === 0), groundAt, roadAt,
    kerbAt(x, z) {
      const { d2 } = project(x, z);
      return d2 >= (roadHalf - 0.65) ** 2 && d2 <= rail ** 2;
    },
    update() {},
    addSkid(x, z, angle, strength) {
      if (Math.hypot(x - lastX, z - lastZ) < 0.42) return;
      lastX = x; lastZ = z;
      for (const side of [-0.7, 0.7]) {
        const sx = x + Math.cos(angle) * side, sz = z - Math.sin(angle) * side;
        decal.position.set(sx, groundAt(sx, sz) + 0.036, sz);
        decal.rotation.y = angle;
        decal.scale.y = 0.7 + Math.min(strength, 1) * 0.45;
        decal.updateMatrix();
        skid.setMatrixAt(mark, decal.matrix);
        mark = (mark + 1) % skid.instanceMatrix.count;
      }
      skid.count = Math.min(skid.count + 2, skid.instanceMatrix.count);
      skid.instanceMatrix.needsUpdate = true;
    },
    clearSkid() { skid.count = mark = 0; lastX = lastZ = Infinity; },
  };
}
