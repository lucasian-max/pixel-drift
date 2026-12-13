import * as THREE from 'three';
import type { Collider, MapDef } from './world';

export const LAST_TRAIN_ID = 'last-train';
export const RAIL_Z = -56;
const RAIL_Y = 0.14;
const PORTALS = [-72, 106] as const;
const BRIDGE = { left: 75, right: 96, halfSpan: 8 };
const TRAIN_SPEED = 5.2;
const TRAIN_LENGTH = 29;
const BRIDGE_SIGNAL = 71;
const SIGNAL_ARRIVAL = (BRIDGE_SIGNAL + 23) / TRAIN_SPEED;
const ROAD_HALF = 4.6;
const smooth = THREE.MathUtils.smoothstep;
type Point = { x: number; z: number };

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
    ],
    groves: [
      { x: -54, z: -102, r: 13, n: 25, scale: 1.25 }, { x: 15, z: -105, r: 15, n: 24, scale: 1.4 },
      { x: -48, z: 9, r: 12, n: 27, scale: 1.1 }, { x: 19, z: 19, r: 12, n: 25, scale: 1.2 },
      { x: -70, z: 56, r: 18, n: 36, scale: 1.6 }, { x: 19, z: 65, r: 29, n: 38, scale: 1.55 },
      { x: 105, z: 20, r: 10, n: 20, scale: 1.5 }, { x: -109, z: -34, r: 11, n: 24, scale: 1.5 },
    ],
    beds: [{ x: -109, z: -64, r: 8, n: 10 }, { x: 61, z: 22, r: 8, n: 10 }, { x: 68, z: -99, r: 9, n: 11 }],
    open: [{ x: -20, z: -55, r: 19 }, { x: 32, z: -55, r: 17 }, { x: 86, z: RAIL_Z, r: 13 }],
  },
};

function grade(z: number) {
  return 4.7 + 13.8 * smooth(z, -82, 49);
}

export function onRailBridge(x: number, z: number) {
  return x >= BRIDGE.left && x <= BRIDGE.right && Math.abs(z - RAIL_Z) < BRIDGE.halfSpan;
}

export function passTerrainHeight(x: number, z: number) {
  const trench = (1 - smooth(Math.abs(z - RAIL_Z), 4.4, BRIDGE.halfSpan))
    * smooth(x, -82, PORTALS[0]) * (1 - smooth(x, PORTALS[1], 116));
  const depot = smooth(x, -39, -34) * (1 - smooth(x, -6, -1))
    * smooth(z, RAIL_Z - 18, RAIL_Z - 13) * (1 - smooth(z, RAIL_Z - 3, RAIL_Z + 2));
  const back = smooth(z, 52, 105) * (19 + Math.sin(x * 0.087) * 8 + Math.cos(x * 0.18) * 3);
  const rim = smooth(Math.abs(x), 97, 124) * (5 + Math.sin(z * 0.11) * 3);
  return grade(z) * (1 - Math.max(trench, depot)) + back + rim;
}

export function passDriveHeight(x: number, z: number) {
  return onRailBridge(x, z) ? grade(z) : passTerrainHeight(x, z);
}

const DECK_LIFT = 0.02;
export function passDeckHeight(x: number, z: number) {
  return onRailBridge(x, z) ? grade(z) + DECK_LIFT : undefined;
}

export function paintPassGround(ctx: CanvasRenderingContext2D, size: number, ppu: number) {
  const tones = ['#253446', '#293a4a', '#2f424d', '#354853', '#3b4d55'];
  const step = Math.ceil(ppu * 0.8);
  for (let j = 0; j < size; j += step) for (let i = 0; i < size; i += step) {
    const x = (i - size / 2) / ppu, z = (j - size / 2) / ppu;
    const elevation = passTerrainHeight(x, z);
    const contour = Math.sin(elevation * 1.6 + x * 0.13) * 0.52;
    const field = Math.sin(x * 0.09 + z * 0.24) * 0.55 + Math.sin(x * 0.28 - z * 0.18) * 0.32;
    const index = THREE.MathUtils.clamp(Math.floor(1.95 + contour + field + (elevation - 5) / 13), 0, tones.length - 1);
    ctx.fillStyle = tones[index];
    ctx.fillRect(i, j, step, step);
  }
}

function previewNoseAt(seconds: number) {
  const from = PORTALS[0] - 13;
  const to = PORTALS[1] + TRAIN_LENGTH + 3;
  return from + ((-23 - from) + Math.max(0, seconds) * TRAIN_SPEED) % (to - from);
}

function raceNoseAt(seconds: number, departure?: number) {
  if (departure === undefined || departure > seconds) return Math.min(BRIDGE_SIGNAL, -23 + seconds * TRAIN_SPEED);
  return BRIDGE_SIGNAL + (seconds - departure) * 8;
}

const STEEL = 0x687488, DARK = 0x242838, CREAM = 0xffde9f, AMBER = 0xffab60;
const WOOD = 0x514052, MASONRY = 0x536075, MORTAR = 0x343e53, RED = 0xa74649;
const BOX = new THREE.BoxGeometry();

class Boxes {
  private layers = new Map<number, THREE.Matrix4[]>();
  private dummy = new THREE.Object3D();

  box(color: number, x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0) {
    const o = this.dummy;
    o.position.set(x, y, z);
    o.rotation.y = yaw;
    o.scale.set(w, h, d);
    o.updateMatrix();
    const layer = this.layers.get(color) ?? [];
    layer.push(o.matrix.clone());
    this.layers.set(color, layer);
  }

  attach(root: THREE.Group) {
    for (const [color, matrices] of this.layers) {
      const mesh = new THREE.InstancedMesh(BOX, new THREE.MeshBasicMaterial({ color, toneMapped: false }), matrices.length);
      matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
      root.add(mesh);
    }
  }
}

function sign(label: string, width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 192; canvas.height = 48;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#edaf76'; ctx.fillRect(0, 0, 192, 48);
  ctx.fillStyle = '#2b2a3d'; ctx.fillRect(3, 3, 186, 42);
  ctx.fillStyle = '#fff0b7'; ctx.font = 'bold 25px monospace'; ctx.textAlign = 'center';
  ctx.fillText(label, 96, 33);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = map.minFilter = THREE.NearestFilter;
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, toneMapped: false }));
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
  for (let i = 0; i < 4; i++) {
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
      box(RED, 0.27, 1.4, 0, 5.9, 1.68, 1.78);
      box(DARK, -0.72, 2.36, 0, 4.5, 0.26, 1.91);
      box(0xc26c54, 1.82, 2.17, 0, 2.4, 0.2, 1.77);
      box(0x191c2a, 2.32, 2.47, 0, 0.32, 0.45, 0.36);
      box(STEEL, 3.25, 0.74, 0, 0.25, 0.32, 2.27);
      box(CREAM, 3.26, 1.66, 0, 0.12, 0.39, 0.51);
      for (const z of [-0.9, 0.9]) {
        box(AMBER, -1.78, 1.81, z, 1.17, 0.57, 0.05);
        box(DARK, -1.77, 1.81, z * 1.03, 0.08, 0.57, 0.05);
        box(CREAM, 0.42, 1.04, z, 5.22, 0.14, 0.04);
        for (let k = 0; k < 6; k++) box(0x512e42, 0.25 + k * 0.35, 1.63, z, 0.13, 0.4, 0.04);
      }
    } else {
      box(i === 3 ? 0x684055 : 0x794251, 0, 1.42, 0, 6.5, 1.79, 1.88);
      box(DARK, 0, 2.38, 0, 6.65, 0.23, 2.01);
      box(0x4b475d, 0, 2.54, 0, 6.46, 0.15, 1.62);
      for (const z of [-0.95, 0.95]) {
        box(AMBER, 0, 1.13, z, 6.28, 0.08, 0.035);
        for (let k = -2; k <= 2; k++) {
          box(DARK, k * 1.13, 1.77, z, 0.88, 0.64, 0.045);
          box(k === -1 && i === 2 ? 0x4b465d : CREAM, k * 1.13, 1.77, z * 1.031, 0.74, 0.49, 0.045);
          box(AMBER, k * 1.13, 1.6, z * 1.061, 0.74, 0.13, 0.045);
        }
      }
      if (i === 3) for (const z of [-0.68, 0.68]) box(0xff6366, -3.28, 1.34, z, 0.08, 0.19, 0.19);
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

  const deck = new THREE.PlaneGeometry(BRIDGE.right - BRIDGE.left, BRIDGE.halfSpan * 2, 1, 16);
  deck.rotateX(-Math.PI / 2);
  const pos = deck.attributes.position, uv = deck.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + (BRIDGE.left + BRIDGE.right) / 2, z = pos.getZ(i) + RAIL_Z;
    pos.setXYZ(i, x, grade(z) + DECK_LIFT, z);
    uv.setXY(i, x / groundSize + 0.5, 0.5 - z / groundSize);
  }
  const surface = new THREE.Mesh(deck, new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
  surface.name = 'last-train-bridge-deck';
  group.add(surface);
  for (const x of [BRIDGE.left, BRIDGE.right]) {
    for (let z = RAIL_Z - 7; z <= RAIL_Z + 7; z++) {
      const y = grade(z);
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
    const h = grade(z) - 0.28;
    box(MASONRY, 85.5, h / 2, z, 21, h, 2.15);
    for (let x = 76; x < 96; x += 1.55) box(MORTAR, x, h * 0.62, z, 0.13, h * 0.76, 2.2);
  }
  for (const z of [RAIL_Z - 3.4, RAIL_Z + 3.4]) {
    const h = grade(z) - 0.4;
    box(DARK, 85.5, h, z, 20.6, 0.36, 0.35);
    for (let x = 77; x <= 94; x += 3.6) box(AMBER, x, h - 0.19, z, 0.52, 0.12, 0.36);
  }

  const railMid = (PORTALS[0] + PORTALS[1]) / 2;
  const railLength = PORTALS[1] - PORTALS[0];
  box(0x4d4654, railMid, 0.08, RAIL_Z, railLength, 0.24, 4.8);
  for (let x = PORTALS[0]; x < PORTALS[1]; x += 1.05) {
    box(WOOD, x, 0.23, RAIL_Z, 0.33, 0.13, 3.05);
    for (const side of [-1, 1]) box(DARK, x, 0.305, RAIL_Z + side * 0.94, 0.35, 0.08, 0.3);
    const ballastZ = RAIL_Z + (Math.sin(x * 17.33) < 0 ? -1 : 1) * (1.65 + Math.abs(Math.sin(x)) * 0.57);
    box(0x686071, x, 0.23, ballastZ, 0.48, 0.12, 0.35);
  }
  for (const d of [-0.91, 0.91]) {
    box(DARK, railMid, 0.35, RAIL_Z + d, railLength, 0.17, 0.17);
    box(0xa3a0a7, railMid, 0.432, RAIL_Z + d, railLength, 0.033, 0.1);
  }
  for (const x of PORTALS) {
    const front = x === PORTALS[0] ? 1 : -1;
    box(0x282f45, x - front * 3.8, 3.4, RAIL_Z, 7.7, 7.2, 11.5);
    box(0x191e31, x + front * 0.09, 1.9, RAIL_Z, 0.15, 3.9, 6.15);
    for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
      box(i % 2 ? MORTAR : MASONRY, x + front * 0.3, 0.38 + i * 0.63, RAIL_Z + side * 3.23,
        1.15, 0.56, 1.3);
    }
    for (let i = -3; i <= 3; i++) {
      box(i % 2 ? MORTAR : MASONRY, x + front * 0.28, 4.52 - i * i * 0.075, RAIL_Z + i * 0.95,
        1.23, 0.91, 0.91);
    }
    box(AMBER, x + front * 0.86, 4.98, RAIL_Z, 0.29, 0.26, 0.83);
  }

  const station = new THREE.Group();
  station.name = 'last-train-station';
  const stationSign = sign('SUMMIT DEPOT', 6.1, 1.2);
  stationSign.position.set(-20, 4.78, RAIL_Z - 9.1);
  station.add(stationSign);
  group.add(station);
  box(MASONRY, -20, 0.62, RAIL_Z - 4.7, 28, 0.75, 4.6);
  box(CREAM, -20, 1.01, RAIL_Z - 2.53, 28, 0.1, 0.2);
  box(0x626176, -20, 2.7, RAIL_Z - 10.9, 13.8, 3.65, 3.3);
  box(DARK, -20, 4.56, RAIL_Z - 10.8, 15.2, 0.42, 4.36);
  for (let i = 0; i < 4; i++) box(0x3d465e, -20, 4.76 + i * 0.25, RAIL_Z - 11, 14.8 - i * 0.26, 0.33, 4.1 - i * 0.83);
  box(0x413c54, -24, 5.52, RAIL_Z - 11.4, 0.85, 1.25, 0.8);
  box(DARK, -20, 2.32, RAIL_Z - 9.2, 1.49, 2.54, 0.17);
  for (const x of [-25, -22.6, -17.4, -15]) {
    for (const z of [RAIL_Z - 9.2, RAIL_Z - 12.6]) {
      box(DARK, x, 2.95, z, 1.62, 1.34, 0.2);
      box(CREAM, x, 2.95, z, 1.33, 1.04, 0.25);
      box(WOOD, x, 2.95, z, 0.12, 1.08, 0.28);
    }
  }
  box(0x3c485a, -20, 3.58, RAIL_Z - 5.45, 20, 0.31, 3.3);
  for (const x of [-29, -25, -20, -15, -11]) {
    box(STEEL, x, 2.2, RAIL_Z - 4.1, 0.19, 2.51, 0.19);
    box(AMBER, x, 3.35, RAIL_Z - 5.55, 0.55, 0.15, 0.72);
    if (x !== -20) {
      box(WOOD, x, 1.64, RAIL_Z - 6.4, 2.1, 0.18, 0.24);
      box(WOOD, x, 1.33, RAIL_Z - 6.2, 2.1, 0.16, 0.56);
    }
  }
  const bridgeSignal = new THREE.Group();
  bridgeSignal.name = 'last-train-bridge-signal';
  let signalLamp: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial> | undefined;
  for (const x of [-38, 6, BRIDGE_SIGNAL + 1, 99]) {
    const z = RAIL_Z - 3.85;
    box(DARK, x, 1.69, z, 0.22, 3.35, 0.25);
    box(STEEL, x, 3.45, z, 0.69, 1.15, 0.69);
    if (x === BRIDGE_SIGNAL + 1) {
      signalLamp = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: 0xff6765, toneMapped: false }));
      signalLamp.position.set(x, 3.68, z);
      signalLamp.scale.set(0.78, 0.28, 0.79);
      bridgeSignal.add(signalLamp);
    } else {
      box(0x72d9ae, x, 3.23, z, 0.78, 0.28, 0.79);
    }
  }
  group.add(bridgeSignal);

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

  const ridges = [
    [-109, -59, 5, 11, 14], [-111, -43, 8, 13, 10], [-108, -30, 7, 10, 12],
    [-102, 10, 7, 9, 13], [-114, 30, 9, 13, 13], [-92, 44, 12, 9, 8],
    [-68, 53, 11, 9, 9], [-39, 56, 12, 8, 8], [-15, 68, 15, 11, 10],
    [25, 67, 15, 14, 8], [55, 59, 9, 13, 10], [79, 53, 8, 13, 12],
    [107, 33, 8, 13, 12], [109, 8, 10, 10, 11], [112, -13, 9, 12, 14],
    [113, -52, 8, 13, 12], [108, -74, 9, 11, 10],
  ];
  const rockGeo = new THREE.DodecahedronGeometry(1);
  const rockMats = [0x353950, 0x414963, 0x49516a].map(color => new THREE.MeshBasicMaterial({ color, toneMapped: false }));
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
  b.attach(group);

  const cars = buildTrain();
  group.add(...cars);
  const headlight = new THREE.Mesh(new THREE.PlaneGeometry(11, 5), poolMat);
  headlight.rotation.x = -Math.PI / 2;
  group.add(headlight);
  let lastSeconds = 0, departure: number | undefined;
  const update = (seconds: number, racer?: Point) => {
    if (!racer || seconds < lastSeconds) departure = undefined;
    if (racer && departure === undefined && racer.x > 73 && racer.z <= 18 && racer.z > RAIL_Z) {
      departure = Math.max(seconds, SIGNAL_ARRIVAL);
    }
    lastSeconds = seconds;
    const nose = racer ? raceNoseAt(seconds, departure) : previewNoseAt(seconds);
    if (signalLamp) {
      const clear = !racer || (departure !== undefined && seconds >= departure);
      signalLamp.material.color.setHex(clear ? 0x72d9ae : 0xff6765);
      signalLamp.position.y = clear ? 3.23 : 3.68;
    }
    cars.forEach((car, i) => {
      const x = nose - 3.3 - i * 7.35;
      car.position.set(x, RAIL_Y, RAIL_Z);
      car.visible = x > PORTALS[0] - 3.3 && x < PORTALS[1] + 3.3;
    });
    headlight.position.set(nose + 2.4, 0.48, RAIL_Z);
    headlight.visible = nose > PORTALS[0] && nose < PORTALS[1];
  };
  update(0);
  return { group, colliders, update };
}
