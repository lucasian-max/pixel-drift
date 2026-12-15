import * as THREE from 'three';
import type { Collider, MapDef } from './world';
import { buildPassRail } from './passRail';
import type { RailSound } from './passRail';

export const LAST_TRAIN_ID = 'last-train';
export const RAIL_Z = -56;
const BRIDGE = { left: 75, right: 96, halfSpan: 8 };
const TRAIN_CARS = 5;
const CAR_SPACING = 7.35;
const ROAD_HALF = 4.6;
const smooth = THREE.MathUtils.smoothstep;
type Point = { x: number; z: number };
type Racer = Point & { speed?: number; trackIndex?: number };

export const lastTrainMap: MapDef = {
  id: LAST_TRAIN_ID, name: 'Last Train Pass', roadHalf: ROAD_HALF, world: 244, groundPad: 12,
  startNear: [54, -81],
  ctrl: [
    [58, -81], [30, -82], [-6, -82], [-40, -81], [-70, -79], [-85, -75], [-92, -65],
    [-92, -54], [-85, -45], [-71, -41], [-43, -40], [-12, -39], [16, -37], [35, -34],
    [46, -28], [48, -19], [43, -12], [31, -9], [4, -9], [-28, -8], [-59, -7],
    [-74, -3], [-81, 7], [-81, 17], [-74, 26], [-61, 29], [-36, 30], [-10, 34],
    [13, 40], [36, 45], [57, 42], [73, 30], [83, 11], [87, -13], [88, -36],
    [87, -53], [83, -65], [75, -75],
  ],
  palette: {
    grass: '#283545', tones: ['#314252', '#2b3b48', '#32484e', '#232f3d', '#41545c'],
    bladeA: '#53646b', bladeB: '#31444d',
    sand: '#576275', water: '#263e58', waterLt: 'rgba(98,163,196,0.45)',
    shoulder: '#606078', asphalt: '#404253', grainA: '#565a6f', grainB: '#333446',
    line: '#b7dded', kerbA: '#d8e5e3', kerbB: '#be6554',
  },
  sky: '#222942', tint: '#9daac5', props: { trees: 0, rocks: 0, buildings: 0, lampStride: 0, rockScale: 1 },
  dressing: {
    rows: [
      { near: [-57, -80], metres: 35, side: -1, offset: 9, step: 3.7, scale: 1.3 },
      { near: [88, -25], metres: 32, side: 1, offset: 10, step: 4.7, scale: 1.35 },
      { near: [20, -37], metres: 41, side: 1, offset: 10, step: 4.4, scale: 1.32 },
      { near: [-31, -8], metres: 35, side: 1, offset: 12, step: 4.3, scale: 1.45 },
      { near: [-51, 29], metres: 26, side: -1, offset: 8.5, step: 3.8, scale: 1.5 },
      { near: [48, 44], metres: 33, side: -1, offset: 9, step: 4.1, scale: 1.55 },
    ],
    groves: [
      { x: -54, z: -102, r: 13, n: 25, scale: 1.25 }, { x: 15, z: -105, r: 15, n: 24, scale: 1.4 },
      { x: -48, z: 9, r: 12, n: 27, scale: 1.1 }, { x: 19, z: 19, r: 12, n: 25, scale: 1.2 },
      { x: -70, z: 56, r: 18, n: 19, scale: 1.15 }, { x: 19, z: 65, r: 29, n: 18, scale: 1.05 },
      { x: 105, z: 20, r: 10, n: 20, scale: 1.5 }, { x: -109, z: -34, r: 11, n: 24, scale: 1.5 },
      { x: -39, z: -91, r: 5, n: 11, scale: 1.4 }, { x: 47, z: -91, r: 8, n: 18, scale: 1.25 },
      { x: 63, z: -19, r: 9, n: 20, scale: 1.45 }, { x: -63, z: -23, r: 8, n: 16, scale: 1.35 },
      { x: -95, z: 24, r: 10, n: 18, scale: 1.55 }, { x: 71, z: 17, r: 8, n: 15, scale: 1.25 },
    ],
    beds: [{ x: -109, z: -64, r: 8, n: 10 }, { x: 61, z: 22, r: 8, n: 10 }, { x: 68, z: -99, r: 9, n: 11 }],
    open: [{ x: -20, z: -55, r: 19 }, { x: 32, z: -55, r: 17 }, { x: 86, z: RAIL_Z, r: 13 }],
  },
};

function grade(x: number, z: number) {
  const shelves = 3 + 12 * smooth(z, -76, -43) + 15 * smooth(z, -36, -12)
    + 18 * smooth(z, -4, 28) + 6 * smooth(z, 27, 48);
  const descent = 3 + 13 * smooth(z, -81, -64) + 16 * smooth(z, -50, -15)
    + 22 * smooth(z, -15, 31);
  return THREE.MathUtils.lerp(shelves, descent, smooth(x, 60, 82));
}

export function onRailBridge(x: number, z: number) {
  return x >= BRIDGE.left && x <= BRIDGE.right && Math.abs(z - RAIL_Z) < BRIDGE.halfSpan;
}

export function passTerrainHeight(x: number, z: number) {
  const trench = (1 - smooth(Math.abs(z - RAIL_Z), 3.8, BRIDGE.halfSpan))
    * smooth(x, 64, 73) * (1 - smooth(x, 105, 117));
  const gulch = smooth(x, -71, -58) * (1 - smooth(x, 50, 64))
    * (1 - smooth(Math.abs(z + 24), 2, 10));
  const back = smooth(z, 52, 105) * (19 + Math.sin(x * 0.087) * 8 + Math.cos(x * 0.18) * 3);
  const rim = smooth(Math.abs(x), 108, 127) * (5 + Math.sin(z * 0.11) * 3);
  const summitScarp = smooth(x, 1, 17) * (1 - smooth(x, 49, 68))
    * smooth(z, 14, 22) * (1 - smooth(z, 31 + Math.sin(x * 0.26), 37 + Math.sin(x * 0.26)));
  return THREE.MathUtils.lerp(grade(x, z) - 7 * gulch - 12 * summitScarp, 1.2, trench) + back + rim;
}

export function passDriveHeight(x: number, z: number) {
  return onRailBridge(x, z) ? grade(x, z) : passTerrainHeight(x, z);
}

const DECK_LIFT = 0.02;
export function passDeckHeight(x: number, z: number) {
  return onRailBridge(x, z) ? grade(x, z) + DECK_LIFT : undefined;
}

export function paintPassGround(ctx: CanvasRenderingContext2D, size: number, ppu: number) {
  const tones = ['#182639', '#24344a', '#34475c', '#42576b', '#536b7c'];
  const frost = ['#586f88', '#748fa7', '#9bb2c3', '#b0c7d3'];
  const cliff = ['#141d30', '#253049', '#44536e', '#667992', '#8496a9'];
  const step = Math.ceil(ppu * 0.8);
  for (let j = 0; j < size; j += step) for (let i = 0; i < size; i += step) {
    const x = (i - size / 2) / ppu, z = (j - size / 2) / ppu;
    const elevation = passTerrainHeight(x, z);
    const contour = Math.sin(elevation * 1.6 + x * 0.13) * 0.52;
    const field = Math.sin(x * 0.09 + z * 0.24) * 0.55 + Math.sin(x * 0.28 - z * 0.18) * 0.32;
    const slope = passTerrainHeight(x, z + 0.8) - elevation;
    const index = THREE.MathUtils.clamp(Math.floor(1.1 + contour + field + elevation / 15), 0, tones.length - 1);
    const ice = Math.sin(x * 0.32 + z * 0.18) * 0.42 + Math.cos(z * 0.54 - x * 0.05) * 0.4
      + Math.sin(x * 0.1 + z * 0.08) * 0.55 + Math.sin(x * 2.3 - z * 1.8) * 0.115;
    const threshold = 1.07 - 0.78 * smooth(elevation, 12, 54);
    const river = -98 + 3.4 * Math.sin(x * 0.06) + 1.6 * Math.sin(x * 0.14);
    ctx.fillStyle = Math.abs(z - river) < 2.5 ? (field > 0.23 ? '#3b5973' : '#263e58')
      : Math.abs(slope) > 0.65 ? cliff[THREE.MathUtils.clamp(Math.floor(2 + slope * 1.7 + contour + field), 0, 4)]
      : ice > threshold && elevation > 11
        ? frost[Math.min(3, Math.floor((ice - threshold) * 10))] : tones[index];
    ctx.fillRect(i, j, step, step);
  }
  for (const [x, z, rx, rz] of [[-2, -99, 98, 15], [-12, -24, 58, 11], [32, 25, 34, 10]]) {
    ctx.save();
    ctx.translate(size / 2 + x * ppu, size / 2 + z * ppu);
    ctx.scale(rx * ppu, rz * ppu);
    const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    haze.addColorStop(0, 'rgba(16,29,53,0.74)');
    haze.addColorStop(0.55, 'rgba(25,43,69,0.55)');
    haze.addColorStop(1, 'rgba(31,52,76,0)');
    ctx.fillStyle = haze;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
}

const STEEL = 0x687488, DARK = 0x242838, CREAM = 0xffde9f, AMBER = 0xffab60;
const WOOD = 0x514052, MASONRY = 0x536075, MORTAR = 0x343e53, RED = 0xa74649;
export const RAIL_BOX = new THREE.BoxGeometry();

class Boxes {
  private layers = new Map<number, THREE.Matrix4[]>();
  private dummy = new THREE.Object3D();

  box(color: number, x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0, pitch = 0) {
    const o = this.dummy;
    o.position.set(x, y, z);
    o.rotation.set(0, yaw, pitch, 'YXZ');
    o.scale.set(w, h, d);
    o.updateMatrix();
    const layer = this.layers.get(color) ?? [];
    layer.push(o.matrix.clone());
    this.layers.set(color, layer);
  }

  attach(root: THREE.Group) {
    for (const [color, matrices] of this.layers) {
      const mesh = new THREE.InstancedMesh(RAIL_BOX, new THREE.MeshBasicMaterial({ color, toneMapped: false }), matrices.length);
      matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
      root.add(mesh);
    }
  }
}

function signTexture(label: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 192; canvas.height = 48;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#edaf76'; ctx.fillRect(0, 0, 192, 48);
  ctx.fillStyle = '#2b2a3d'; ctx.fillRect(3, 3, 186, 42);
  ctx.fillStyle = '#fff0b7'; ctx.font = 'bold 25px monospace'; ctx.textAlign = 'center';
  ctx.fillText(label, 96, 33, 176);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = map.minFilter = THREE.NearestFilter;
  return map;
}

function stationNameTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffcc82'; ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#171623'; ctx.fillRect(6, 6, 244, 244);
  ctx.fillStyle = '#fff5d4'; ctx.font = '900 64px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('LANTERN', 128, 110, 226);
  ctx.fillText('VALLEY', 128, 200, 226);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  return map;
}

function sign(label: string, width: number, height: number, twoSided = false, map = signTexture(label)) {
  const geometry = new THREE.PlaneGeometry(width, height);
  const material = new THREE.MeshBasicMaterial({ map, toneMapped: false });
  const board = new THREE.Group();
  board.name = label;
  board.add(new THREE.Mesh(geometry, material));
  if (twoSided) {
    const back = new THREE.Mesh(geometry, material);
    back.rotation.y = Math.PI;
    board.add(back);
  }
  return board;
}

function chevronTexture(left: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = 80; canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#292537'; ctx.fillRect(0, 0, 80, 32);
  ctx.fillStyle = '#ffca80';
  ctx.fillRect(0, 0, 80, 3); ctx.fillRect(0, 29, 80, 3);
  for (let k = 0; k < 3; k++) for (let row = 0; row < 12; row++) {
    const offset = Math.min(row, 11 - row) * 2;
    ctx.fillRect(12 + k * 20 + (left ? 10 - offset : offset), 4 + row * 2, 8, 2);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = map.minFilter = THREE.NearestFilter;
  return new THREE.MeshBasicMaterial({ map, toneMapped: false, side: THREE.DoubleSide });
}

function buildTrain() {
  const cars: THREE.Group[] = [];
  for (let i = 0; i < TRAIN_CARS; i++) {
    const root = new THREE.Group();
    root.name = i === 0 ? 'last-train-locomotive' : `last-train-coach-${i}`;
    const b = new Boxes();
    const box = (color: number, x: number, y: number, z: number, w: number, h: number, d: number) =>
      b.box(color, x, y, z, w, h, d);
    box(DARK, 0, 0.54, 0, 6.6, 0.26, 1.92);
    box(STEEL, -3.55, 0.5, 0, 0.85, 0.16, 0.26);
    for (const z of [-0.84, 0.84]) for (const x of [-2.44, -1.65, 1.65, 2.44]) {
      box(DARK, x, 0.35, z, 0.62, 0.53, 0.26);
      box(STEEL, x, 0.35, z * 1.15, 0.2, 0.2, 0.06);
    }
    if (i === 0) {
      box(RED, 0.27, 1.41, 0, 5.9, 1.69, 2.06);
      box(DARK, -1.63, 2.69, 0, 2.55, 0.26, 2.04);
      box(0x914d54, -1.63, 2.83, 0, 2.4, 0.13, 1.64);
      box(0xd87b56, 1.43, 2.19, 0, 3.4, 0.2, 1.93);
      box(0x332b3c, 0.9, 2.32, 0, 1.42, 0.08, 1.47);
      for (let k = 0; k < 5; k++) box(0xb06854, 0.39 + 0.25 * k, 2.37, 0, 0.11, 0.045, 1.36);
      box(0x2c2538, 2.33, 2.49, 0, 0.34, 0.42, 0.41);
      box(STEEL, 3.23, 0.74, 0, 0.25, 0.32, 2.5);
      box(AMBER, 3.21, 1.94, 0, 0.18, 0.5, 0.65);
      box(0xfff1bc, 3.29, 2.16, 0, 0.23, 0.26, 0.49);
      for (const side of [-1, 1]) {
        const z = side * 1.04;
        box(0x463141, -1.67, 2.37, z, 2.36, 0.65, 0.16);
        box(AMBER, -1.63, 2.43, z, 2.13, 0.51, 0.23);
        box(0xffedaf, -1.63, 2.58, z, 2.06, 0.23, 0.27);
        box(DARK, -1.63, 2.48, z * 1.14, 0.13, 0.52, 0.11);
        box(CREAM, 0.34, 1.08, z, 5.46, 0.17, 0.09);
        box(0xffd596, 3.22, 1.2, side * 0.74, 0.16, 0.23, 0.23);
        for (let k = 0; k < 6; k++) box(0x512e42, 0.25 + k * 0.35, 1.63, z, 0.13, 0.4, 0.04);
      }
    } else {
      box(i % 2 ? 0x825058 : 0x644958, 0, 1.45, 0, 6.5, 1.85, 2.04);
      box(DARK, 0, 2.47, 0, 6.65, 0.24, 2.01);
      box(0x555265, 0, 2.64, 0, 6.46, 0.15, 1.59);
      box(0x646379, 0, 2.73, 0, 5.7, 0.05, 0.17);
      for (const z of [-1.045, 1.045]) {
        box(0xcf7661, 0, 1.19, z, 6.28, 0.12, 0.10);
        box(AMBER, 0, 2.09, z, 5.76, 0.50, 0.23);
        box(0xffeead, 0, 2.27, z, 5.63, 0.23, 0.29);
        for (let k = -2; k <= 2; k++) {
          box(k === -1 && i === 2 ? 0x95656c : CREAM, k * 1.13, 2.05, z * 1.12, 0.94, 0.43, 0.08);
          box(0x583f50, k * 1.13 + 0.55, 2.16, z * 1.17, 0.14, 0.62, 0.12);
        }
      }
      if (i === TRAIN_CARS - 1) for (const z of [-0.68, 0.68]) box(0xff6861, -3.28, 1.65, z, 0.17, 0.41, 0.36);
    }
    b.attach(root);
    cars.push(root);
  }
  return cars;
}

export function buildLastTrainScenery(texture: THREE.Texture, groundSize: number, track: Point[]) {
  const group = new THREE.Group();
  group.name = 'last-train-railway';
  const b = new Boxes();
  const box = b.box.bind(b);
  const colliders: Collider[] = [];

  const deck = new THREE.PlaneGeometry(BRIDGE.right - BRIDGE.left, BRIDGE.halfSpan * 2, 14, 16);
  deck.rotateX(-Math.PI / 2);
  const pos = deck.attributes.position, uv = deck.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + (BRIDGE.left + BRIDGE.right) / 2, z = pos.getZ(i) + RAIL_Z;
    pos.setXYZ(i, x, grade(x, z) + DECK_LIFT, z);
    uv.setXY(i, x / groundSize + 0.5, 0.5 - z / groundSize);
  }
  const surface = new THREE.Mesh(deck, new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
  surface.name = 'last-train-bridge-deck';
  group.add(surface);
  for (const x of [BRIDGE.left, BRIDGE.right]) {
    for (let z = RAIL_Z - 7; z <= RAIL_Z + 7; z++) {
      const y = grade(x, z);
      box(DARK, x, y - 0.32, z, 0.65, 0.68, 1.05);
      box(STEEL, x, y + 0.57, z, 0.31, 0.16, 1.05);
      if (z % 2 === 0) {
        box(MASONRY, x, y + 0.28, z, 0.47, 0.68, 0.45);
        box(AMBER, x, y + 0.44, z, 0.49, 0.11, 0.32);
        colliders.push({ x, z, r: 0.44 });
      }
    }
  }
  for (const z of [RAIL_Z - 5.7, RAIL_Z + 5.7]) {
    for (let x = 75.75; x < 96; x += 1.5) {
      const h = grade(x, z) - 0.28;
      box(MASONRY, x, h / 2, z, 1.53, h, 2.15);
      box(MORTAR, x, h * 0.62, z, 0.13, h * 0.76, 2.2);
    }
  }
  for (const z of [RAIL_Z - 3.4, RAIL_Z + 3.4]) {
    const h = grade(85.5, z) - 0.4;
    box(DARK, 85.5, h, z, 20.6, 0.36, 0.35);
    for (let x = 77; x <= 94; x += 3.6) box(AMBER, x, h - 0.19, z, 0.52, 0.12, 0.36);
  }

  const rail = buildPassRail(track, passTerrainHeight);
  const utility = new THREE.Group();
  utility.name = 'last-train-catenary';
  const masts = new Boxes();
  const segment = (color: number, a: THREE.Vector3, c: THREE.Vector3, h: number, width: number) => {
    const d = c.clone().sub(a), p = a.clone().lerp(c, 0.5);
    box(color, p.x, p.y, p.z, d.length() + 0.045, h, width, Math.atan2(-d.z, d.x),
      Math.atan2(d.y, Math.hypot(d.x, d.z)));
  };
  for (let s = 0; s < rail.length; s += 1.65) {
    const c = rail.at(s), t = rail.tangent(s);
    const a = rail.at(s - 0.825), d = rail.at(s + 0.825);
    const yaw = Math.atan2(-t.z, t.x);
    segment(0x545467, a.clone().add(new THREE.Vector3(0, 0.11, 0)),
      d.clone().add(new THREE.Vector3(0, 0.11, 0)), 0.25, 3.9);
    box(WOOD, c.x, c.y + 0.25, c.z, 0.34, 0.13, 2.95, yaw);
    for (const side of [-0.91, 0.91]) {
      const offset = new THREE.Vector3(-t.z * side, 0.38, t.x * side);
      segment(0x9c9ba6, a.clone().add(offset), d.clone().add(offset), 0.09, 0.15);
    }
    if (Math.abs(s - rail.crossing) < 21 && Math.round(s / 1.65) % 3 === 0) {
      const foot = passTerrainHeight(c.x, c.z);
      if (c.y - foot > 0.6) for (const side of [-1, 1]) {
        box(MASONRY, c.x - t.z * side * 1.29, (c.y + foot) / 2, c.z + t.x * side * 1.29,
          0.73, c.y - foot, 0.76, yaw);
      }
    }
  }
  for (let s = 12; s < rail.length; s += 13.2) {
    if (Math.abs(s - rail.crossing) < 17 || (s > rail.tunnels[0] - 11 && s < rail.tunnels[1] + 11)) continue;
    const p = rail.at(s), t = rail.tangent(s), yaw = Math.atan2(-t.z, t.x);
    const x = p.x - t.z * 2.85, z = p.z + t.x * 2.85;
    masts.box(STEEL, x, p.y + 2.2, z, 0.24, 4.8, 0.25);
    masts.box(0x9ea6b3, p.x - t.z * 1.42, p.y + 4.39, p.z + t.x * 1.42, 0.19, 0.2, 3.08, yaw);
    masts.box(CREAM, p.x, p.y + 4.12, p.z, 0.2, 0.36, 0.21);
    masts.box(AMBER, x, p.y + 1.7, z, 0.28, 0.19, 0.29);
    if (s + 13.2 < rail.length && Math.abs(s - rail.crossing) > 28) {
      const end = rail.at(s + 13.2), wire = new THREE.Vector3(0, 4.07, 0);
      segment(0x65748a, p.clone().add(wire), end.add(wire), 0.06, 0.06);
    }
  }
  masts.attach(utility);
  group.add(utility);

  rail.tunnels.forEach((distance, index) => {
    const tunnel = new THREE.Group();
    tunnel.name = 'last-train-tunnel';
    for (let d = -8; d <= 8; d += 1.55) {
      const at = rail.at(distance + d), t = rail.tangent(distance + d), yaw = Math.atan2(-t.z, t.x);
      for (const side of [-1, 1]) {
        box(MASONRY, at.x - t.z * side * 2.18, at.y + 2.13, at.z + t.x * side * 2.18,
          1.75, 4.33, 0.65, yaw);
        if (Math.abs(d) > 6.3) box(AMBER, at.x - t.z * side * 2.4, at.y + 3.31, at.z + t.x * side * 2.4,
          0.61, 0.25, 0.22, yaw);
      }
      box(Math.abs(d) > 6.3 ? STEEL : 0x343e54, at.x, at.y + 4.5, at.z, 1.8, 1.05, 5.1, yaw);
      box(0x5c677c, at.x, at.y + 5.09, at.z, 1.76, 0.23, 3.85, yaw);
    }
    const name = sign(index ? 'WOLF CUT / 1897' : 'BLUE ICE TUNNEL', 5.9, 1.27);
    const p = rail.at(index === 1 ? distance + 5 : distance);
    name.position.set(p.x, p.y + 5.49, p.z);
    name.rotation.x = -Math.PI / 2;
    tunnel.add(name);
    group.add(tunnel);
  });

  const depot = rail.at(rail.station);
  const station = new THREE.Group();
  station.name = 'last-train-station';
  const stationSign = sign('LANTERN VALLEY', 6.6, 5.3, false, stationNameTexture());
  stationSign.position.set(depot.x, depot.y + 5.85, depot.z + 8.48);
  stationSign.rotation.x = -Math.PI / 2;
  stationSign.rotateZ(Math.PI / 2);
  station.add(stationSign);
  const depotBoxes = new Boxes();
  const depotBox = (color: number, x: number, y: number, z: number, w: number, h: number, d: number) =>
    depotBoxes.box(color, depot.x + x, depot.y + y, depot.z + z, w, h, d);
  depotBox(MASONRY, 0, 0.28, 4.5, 31, 0.62, 5.2);
  depotBox(CREAM, 0, 0.63, 2.26, 31, 0.08, 0.15);
  depotBox(0x6e6676, 0, 2.33, 8.3, 12, 3.5, 3.6);
  depotBox(DARK, 0, 4.2, 8.3, 13.5, 0.43, 4.65);
  depotBox(0x55637a, 0, 4.58, 8.48, 12.7, 0.34, 2.8);
  depotBox(DARK, 0, 5.25, 8.48, 5.55, 1.17, 6.85);
  for (let i = -2; i <= 2; i++) {
    depotBox(i === 0 ? DARK : CREAM, i * 2.02, 2.18, 6.46, 1.23, i === 0 ? 2.3 : 1.02, 0.14);
    depotBox(WOOD, i * 2.02, 2.18, 6.37, 0.09, 1.1, 0.14);
  }
  const clock = new THREE.Group();
  clock.position.set(depot.x + 7.1, depot.y + 3.5, depot.z + 5.25);
  clock.rotation.x = -0.72;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.86, 12), new THREE.MeshBasicMaterial({ color: CREAM }));
  clock.add(face);
  for (const [angle, length] of [[0.4, 0.62], [-1.63, 0.38]]) {
    const hand = new THREE.Mesh(RAIL_BOX, new THREE.MeshBasicMaterial({ color: DARK }));
    hand.scale.set(0.1, length, 0.06);
    hand.position.set(-Math.sin(angle) * length / 2, Math.cos(angle) * length / 2, 0.055);
    hand.rotation.z = angle;
    clock.add(hand);
  }
  station.add(clock);
  for (const [i, x] of [-12, -8.4, 4.6, 10.2, 13.1].entries()) {
    const z = 3.5 + 0.4 * (i % 2);
    depotBox(0x424154, x, 1.19, z, 0.42, 1.18, 0.48);
    depotBox(0xa37465, x, 1.94, z, 0.38, 0.38, 0.38);
    depotBox(AMBER, x + 0.32, 1.08, z - 0.09, 0.29, 0.33, 0.25);
  }
  for (const z of [5.0, 6.65]) depotBox(STEEL, -24.5, 0.29, z, 17, 0.12, 0.13);
  for (let x = -32; x < -16; x++) depotBox(WOOD, x, 0.18, 5.85, 0.27, 0.12, 2.35);
  depotBox(0x834834, -27, 1.2, 5.85, 6.8, 1.75, 2.05);
  depotBox(0x54404d, -27, 2.14, 5.85, 6.95, 0.29, 2.18);
  for (let x = -29.3; x < -24; x += 1.1) depotBox(DARK, x, 1.65, 4.79, 0.69, 0.43, 0.12);
  for (const dx of [-1.13, 1.13]) for (const z of [8.35, 10.15]) {
    depotBox(STEEL, 12 + dx, 1.88, z, 0.24, 3.8, 0.24);
  }
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 1.8, 12),
    new THREE.MeshBasicMaterial({ color: 0x705365 }));
  tank.position.set(depot.x + 12, depot.y + 4.45, depot.z + 9.25);
  station.add(tank);
  const tankRoof = new THREE.Mesh(new THREE.ConeGeometry(1.71, 0.61, 12),
    new THREE.MeshBasicMaterial({ color: 0x8096a6 }));
  tankRoof.position.copy(tank.position).y += 1.2;
  station.add(tankRoof);
  depotBox(0xc58162, -33, 0.76, 5.85, 0.26, 1.45, 2.55);
  depotBox(STEEL, -32.5, 0.37, 5.85, 0.9, 0.31, 2.54);
  depotBoxes.attach(station);
  group.add(station);

  const bridgeSignal = new THREE.Group();
  bridgeSignal.name = 'last-train-bridge-signal';
  const sp = rail.at(rail.crossing - 10);
  box(DARK, sp.x, sp.y + 1.7, sp.z + 2.4, 0.23, 3.4, 0.24);
  box(STEEL, sp.x, sp.y + 3.5, sp.z + 2.4, 0.69, 1.15, 0.69);
  const signalLamp = new THREE.Mesh(RAIL_BOX, new THREE.MeshBasicMaterial({ color: 0x72d9ae, toneMapped: false }));
  signalLamp.position.set(sp.x, sp.y + 3.56, sp.z + 2.4);
  signalLamp.scale.set(0.77, 0.3, 0.77);
  bridgeSignal.add(signalLamp);
  const gate = new THREE.Group();
  gate.position.set(sp.x - 2.6, sp.y + 1.48, sp.z + 4.1);
  for (let i = 0; i < 7; i++) {
    const stripe = new THREE.Mesh(RAIL_BOX, new THREE.MeshBasicMaterial({ color: i % 2 ? CREAM : RED }));
    stripe.position.x = i * 0.34;
    stripe.scale.set(0.34, 0.17, 0.14);
    gate.add(stripe);
  }
  box(STEEL, gate.position.x, sp.y + 0.77, gate.position.z, 0.35, 1.55, 0.36);
  bridgeSignal.add(gate);
  group.add(bridgeSignal);
  const boxX = 98, boxZ = -50, boxY = passTerrainHeight(boxX, boxZ);
  box(0x684652, boxX, boxY + 1.55, boxZ, 4.9, 3.1, 3.7);
  box(0x42495d, boxX, boxY + 3.22, boxZ, 5.3, 0.32, 4.1);
  box(CREAM, boxX, boxY + 2.22, boxZ - 1.88, 3.35, 1.08, 0.1);
  for (const offset of [-1, 0, 1]) box(DARK, boxX + offset, boxY + 2.22, boxZ - 1.96, 0.1, 1.15, 0.12);
  const signalBoxSign = sign('SIGNAL BOX 7', 4.3, 0.92);
  signalBoxSign.position.set(boxX, boxY + 3.4, boxZ);
  signalBoxSign.rotation.x = -Math.PI / 2;
  group.add(signalBoxSign);

  const poolGeo = new THREE.CircleGeometry(5.4, 28, 0, 2 * Math.PI);
  poolGeo.rotateX(-Math.PI / 2);
  const poolCanvas = document.createElement('canvas');
  poolCanvas.width = poolCanvas.height = 64;
  const ctx = poolCanvas.getContext('2d')!;
  const glow = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  glow.addColorStop(0, 'rgba(255,189,115,0.52)');
  glow.addColorStop(0.45, 'rgba(255,189,115,0.23)');
  glow.addColorStop(1, 'rgba(255,189,115,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, 64, 64);
  const poolTex = new THREE.CanvasTexture(poolCanvas);
  poolTex.colorSpace = THREE.SRGBColorSpace;
  const poolMat = new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, depthWrite: false, toneMapped: false });
  const pool = (x: number, z: number, scale = 1) => {
    const geo = poolGeo.clone(), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const wx = x + p.getX(i) * scale, wz = z + p.getZ(i) * scale;
      p.setXYZ(i, wx, passDriveHeight(wx, wz) + 0.075, wz);
    }
    const mesh = new THREE.Mesh(geo, poolMat);
    mesh.renderOrder = 2;
    group.add(mesh);
  };
  const point = (i: number) => track[(i + track.length) % track.length];
  const basis = (i: number) => {
    const a = point(i - 3), c = point(i + 3);
    const len = Math.hypot(c.x - a.x, c.z - a.z);
    return { x: (c.x - a.x) / len, z: (c.z - a.z) / len };
  };
  const nearby = (x: number, z: number, clearance: number) =>
    track.some(p => (p.x - x) ** 2 + (p.z - z) ** 2 < clearance ** 2);
  const shoulder = (i: number, offset: number) => {
    const p = point(i), t = basis(i);
    const x = p.x + t.z * offset, z = p.z - t.x * offset;
    return { x, y: passDriveHeight(x, z), z };
  };
  const roadside = new THREE.Group();
  roadside.name = 'last-train-roadside';
  const barriers = new Boxes();
  for (let i = 0; i < track.length - 6; i += 5) {
    for (const side of [-1, 1]) {
      const p = shoulder(i, side * 6.4), q = shoulder(i + 5, side * 6.4);
      const x = (p.x + q.x) / 2, z = (p.z + q.z) / 2;
      const dx = q.x - p.x, dz = q.z - p.z, dy = q.y - p.y;
      const len = Math.hypot(dx, dz), yaw = Math.atan2(-dz, dx);
      if (!((side === -1 && (z < -65 || (x < -58 && z > -36) || z > 28))
        || (side === 1 && ((z > -40 && z < -27) || x > 72)))) continue;
      if (Math.abs(z - RAIL_Z) < 8.6 || nearby(x, z, ROAD_HALF + 0.9)) continue;
      barriers.box(DARK, p.x, p.y + 0.37, p.z, 0.18, 0.9, 0.19);
      barriers.box(STEEL, x, (p.y + q.y) / 2 + 0.66, z, Math.hypot(len, dy) + 0.08, 0.23, 0.22, yaw, Math.atan2(dy, len));
      barriers.box(0xa3b4c4, x, (p.y + q.y) / 2 + 0.76, z, Math.hypot(len, dy) + 0.08, 0.06, 0.24, yaw, Math.atan2(dy, len));
      if (i % 20 === 0) barriers.box(AMBER, p.x, p.y + 0.8, p.z, 0.26, 0.11, 0.27);
    }
  }
  barriers.attach(roadside);
  group.add(roadside);
  const lamp = (x: number, z: number, tx: number, tz: number) => {
    const y = passDriveHeight(x, z);
    const dx = tx - x, dz = tz - z;
    const span = Math.hypot(dx, dz);
    box(DARK, x, y + 2.08, z, 0.23, 4.16, 0.23);
    box(STEEL, (x + tx) / 2, y + 4.08, (z + tz) / 2, span, 0.14, 0.17, Math.atan2(-dz, dx));
    box(CREAM, tx, y + 3.98, tz, 0.7, 0.16, 0.51);
    pool(tx, tz, 1.3);
  };
  for (let i = 0; i < track.length - 15; i += 7) {
    const p = point(i), t = basis(i);
    for (const side of [-1, 1]) {
      const offset = ROAD_HALF + 0.5;
      const x = p.x + t.z * side * offset, z = p.z - t.x * side * offset;
      if (onRailBridge(x, z)) continue;
      const y = passDriveHeight(x, z);
      box(DARK, x, y + 0.26, z, 0.15, 0.62, 0.15);
      box(side === 1 ? CREAM : 0x9bd5e8, x, y + 0.56, z, 0.21, 0.18, 0.21);
    }
  }
  const chevrons = [chevronTexture(false), chevronTexture(true)];
  const chevronGeo = new THREE.PlaneGeometry(3.7, 1.5);
  for (const [hx, hz] of [[-92, -64], [48, -21], [-81, 10], [87, -51]]) {
    let apex = 0;
    for (let i = 1; i < track.length; i++) {
      if (Math.hypot(point(i).x - hx, point(i).z - hz) < Math.hypot(point(apex).x - hx, point(apex).z - hz)) apex = i;
    }
    const a = basis(apex - 19), c = basis(apex + 19);
    const left = a.x * c.z - a.z * c.x < 0;
    const outside = left ? -1 : 1;
    for (const step of [-41, -21, -3, 13]) {
      const i = apex + step, p = point(i), t = basis(i);
      const x = p.x + t.z * outside * (ROAD_HALF + 1.45), z = p.z - t.x * outside * (ROAD_HALF + 1.45);
      const y = passDriveHeight(x, z);
      const board = new THREE.Mesh(chevronGeo, chevrons[+left]);
      board.name = 'last-train-chevron';
      board.position.set(x, y + 1.7, z);
      const incoming = basis(i - 17);
      board.rotation.y = Math.atan2(-incoming.x, -incoming.z);
      board.rotateX(-0.45);
      group.add(board);
      box(STEEL, x, y + 0.69, z, 0.24, 1.38, 0.24);
      if (step === -21 || step === 13) lamp(x + t.x * 2.4, z + t.z * 2.4, p.x, p.z);
    }
  }
  for (const i of [17, 101, 280, 475, 655, 737]) {
    const p = point(i), t = basis(i);
    lamp(p.x + t.z * 6.5, p.z - t.x * 6.5, p.x, p.z);
  }

  const terraces = new THREE.Group();
  terraces.name = 'last-train-terraces';
  const retaining = new Boxes();
  for (const [from, to, z] of [[-70, 31, -46], [-54, 27, -16], [-45, 62, 25]]) {
    for (let x = from; x < to; x += 2.8) {
      const hi = passTerrainHeight(x, z + 0.6), lo = passTerrainHeight(x, z - 6);
      for (let y = lo; y < hi + 0.3; y += 1.15) {
        retaining.box(y + 1.15 > hi ? 0x7a8a9b : MORTAR, x, y, z - (hi - y) * 0.31,
          2.77, 1.08, 1.25);
      }
      if (Math.round((x - from) / 2.8) % 4 === 0) {
        retaining.box(0x657287, x, (hi + lo) / 2, z - 1.18, 0.73, hi - lo + 0.8, 1.8);
        retaining.box(AMBER, x, hi - 1.2, z - 2.15, 0.62, 0.28, 0.18);
        retaining.box(0x685365, x, hi - 1.91, z - 2.06, 0.95, 1.14, 0.28);
      }
    }
  }
  for (let x = 16; x < 57; x += 2.6) {
    const z = 34.5 + Math.sin(x * 0.26), hi = passTerrainHeight(x, z + 3.4);
    const lo = passTerrainHeight(x, z - 3.1) - 0.6;
    for (let y = lo; y < hi; y += 1.48) {
      const ledge = (hi - y) * 0.28;
      const tone = [0x30384e, 0x46566d, 0x728699][Math.min(2, Math.floor((y - lo) / Math.max(1, hi - lo) * 3))];
      retaining.box(tone, x + Math.sin(y * 3) * 0.23, y, z - ledge, 2.58, 1.53, 1.9);
    }
    if (Math.round((x - 16) / 2.6) % 3 === 0) {
      retaining.box(0x52657a, x, (hi + lo) / 2, z - 1.9, 0.85, hi - lo, 2.2);
      retaining.box(AMBER, x, hi - 0.8, z - 1.7, 0.43, 0.39, 0.24);
    }
  }
  for (let i = 0; i < 29; i++) {
    const x = -65 + i * 4.1 + Math.sin(i * 15.2) * 1.3;
    const z = -106 - Math.sin(i * 2.7) * 6 - (i % 3) * 2.5;
    const y = passTerrainHeight(x, z), h = 0.9 + (i % 4) * 0.38;
    retaining.box(0x2a354b, x, y + h / 2, z, 2.3, h, 2);
    retaining.box(0x41506a, x, y + h, z, 2.55, 0.29, 2.25);
    retaining.box(i % 3 === 0 ? 0xd5a06b : 0x7096a9, x, y + h * 0.65, z + 1.01, 0.54, 0.32, 0.09);
  }
  retaining.attach(terraces);
  group.add(terraces);
  for (const [x, z, label, postHeight = 1.65] of [[25, -89, 'VALLEY  03 M'], [-42, -47, 'SHELF  15 M'],
    [-24, -15.3, 'RIDGE  30 M', 3], [34, 37, '54 M SUMMIT']] as const) {
    const board = sign(label, 5.8, 1.45, true);
    const y = passTerrainHeight(x, z);
    board.position.set(x, y + postHeight + 0.4, z);
    if (label === 'RIDGE  30 M') board.rotation.y = 0.38;
    else board.rotation.x = -0.57;
    group.add(board);
    for (const offset of [-2.1, 2.1]) box(STEEL, x + offset, y + postHeight / 2, z, 0.17, postHeight, 0.19);
  }

  const hutX = 11, hutZ = 49, hutY = passTerrainHeight(hutX, hutZ);
  box(0x66505a, hutX, hutY + 1.68, hutZ, 6.1, 3.4, 4.15);
  for (let i = 0; i < 4; i++) box(i === 3 ? 0xb8c9d1 : 0x758398,
    hutX, hutY + 3.45 + i * 0.24, hutZ, 6.8 - i * 0.14, 0.27, 4.8 - i * 1.05);
  box(DARK, hutX - 1.57, hutY + 1.14, hutZ + 2.1, 0.98, 2.27, 0.12);
  box(CREAM, hutX + 1.12, hutY + 2.08, hutZ + 2.08, 1.68, 0.98, 0.19);
  box(WOOD, hutX + 1.13, hutY + 2.08, hutZ + 2.21, 0.11, 0.96, 0.08);
  box(MASONRY, hutX + 2.08, hutY + 4.15, hutZ - 0.82, 0.53, 1.78, 0.55);
  for (let i = 0; i < 6; i++) box(0x6e534e, hutX - 3.44, hutY + 0.21 + Math.floor(i / 3) * 0.37,
    hutZ + 0.65 + 0.35 * (i % 3), 1.15, 0.33, 0.32);
  const hut = sign('SLEEPING WOLF', 5.5, 1.25);
  hut.position.set(hutX, hutY + 4.33, hutZ);
  hut.rotation.x = -Math.PI / 2;
  group.add(hut);
  const ploughX = 11, ploughZ = 61, ploughY = passTerrainHeight(ploughX, ploughZ);
  for (const offset of [-0.86, 0.86]) box(STEEL, ploughX, ploughY + 0.11, ploughZ + offset, 9.5, 0.14, 0.14);
  box(DARK, ploughX, ploughY + 0.53, ploughZ, 5.1, 0.46, 2.13);
  box(0xbc754b, ploughX - 0.5, ploughY + 1.47, ploughZ, 3.83, 1.68, 2.08);
  box(0x94a4af, ploughX - 0.5, ploughY + 2.39, ploughZ, 4.05, 0.21, 2.33);
  for (const side of [-1, 1]) box(0xe29755, ploughX + 2.1, ploughY + 0.79, ploughZ + side * 0.57,
    2.1, 1.1, 0.19, side * 0.49);
  const wildlife = sign('WOLF CROSSING', 4.8, 1.3, true);
  const wildlifeY = passTerrainHeight(-43, 36);
  wildlife.position.set(-43, wildlifeY + 2.14, 36);
  wildlife.rotation.x = -0.61;
  group.add(wildlife);
  box(STEEL, -43, wildlifeY + 0.94, 36, 0.19, 1.9, 0.19);

  for (let x = -43; x <= -27; x += 2.6) {
    const z = -18.7, y = passTerrainHeight(x, z);
    box(0x83929e, x, y + 1.45, z, 0.15, 3.65, 0.16);
    for (const sign of [-1, 1]) {
      box(0x586b7f, x + 1.3, y + 1.53, z, 3.7, 0.075, 0.085, 0, sign * 0.75);
    }
    for (let h = 0; h <= 3; h++) box(0x47566b, x + 1.3, y + h * 0.97, z, 2.6, 0.055, 0.08);
  }
  for (let x = 4; x <= 21; x += 1.4) {
    const z = 8.4, y = passTerrainHeight(x, z);
    for (const side of [-1, 1]) box(MASONRY, x, y + 1.15, z + side * 1.65, 1.27, 2.37, 0.25);
    box(x % 3 < 1.4 ? 0x8599a9 : 0x536276, x, y + 2.41, z, 1.37, 0.27, 3.72);
  }

  const ridges = [
    [-109, -59, 5, 11, 14], [-111, -43, 8, 13, 10], [-108, -30, 7, 10, 12],
    [-102, 10, 7, 9, 13], [-114, 30, 9, 13, 13], [-92, 44, 12, 9, 8],
    [-68, 53, 11, 9, 9], [-39, 56, 12, 8, 8], [-15, 68, 15, 11, 10],
    [25, 67, 15, 14, 8], [55, 59, 9, 13, 10], [79, 53, 8, 13, 12],
    [117, 33, 5, 8, 9], [119, 8, 6, 9, 8], [120, -13, 6, 9, 9],
    [121, -46, 5, 8, 8], [108, -78, 9, 11, 10],
  ];
  const rockGeo = new THREE.DodecahedronGeometry(1);
  const rockMats = [0x353950, 0x515970, 0x646f84, 0x879ea8]
    .map(color => new THREE.MeshBasicMaterial({ color, toneMapped: false }));
  for (const [x, z, w, h, d] of ridges) {
    for (let i = 0; i < 3; i++) {
      const rock = new THREE.Mesh(rockGeo, rockMats[i]);
      const px = x + i * w * 0.27, pz = z + Math.cos(x + i) * d * 0.28;
      rock.position.set(px, passTerrainHeight(px, pz) + h * 0.2, pz);
      rock.scale.set(w * (1 - i * 0.21), h * (0.58 + i * 0.14), d * (1 - i * 0.19));
      rock.rotation.set(0.12 * i, x * 0.13 + i * 0.86, -0.17 * i);
      group.add(rock);
    }
  }
  const cuts = new THREE.Group();
  cuts.name = 'last-train-rock-cuts';
  const slabs = rockMats.map(() => [] as THREE.Matrix4[]);
  const slab = new THREE.Object3D();
  for (const [fromX, toX, fromZ, toZ, side] of [
    [-86, -45, -86, -74, 1], [-22, 20, -87, -77, 1], [-84, -55, -48, -36, -1],
    [17, 49, -39, -20, -1], [-74, -37, -12, -3, 1], [-83, -58, 7, 27, 1],
    [-40, 38, 26, 47, -1], [72, 91, -43, 29, -1],
  ]) {
    for (let i = 0; i < track.length - 1; i += 6) {
      const p = point(i);
      if (p.x < fromX || p.x > toX || p.z < fromZ || p.z > toZ) continue;
      const t = basis(i);
      const b = shoulder(i, side * (9.7 + 0.75 * Math.sin(i * 2.4)));
      if (Math.abs(b.z - RAIL_Z) < 10 || nearby(b.x, b.z, 8.8)) continue;
      const h = 1.9 + 2.15 * (0.5 + 0.5 * Math.sin(i * 0.31));
      for (let tier = 0; tier < 3; tier++) {
        const x = b.x + t.z * side * tier * 0.69, z = b.z - t.x * side * tier * 0.69;
        slab.position.set(x, passTerrainHeight(x, z) + h * tier * 0.45, z);
        slab.rotation.set(0.15 * tier, Math.atan2(-t.z, t.x) + Math.sin(i) * 0.4, -0.2 + 0.12 * tier);
        slab.scale.set(2.6 - tier * 0.48, h * (0.42 - tier * 0.045), 1.85 - tier * 0.21);
        slab.updateMatrix();
        slabs[tier === 2 && i % 4 === 0 ? 3 : tier].push(slab.matrix.clone());
      }
    }
  }
  slabs.forEach((matrices, i) => {
    const mesh = new THREE.InstancedMesh(rockGeo, rockMats[i], matrices.length);
    matrices.forEach((matrix, j) => mesh.setMatrixAt(j, matrix));
    cuts.add(mesh);
  });
  group.add(cuts);
  b.attach(group);

  const cars = buildTrain();
  group.add(...cars);
  const beamCanvas = document.createElement('canvas');
  beamCanvas.width = 128; beamCanvas.height = 64;
  const beamCtx = beamCanvas.getContext('2d')!;
  const beamGlow = beamCtx.createRadialGradient(14, 32, 1, 14, 32, 107);
  beamGlow.addColorStop(0, '#fff1bc');
  beamGlow.addColorStop(0.32, 'rgba(255,206,124,0.75)');
  beamGlow.addColorStop(0.68, 'rgba(255,184,104,0.25)');
  beamGlow.addColorStop(1, 'rgba(255,184,104,0)');
  beamCtx.fillStyle = beamGlow;
  beamCtx.beginPath();
  beamCtx.moveTo(6, 26); beamCtx.lineTo(109, 4); beamCtx.lineTo(128, 8);
  beamCtx.lineTo(128, 56); beamCtx.lineTo(109, 60); beamCtx.lineTo(6, 38);
  beamCtx.closePath(); beamCtx.fill();
  const beamMap = new THREE.CanvasTexture(beamCanvas);
  beamMap.colorSpace = THREE.SRGBColorSpace;
  const beamMat = new THREE.MeshBasicMaterial({ map: beamMap, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, toneMapped: false });
  const headlight = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 5.7), beamMat);
  headlight.name = 'last-train-headlight';
  headlight.rotation.x = -Math.PI / 2;
  group.add(headlight);
  const steam = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.65, 0),
    new THREE.MeshBasicMaterial({ color: 0xb2c1cf, transparent: true, opacity: 0.27, depthWrite: false }), 16);
  steam.name = 'last-train-steam';
  steam.frustumCulled = false;
  group.add(steam);
  const puff = new THREE.Object3D();
  const sound: RailSound = { x: 0, y: 0, z: 0, vx: 0, vz: 0, speed: 0,
    distance: 0, underBridge: false, inTunnel: false, horn: 0 };
  const tunnelAt = (d: number) => d >= rail.tunnels[0] && d <= rail.tunnels[1];
  const hornMarks = [rail.tunnels[0] - 16, rail.tunnels[1] - 63, rail.crossing - 28];
  let lastSeconds = 0, phase = rail.start, racing = false;
  const update = (seconds: number, racer?: Racer) => {
    const prior = phase;
    const reset = seconds < lastSeconds || racing !== !!racer;
    const dt = reset ? 0 : seconds - lastSeconds;
    if (racer) {
      const along = rail.forRacer(racer);
      const target = seconds < 1 && along >= rail.length ? along - rail.length : along;
      if (reset) phase = target;
      const pace = THREE.MathUtils.clamp((target + 1.5 - phase) * 11 + Math.abs(racer.speed ?? 20), 1.1, 72);
      phase = Math.max(phase, Math.min(phase + pace * dt, target + 3.1));
    } else {
      phase = rail.start + seconds * 12;
    }
    lastSeconds = seconds;
    racing = !!racer;
    const wrapped = (s: number) => THREE.MathUtils.euclideanModulo(s, rail.length);
    const p = rail.at(phase), t = rail.tangent(phase);
    const speed = dt > 0 ? Math.max(0, (phase - prior) / dt) : 0;
    const inside = tunnelAt(wrapped(phase));
    const close = Math.abs(phase - rail.crossing) < 23;
    signalLamp.material.color.setHex(close ? (Math.sin(seconds * 12) > 0 ? 0xff6765 : 0xa7414f) : 0x72d9ae);
    signalLamp.position.y = sp.y + (close ? 3.73 : 3.23);
    gate.rotation.z = Math.PI / 2 * smooth(Math.abs(phase - rail.crossing), 16, 25);
    cars.forEach((car, i) => {
      const distance = phase - i * CAR_SPACING, q = rail.at(distance), f = rail.tangent(distance);
      car.position.set(q.x, q.y + 0.38, q.z);
      car.rotation.set(0, Math.atan2(-f.z, f.x), Math.asin(f.y), 'YXZ');
    });
    const beam = rail.at(phase + 7.1);
    headlight.position.set(beam.x, beam.y + 0.48, beam.z);
    headlight.rotation.set(-Math.PI / 2, 0, Math.atan2(-t.z, t.x), 'YXZ');
    headlight.visible = !inside && Math.abs(t.y) < 0.33;
    for (let i = 0; i < steam.count; i++) {
      const age = (seconds * 0.85 + i / steam.count) % 1;
      const d = phase + 2 - age * Math.min(14, speed * 0.74 + 4);
      const q = rail.at(d);
      puff.position.set(q.x + Math.sin(i * 12.7) * age * 2.2, q.y + 2.9 + age * 4.5,
        q.z + Math.cos(i * 17.2) * age * 2.1);
      puff.scale.setScalar(tunnelAt(wrapped(d)) ? 0 : (0.53 + age * 1.6) * (1 - age * age));
      puff.rotation.set(i * 0.7, i * 1.1, seconds * 0.11);
      puff.updateMatrix();
      steam.setMatrixAt(i, puff.matrix);
    }
    steam.instanceMatrix.needsUpdate = true;
    if (!reset && racer && hornMarks.some(mark => prior < mark && phase >= mark)) sound.horn++;
    Object.assign(sound, { x: p.x, y: p.y, z: p.z, vx: t.x * speed, vz: t.z * speed, speed,
      distance: phase, inTunnel: inside, underBridge: close });
  };
  update(0);
  return { group, colliders, update, sound };
}
