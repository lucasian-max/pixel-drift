import * as THREE from 'three';

/* Saltmarsh Coast's character: the hand-placed life of a working fishing
   hamlet on a tidal marsh. Every piece is pinned to a stretch of the circuit
   and stands a few metres off the kerb, so it is read from the racing camera
   rather than only from above. Static pieces are boxes the world bakes; the
   few that move (boats, the lighthouse beam, the windpump, flags, laundry)
   are one merged mesh each. */

type P2 = { x: number; z: number };
type Water = { x: number; z: number; rx: number; rz: number };
type Box = (g: THREE.Group, w: number, h: number, d: number, color: number,
  x: number, y: number, z: number) => THREE.Object3D;

export interface CoastQuirkContext {
  group: THREE.Group;
  track: P2[];
  roadHalf: number;
  half: number;
  water: Water[];
  cum: number[];
  indexAt(m: number): number;
  nearestIndex(x: number, z: number): number;
  nearbyRoad(x: number, z: number, dist: number): boolean;
  colliders: { x: number; z: number; r: number }[];
  taken: { x: number; z: number; r: number }[];
  shadows: { x: number; z: number; rot: number; scale: number }[];
  addBox: Box;
}

const TILT = 0.35;
const CA = Math.cos(TILT), SA = Math.sin(TILT);

/* The painted sea is an ellipse tilted by 0.35 rad with its waterline 2 m
   (rx) and 1.8 m (rz) inside the sand. pad > 0 grows it, pad < 0 shrinks it. */
export function inSea(water: Water[], x: number, z: number, pad = 0) {
  return water.some((l) => {
    const dx = x - l.x, dz = z - l.z;
    const u = dx * CA + dz * SA, v = -dx * SA + dz * CA;
    return (u / (l.rx - 2 + pad)) ** 2 + (v / (l.rz - 1.8 + pad)) ** 2 < 1;
  });
}

function normalAt(track: P2[], i: number) {
  const n = track.length;
  const a = track[(i - 3 + n) % n], b = track[(i + 3) % n];
  const dx = b.x - a.x, dz = b.z - a.z;
  const len = Math.hypot(dx, dz) || 1;
  return { nx: dz / len, nz: -dx / len, tx: dx / len, tz: dz / len };
}

// palette: kept small, since the bake makes one draw call per colour
const C = {
  white: 0xf1ece0, cream: 0xe6debc, sand: 0xd8c690, ink: 0x2c3438, slate: 0x4c5a63,
  red: 0xc4473a, rust: 0x9a4a2e, coral: 0xe5786a, pink: 0xeaa3b4, yellow: 0xe9c04f,
  mint: 0x8fd0b8, teal: 0x2f7f8a, navy: 0x2b4a6e, sky: 0x8cc4dc, orange: 0xe58a3a,
  timber: 0x8a6440, darkTimber: 0x5b4130, plank: 0xa9865a, concrete: 0x9ea39b,
  darkConcrete: 0x6e746d, grey: 0x8b9296, salt: 0xf6f3ea, saltShade: 0xd9d6cc,
  net: 0x3d5a4a, green: 0x4e7a46, glass: 0xf7e7a0, black: 0x22201e,
};

type Part = [w: number, h: number, d: number, color: number, x: number, y: number, z: number, ry?: number, rz?: number, rx?: number];

const vcMaterial = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
const unitBox = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();

/* One mesh from many coloured boxes, for the parts that move. */
function merged(parts: Part[]) {
  const src = unitBox.attributes.position;
  const pos = new Float32Array(parts.length * src.count * 3);
  const col = new Float32Array(parts.length * src.count * 3);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const v = new THREE.Vector3(), c = new THREE.Color();
  let k = 0;
  for (const [w, h, d, color, x, y, z, ry = 0, rz = 0, rx = 0] of parts) {
    m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new THREE.Vector3(w, h, d));
    c.setHex(color);
    for (let i = 0; i < src.count; i++, k++) {
      v.fromBufferAttribute(src, i).applyMatrix4(m);
      pos.set([v.x, v.y, v.z], k * 3);
      col.set([c.r, c.g, c.b], k * 3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeBoundingSphere();
  return new THREE.Mesh(geo, vcMaterial);
}

/* A hand-painted board: chunky capitals on a coloured plank. */
function signBoard(text: string, bg: string, fg: string, w: number, h: number) {
  const cv = document.createElement('canvas');
  const scale = 16;
  cv.width = Math.round(w * scale * 2);
  cv.height = Math.round(h * scale * 2);
  const g = cv.getContext('2d')!;
  g.fillStyle = bg;
  g.fillRect(0, 0, cv.width, cv.height);
  g.strokeStyle = 'rgba(0,0,0,0.35)';
  g.lineWidth = 2;
  g.strokeRect(1, 1, cv.width - 2, cv.height - 2);
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let size = cv.height * 0.62;
  g.font = `bold ${size}px "Press Start 2P", monospace`;
  while (g.measureText(text).width > cv.width * 0.9 && size > 6) {
    size -= 1;
    g.font = `bold ${size}px "Press Start 2P", monospace`;
  }
  g.fillText(text, cv.width / 2, cv.height / 2 + 1);
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide }));
  return mesh;
}

interface Spec {
  name: string;
  /** a point on or near the circuit the piece belongs to */
  near: [number, number];
  /** metres along the lap from `near` */
  along?: number;
  /** +1 is the left of the driving line, -1 the right (the sea, on the beach) */
  side: 1 | -1;
  /** metres out from the road edge */
  offset: number;
  /** footprint radius */
  r: number;
  /** true: stands in the sea (boats). false: never on the water */
  wet?: boolean;
  /** extra yaw on top of facing the road */
  turn?: number;
  /** no collider: low enough to drive over or out of reach */
  ghost?: boolean;
  draw: (b: Builder) => void;
}

interface Builder {
  box: (w: number, h: number, d: number, color: number, x: number, y: number, z: number) => THREE.Object3D;
  /** a moving part: parts in the piece's local frame, then how it moves */
  moving: (parts: Part[], motion: Motion, at?: [number, number, number]) => THREE.Mesh;
  /** lean: radians tipped back from upright, so the camera overhead can read it */
  sign: (text: string, bg: string, fg: string, w: number, h: number, x: number, y: number, z: number, ry?: number, lean?: number) => void;
  rnd: () => number;
}

type Motion =
  | { kind: 'bob'; amp: number; roll: number; speed: number }
  | { kind: 'spin'; axis: 'x' | 'y' | 'z'; speed: number }
  | { kind: 'sway'; axis: 'x' | 'y' | 'z'; amp: number; speed: number };

function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------------------------------------------------------- pieces */

const hut = (body: number, stripe: number, roof: number) => (b: Builder) => {
  b.box(1.7, 1.7, 1.5, body, 0, 0.95, 0);
  for (const y of [0.45, 0.95, 1.45]) b.box(1.74, 0.16, 1.54, stripe, 0, y, 0);
  b.box(1.95, 0.22, 1.75, roof, 0, 1.95, 0);
  for (const x of [-0.6, 0, 0.6]) b.box(0.3, 0.06, 1.76, body, x, 2.08, 0);
  b.box(0.3, 0.18, 1.8, roof, 0, 2.2, 0);
  b.box(0.7, 1.15, 0.08, C.ink, 0, 0.72, 0.78);
  b.box(2.0, 0.12, 0.7, C.plank, 0, 0.1, 1.05);
};

const deckchair = (b: Builder, x: number, z: number, stripe: number, ry: number) => {
  const o = b.box(0.62, 0.08, 1.0, stripe, x, 0.42, z);
  o.rotation.set(-0.55, ry, 0);
  const s = b.box(0.66, 0.06, 0.95, C.timber, x, 0.36, z);
  s.rotation.set(-0.5, ry, 0);
};

const PIECES: Spec[] = [
  /* ---- the beach straight: a beach on the sea side, the village on the other */
  { name: 'beach huts', near: [59.5, 17], side: -1, offset: 2.9, r: 1.15, draw: hut(C.coral, C.white, C.white) },
  { name: 'beach huts', near: [59.5, 17], along: 3, side: -1, offset: 2.9, r: 1.15, draw: hut(C.sky, C.white, C.navy) },
  { name: 'beach huts', near: [59.5, 17], along: 6, side: -1, offset: 2.9, r: 1.15, draw: hut(C.yellow, C.white, C.red) },
  { name: 'beach huts', near: [59.5, 17], along: 9, side: -1, offset: 2.9, r: 1.15, draw: hut(C.mint, C.white, C.teal) },
  { name: 'beach huts', near: [59.5, 17], along: 12, side: -1, offset: 2.9, r: 1.15, draw: hut(C.pink, C.white, C.coral) },
  {
    name: 'sandcastle', near: [59.4, -2], side: -1, offset: 2.4, r: 0.8, ghost: true,
    draw: (b) => {
      b.box(1.2, 0.35, 1.2, C.sand, 0, 0.18, 0);
      for (const [x, z] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) b.box(0.32, 0.6, 0.32, C.sand, x, 0.5, z);
      b.box(0.5, 0.75, 0.5, C.sand, 0, 0.6, 0);
      b.box(0.04, 0.5, 0.04, C.ink, 0, 1.2, 0);
      b.moving([[0.32, 0.2, 0.03, C.red, 0.16, 0, 0]], { kind: 'sway', axis: 'y', amp: 0.6, speed: 4 }, [0, 1.35, 0]);
      b.box(0.34, 0.36, 0.34, C.red, 0.95, 0.18, 0.3);
      b.box(0.1, 0.5, 0.1, C.yellow, 0.9, 0.3, -0.6);
    },
  },
  {
    name: 'lifeguard tower', near: [61.3, -13], side: -1, offset: 3.1, r: 1.3,
    draw: (b) => {
      for (const [x, z] of [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]]) b.box(0.16, 2.3, 0.16, C.white, x, 1.15, z);
      b.box(1.9, 0.18, 1.9, C.plank, 0, 2.35, 0);
      b.box(1.5, 1.1, 1.3, C.red, 0, 3.0, -0.15);
      b.box(1.54, 0.3, 1.34, C.yellow, 0, 3.2, -0.15);
      b.box(1.8, 0.16, 1.7, C.white, 0, 3.62, -0.15);
      b.box(1.2, 0.4, 0.06, C.ink, 0, 3.0, 0.52);
      for (let y = 0.3; y < 2.3; y += 0.42) b.box(0.6, 0.08, 0.1, C.white, 0, y, 1.15);
      b.box(0.06, 1.6, 0.06, C.ink, 0.8, 4.2, -0.8);
      b.moving([[0.7, 0.24, 0.03, C.red, 0.35, 0.12, 0], [0.7, 0.24, 0.03, C.yellow, 0.35, -0.12, 0]],
        { kind: 'sway', axis: 'y', amp: 0.5, speed: 3.2 }, [0.8, 4.75, -0.8]);
      b.box(0.6, 0.3, 0.12, C.red, -1.05, 0.5, 0.6);
    },
  },
  {
    name: 'parasols', near: [63, -20], side: -1, offset: 2.8, r: 1.4, ghost: true,
    draw: (b) => {
      b.box(0.08, 1.9, 0.08, C.white, 0, 0.95, 0);
      for (let k = 0; k < 4; k++) {
        const o = b.box(1.1, 0.12, 0.5, k % 2 ? C.white : C.teal, 0, 1.85, 0);
        o.rotation.y = (k * Math.PI) / 4;
      }
      b.box(0.5, 0.18, 0.5, C.teal, 0, 2.0, 0);
      deckchair(b, -0.75, 0.3, C.yellow, 0.2);
      deckchair(b, 0.7, 0.4, C.coral, -0.25);
      b.box(1.2, 0.03, 0.6, C.pink, 0.1, 0.02, -0.9);
    },
  },
  {
    name: 'ice cream van', near: [59.2, -10], side: 1, offset: 3.4, r: 1.6, turn: Math.PI / 2,
    draw: (b) => {
      b.box(2.8, 1.2, 1.4, C.pink, 0, 0.95, 0);
      b.box(2.8, 0.3, 1.42, C.white, 0, 0.55, 0);
      b.box(1.0, 0.9, 1.38, C.white, 1.5, 0.8, 0);
      b.box(0.5, 0.4, 1.3, C.sky, 1.7, 1.05, 0);
      b.box(1.3, 0.5, 0.05, C.ink, -0.3, 1.15, 0.72);
      b.box(1.5, 0.08, 0.5, C.white, -0.3, 1.45, 0.95);
      for (const x of [-0.9, 1.3]) for (const z of [-0.72, 0.72]) b.box(0.5, 0.5, 0.18, C.black, x, 0.3, z);
      b.box(0.5, 0.15, 0.5, C.sand, -0.6, 1.62, 0);
      b.box(0.3, 0.5, 0.3, C.sand, -0.6, 1.9, 0);
      b.box(0.55, 0.4, 0.55, C.pink, -0.6, 2.3, 0);
      b.box(0.15, 0.15, 0.15, C.red, -0.6, 2.58, 0);
      b.sign('ICES', '#f4f0e4', '#d0476a', 1.2, 0.36, 0.3, 1.75, 0, 0);
    },
  },

  /* ---- the hairpin and the harbour */
  {
    name: 'lighthouse', near: [71, -49], side: -1, offset: 6.5, r: 2.3,
    draw: (b) => {
      b.box(4.2, 0.5, 4.2, C.darkConcrete, 0, 0.25, 0);
      for (let k = 0; k < 8; k++) {
        const r = 1.35 - k * 0.07;
        const color = k % 2 ? C.white : C.red;
        b.box(r * 2, 1.0, r * 1.2, color, 0, 1.0 + k * 1.0, 0);
        b.box(r * 1.2, 1.0, r * 2, color, 0, 1.0 + k * 1.0, 0);
      }
      b.box(2.5, 0.2, 2.5, C.ink, 0, 8.6, 0);
      for (const s of [-1, 1]) {
        b.box(2.5, 0.35, 0.06, C.ink, 0, 8.9, s * 1.22);
        b.box(0.06, 0.35, 2.5, C.ink, s * 1.22, 8.9, 0);
      }
      b.box(1.3, 1.1, 1.3, C.glass, 0, 9.3, 0);
      b.box(1.5, 0.25, 1.5, C.red, 0, 10.0, 0);
      b.box(0.9, 0.35, 0.9, C.red, 0, 10.3, 0);
      b.box(0.12, 0.6, 0.12, C.ink, 0, 10.75, 0);
      b.box(0.5, 0.9, 0.08, C.navy, 0, 1.0, 0.85);
      b.moving([[5.5, 0.22, 0.5, C.glass, 2.75, 0, 0], [5.5, 0.22, 0.5, C.glass, -2.75, 0, 0]],
        { kind: 'spin', axis: 'y', speed: 1.1 }, [0, 9.35, 0]);
      // a gull on the gallery rail
      b.box(0.36, 0.22, 0.22, C.white, 0.9, 9.18, 1.22);
      b.box(0.3, 0.06, 0.26, C.grey, 0.86, 9.3, 1.22);
      b.box(0.1, 0.06, 0.06, C.orange, 1.12, 9.2, 1.22);
    },
  },
  {
    name: 'harbour crane', near: [54, -55.5], side: -1, offset: 3.5, r: 1.6,
    draw: (b) => {
      b.box(1.6, 0.4, 1.6, C.darkConcrete, 0, 0.2, 0);
      b.box(0.4, 4.6, 0.4, C.yellow, 0, 2.5, 0);
      b.box(1.0, 0.9, 1.0, C.yellow, 0, 4.4, 0);
      b.box(0.5, 0.4, 0.06, C.ink, 0, 4.5, 0.52);
      const jib = b.box(5.5, 0.28, 0.28, C.yellow, 2.4, 5.2, 0);
      jib.rotation.z = 0.32;
      b.box(0.04, 3.2, 0.04, C.ink, 4.9, 4.4, 0);
      b.box(0.9, 0.5, 0.7, C.navy, 4.9, 2.6, 0);
      b.box(0.9, 0.08, 0.7, C.white, 4.9, 2.88, 0);
      b.box(0.9, 0.6, 0.6, C.darkConcrete, -0.9, 4.4, 0);
    },
  },
  {
    name: 'fish crates', near: [61, -58.5], along: 3, side: -1, offset: 2.8, r: 1.1,
    draw: (b) => {
      for (const [x, z, y, c] of [[-0.4, 0, 0, C.navy], [0.45, 0.1, 0, C.red], [0, -0.05, 0.42, C.navy], [-0.1, 0.7, 0, C.mint]] as const) {
        b.box(0.8, 0.4, 0.55, c, x, 0.2 + y, z);
        b.box(0.66, 0.06, 0.42, C.salt, x, 0.42 + y, z);
        b.box(0.2, 0.04, 0.08, C.grey, x - 0.1, 0.46 + y, z);
        b.box(0.2, 0.04, 0.08, C.sky, x + 0.15, 0.46 + y, z + 0.1);
      }
    },
  },
  {
    name: 'bollards', near: [64.5, -57], side: -1, offset: 1.6, r: 0.35,
    draw: (b) => { b.box(0.36, 0.55, 0.36, C.ink, 0, 0.28, 0); b.box(0.46, 0.12, 0.46, C.ink, 0, 0.6, 0); },
  },
  {
    name: 'bollards', near: [57, -57], side: -1, offset: 1.6, r: 0.35,
    draw: (b) => { b.box(0.36, 0.55, 0.36, C.ink, 0, 0.28, 0); b.box(0.46, 0.12, 0.46, C.ink, 0, 0.6, 0); },
  },

  /* ---- the quay road: the hamlet's front street */
  {
    name: 'chip shop', near: [46, -35.5], side: 1, offset: 3.2, r: 1.8,
    draw: (b) => {
      b.box(2.8, 1.9, 2.0, C.white, 0, 0.95, 0);
      b.box(3.0, 0.3, 2.2, C.navy, 0, 2.05, 0);
      for (let k = 0; k < 6; k++) b.box(0.5, 0.1, 0.9, k % 2 ? C.white : C.sky, -1.25 + k * 0.5, 1.75, 1.35);
      b.box(2.2, 0.5, 0.06, C.ink, 0, 1.1, 1.02);
      b.box(2.4, 0.1, 0.4, C.timber, 0, 0.8, 1.2);
      // the fish on the roof, tail up
      b.box(1.6, 0.6, 0.18, C.orange, 0, 2.7, 0);
      b.box(0.5, 0.5, 0.18, C.orange, 0.95, 2.95, 0);
      b.box(0.4, 0.4, 0.2, C.orange, -0.9, 2.7, 0);
      b.box(0.12, 0.12, 0.22, C.ink, -0.6, 2.8, 0);
      b.sign('FISH & CHIPS', '#2b4a6e', '#f4ead0', 2.6, 0.42, 0, 2.3, 1.3, 0);
    },
  },
  {
    name: 'phone box', near: [40, -33.6], side: 1, offset: 2.4, r: 0.6,
    draw: (b) => {
      b.box(0.8, 2.2, 0.8, C.red, 0, 1.1, 0);
      b.box(0.9, 0.18, 0.9, C.red, 0, 2.3, 0);
      b.box(0.6, 1.2, 0.04, C.sky, 0, 1.3, 0.41);
      b.box(0.62, 0.12, 0.05, C.white, 0, 2.05, 0.42);
      b.box(0.3, 0.9, 0.3, C.red, 1.0, 0.45, 0.2);
      b.box(0.36, 0.1, 0.36, C.ink, 1.0, 0.95, 0.2);
    },
  },
  {
    name: 'washing line', near: [33, -32.5], side: -1, offset: 3.0, r: 1.6, turn: Math.PI / 2,
    draw: (b) => {
      for (const z of [-1.5, 1.5]) b.box(0.1, 2.0, 0.1, C.timber, 0, 1.0, z);
      b.box(0.02, 0.02, 3.0, C.ink, 0, 1.92, 0);
      const cols = [C.coral, C.white, C.sky, C.yellow, C.mint, C.pink];
      const parts: Part[] = cols.map((c, k) => [0.04, 0.55 + (k % 2) * 0.2, 0.42, c, 0, -0.3 - (k % 2) * 0.1, -1.15 + k * 0.46]);
      b.moving(parts, { kind: 'sway', axis: 'z', amp: 0.28, speed: 2.4 }, [0, 1.9, 0]);
    },
  },
  {
    name: 'lobster pots', near: [27.5, -31], side: 1, offset: 2.6, r: 1.1,
    draw: (b) => {
      for (const [x, y, z] of [[-0.35, 0, 0], [0.4, 0, 0.1], [0, 0.55, 0.05]]) {
        b.box(0.7, 0.5, 0.55, C.net, x, 0.25 + y, z);
        b.box(0.74, 0.1, 0.58, C.timber, x, 0.05 + y, z);
        b.box(0.74, 0.08, 0.58, C.timber, x, 0.48 + y, z);
      }
      b.box(0.34, 0.34, 0.34, C.orange, -0.75, 0.17, 0.6);
      b.box(0.3, 0.3, 0.3, C.yellow, 0.75, 0.15, 0.55);
      b.box(0.4, 0.2, 0.4, C.red, 0.2, 0.1, 0.75);
    },
  },
  {
    name: 'anchor', near: [20, -26.5], side: -1, offset: 4.2, r: 1.3,
    draw: (b) => {
      b.box(1.8, 0.6, 1.8, C.concrete, 0, 0.3, 0);
      b.box(1.5, 0.15, 1.5, C.darkConcrete, 0, 0.66, 0);
      b.box(0.24, 2.0, 0.24, C.ink, 0, 1.7, 0);
      b.box(1.0, 0.16, 0.2, C.ink, 0, 2.5, 0);
      b.box(0.4, 0.4, 0.14, C.ink, 0, 2.85, 0);
      b.box(1.6, 0.22, 0.24, C.ink, 0, 0.9, 0);
      for (const s of [-1, 1]) { const o = b.box(0.5, 0.2, 0.24, C.ink, s * 0.9, 1.1, 0); o.rotation.z = s * 0.8; }
    },
  },

  /* ---- the descent into the marsh */
  {
    name: 'windpump', near: [15, -8], side: -1, offset: 6.5, r: 1.5,
    draw: (b) => {
      for (const [x, z] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) {
        const leg = b.box(0.12, 5.4, 0.12, C.grey, x * 0.75, 2.7, z * 0.75);
        leg.rotation.set(z * 0.1, 0, -x * 0.1);
      }
      for (const y of [1.2, 2.6, 4.0]) {
        b.box(1.2 - y * 0.12, 0.08, 0.08, C.grey, 0, y, 0.6 - y * 0.06);
        b.box(0.08, 0.08, 1.2 - y * 0.12, C.grey, 0.6 - y * 0.06, y, 0);
      }
      b.box(0.5, 0.5, 0.6, C.slate, 0, 5.5, 0);
      b.box(0.08, 0.5, 1.6, C.red, 0, 5.6, -1.1);
      const blades: Part[] = [];
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        blades.push([0.2, 1.4, 0.08, k % 3 ? C.white : C.red, Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0, 0, a - Math.PI / 2]);
      }
      blades.push([0.3, 0.3, 0.15, C.ink, 0, 0, 0]);
      b.moving(blades, { kind: 'spin', axis: 'z', speed: 2.6 }, [0, 5.55, 0.55]);
      b.box(1.1, 0.7, 1.1, C.rust, 1.3, 0.35, 0.6);
      b.box(1.0, 0.06, 1.0, C.sky, 1.3, 0.71, 0.6);
    },
  },
  {
    name: 'tide gauge', near: [16.5, -17], side: 1, offset: 2.8, r: 0.4,
    draw: (b) => {
      for (let k = 0; k < 6; k++) b.box(0.22, 0.5, 0.22, k % 2 ? C.white : C.red, 0, 0.25 + k * 0.5, 0);
      b.box(0.5, 0.12, 0.5, C.ink, 0, 3.05, 0);
      b.box(0.3, 0.12, 0.12, C.white, 0.18, 3.25, 0);
    },
  },
  {
    name: 'herons', near: [12.5, 3], side: 1, offset: 4.0, r: 0.6, ghost: true,
    draw: (b) => heron(b, 0, 0),
  },
  {
    name: 'herons', near: [-2, 18.5], side: -1, offset: 5.0, r: 0.6, ghost: true,
    draw: (b) => { heron(b, 0, 0); heron(b, 0.9, 0.6, 1.4); },
  },

  /* ---- the back straight across the saltmarsh */
  {
    name: 'shipwreck', near: [-16, 20], side: -1, offset: 6.0, r: 3.0, turn: 0.5,
    draw: (b) => {
      const tilt = (o: THREE.Object3D) => { o.rotation.z = 0.32; return o; };
      tilt(b.box(1.8, 0.5, 5.0, C.rust, 0, 0.25, 0));
      for (const s of [-1, 1]) tilt(b.box(0.18, 1.2, 4.0, C.rust, s * 0.95, 0.7 + s * 0.3, -0.3));
      tilt(b.box(1.3, 1.0, 1.0, C.rust, 0, 0.8, 2.2));
      for (let z = -1.8; z <= 1.0; z += 0.7) {
        for (const s of [-1, 1]) { const rib = b.box(0.14, 1.5, 0.14, C.darkTimber, s * 0.95, 1.2 + s * 0.3, z); rib.rotation.z = 0.32 - s * 0.25; }
      }
      tilt(b.box(1.0, 0.8, 1.1, C.darkTimber, 0.1, 1.1, 0.9));
      const mast = b.box(0.16, 3.6, 0.16, C.darkTimber, -0.3, 2.2, 0.4);
      mast.rotation.set(0.25, 0, 0.55);
      b.box(0.5, 0.3, 0.4, C.net, 1.4, 0.15, -1.6);
      b.box(0.36, 0.22, 0.22, C.white, 0.6, 1.5, 2.2);
      b.box(0.3, 0.06, 0.26, C.grey, 0.56, 1.62, 2.2);
    },
  },
  {
    name: 'bird hide', near: [-31, 16.5], side: 1, offset: 4.5, r: 1.8,
    draw: (b) => {
      for (const [x, z] of [[-1, -0.7], [1, -0.7], [-1, 0.7], [1, 0.7]]) b.box(0.14, 0.7, 0.14, C.darkTimber, x, 0.35, z);
      b.box(2.4, 1.4, 1.7, C.timber, 0, 1.4, 0);
      for (let y = 0.85; y < 2.1; y += 0.28) b.box(2.44, 0.05, 1.74, C.darkTimber, 0, y, 0);
      b.box(1.8, 0.16, 0.05, C.black, 0, 1.75, -0.88);
      b.box(2.7, 0.2, 2.0, C.green, 0, 2.2, 0);
      b.box(2.1, 0.2, 1.5, C.green, 0, 2.38, 0);
      b.box(0.8, 0.08, 2.2, C.plank, 0, 0.62, 1.9);
      b.sign('HIDE', '#5b4130', '#f1ece0', 0.9, 0.3, 0.7, 1.2, 1.05, 0);
    },
  },
  {
    name: 'marsh boat', near: [-4.5, 19.5], side: 1, offset: 4.2, r: 1.2, ghost: true, turn: 0.9,
    draw: (b) => {
      b.box(1.0, 0.36, 2.4, C.teal, 0, 0.18, 0);
      b.box(0.8, 0.12, 2.2, C.plank, 0, 0.38, 0);
      b.box(0.5, 0.36, 0.5, C.teal, 0, 0.18, 1.35);
      b.box(1.0, 0.06, 0.22, C.timber, 0, 0.42, -0.2);
      const oar = b.box(0.08, 0.06, 2.4, C.plank, 0.6, 0.45, 0.2); oar.rotation.y = 0.3;
    },
  },

  /* ---- the carousel among the dunes */
  {
    name: 'pillbox', near: [-61, 31], side: -1, offset: 4.5, r: 2.0,
    draw: (b) => {
      for (const ry of [0, Math.PI / 4]) { const o = b.box(2.8, 1.4, 2.8, C.concrete, 0, 0.7, 0); o.rotation.y = ry; }
      for (const ry of [0, Math.PI / 4]) { const o = b.box(3.0, 0.3, 3.0, C.darkConcrete, 0, 1.55, 0); o.rotation.y = ry; }
      b.box(1.4, 0.2, 0.06, C.black, 0, 1.0, 1.42);
      const s2 = b.box(1.0, 0.2, 0.06, C.black, 0, 1.0, 0); s2.rotation.y = Math.PI / 4; s2.position.set(1.0, 1.0, 1.0);
      for (let k = 0; k < 5; k++) b.box(0.55, 0.28, 0.4, C.sand, -1.2 + k * 0.6, 0.14, 1.9);
      b.box(1.0, 0.4, 0.6, C.green, 0.6, 1.8, -0.4);
    },
  },
  {
    name: 'coastguard', near: [-57, 49], side: -1, offset: 4.0, r: 1.8,
    draw: (b) => {
      b.box(2.2, 1.6, 1.8, C.white, 0, 0.8, 0);
      b.box(2.4, 0.25, 2.0, C.navy, 0, 1.72, 0);
      b.box(1.2, 0.6, 1.0, C.white, 0, 2.15, 0);
      b.box(1.0, 0.3, 0.06, C.sky, 0, 2.2, 0.51);
      b.box(0.9, 1.1, 0.06, C.navy, 0.4, 0.6, 0.91);
      b.box(0.1, 4.8, 0.1, C.white, -1.5, 2.4, 0.4);
      b.box(1.2, 0.08, 0.08, C.white, -1.5, 4.2, 0.4);
      b.moving([[1.1, 0.7, 0.03, C.navy, 0.55, 0, 0], [1.1, 0.16, 0.035, C.white, 0.55, 0, 0], [0.16, 0.7, 0.035, C.white, 0.4, 0, 0], [1.1, 0.07, 0.04, C.red, 0.55, 0, 0]],
        { kind: 'sway', axis: 'y', amp: 0.45, speed: 2.8 }, [-1.45, 4.4, 0.4]);
      b.sign('COASTGUARD', '#f1ece0', '#2b4a6e', 1.9, 0.3, -0.2, 1.3, 1.08, 0);
    },
  },

  /* ---- the south straight: the salt works */
  {
    name: 'salt heaps', near: [-33, 57.5], side: 1, offset: 4.5, r: 2.2,
    draw: (b) => {
      for (const [x, z, s] of [[0, 0, 1], [2.0, 0.8, 0.7]]) {
        for (let k = 0; k < 4; k++) {
          const w = (2.6 - k * 0.6) * s;
          b.box(w, 0.42 * s, w, k % 2 ? C.saltShade : C.salt, x, (0.21 + k * 0.42) * s, z);
        }
      }
      b.box(0.1, 1.1, 0.1, C.timber, -1.6, 0.55, 1.0);
      const sh = b.box(0.3, 0.5, 0.06, C.grey, -1.6, 1.0, 1.0); sh.rotation.z = 0.3;
    },
  },
  {
    name: 'salt sacks', near: [-26, 57.5], side: 1, offset: 3.0, r: 1.2,
    draw: (b) => {
      b.box(1.6, 0.15, 1.2, C.plank, 0, 0.08, 0);
      for (let k = 0; k < 6; k++) b.box(0.5, 0.32, 0.55, C.cream, -0.55 + (k % 3) * 0.55, 0.3 + Math.floor(k / 3) * 0.32, (k % 2) * 0.05);
      b.box(0.3, 0.06, 0.4, C.red, 0, 0.82, 0);
      b.box(0.7, 0.4, 0.5, C.rust, 1.3, 0.35, 0.5);
      b.box(0.24, 0.24, 0.08, C.black, 1.3, 0.12, 0.8);
      b.box(0.08, 0.08, 0.9, C.timber, 1.3, 0.5, -0.2);
    },
  },
  {
    name: 'salt works sign', near: [-18, 57.5], side: -1, offset: 2.8, r: 0.6,
    draw: (b) => {
      for (const x of [-0.9, 0.9]) b.box(0.12, 1.5, 0.12, C.darkTimber, x, 0.75, 0);
      b.sign('SALT WORKS', '#e6debc', '#7a3e28', 2.2, 0.55, 0, 1.25, 0.08, 0);
    },
  },

  /* ---- the chicane: nets and the crab shack */
  {
    name: 'net racks', near: [5, 52.5], side: 1, offset: 4.0, r: 2.0, turn: Math.PI / 2,
    draw: (b) => {
      for (const z of [-1.8, 0, 1.8]) b.box(0.12, 1.9, 0.12, C.timber, 0, 0.95, z);
      b.box(0.08, 0.08, 3.8, C.timber, 0, 1.85, 0);
      const net: Part[] = [];
      for (let k = 0; k < 9; k++) net.push([0.03, 1.2 - (k % 3) * 0.12, 0.4, C.net, 0, -0.6 + (k % 3) * 0.06, -1.6 + k * 0.4]);
      net.push([0.05, 0.14, 0.14, C.orange, 0.02, -1.15, -1.0], [0.05, 0.14, 0.14, C.orange, 0.02, -1.15, 0.6], [0.05, 0.14, 0.14, C.yellow, 0.02, -1.15, 1.4]);
      b.moving(net, { kind: 'sway', axis: 'z', amp: 0.12, speed: 1.7 }, [0, 1.8, 0]);
      b.box(0.6, 0.3, 0.6, C.orange, 0.8, 0.15, -0.6);
    },
  },
  {
    name: 'crab shack', near: [15, 56], side: -1, offset: 3.6, r: 2.0,
    draw: (b) => {
      b.box(3.0, 1.8, 2.2, C.red, 0, 0.9, 0);
      for (let x = -1.3; x <= 1.3; x += 0.43) b.box(0.06, 1.8, 2.24, C.rust, x, 0.9, 0);
      b.box(3.3, 0.24, 2.5, C.slate, 0, 1.92, 0);
      b.box(2.6, 0.24, 1.6, C.slate, 0, 2.15, 0);
      b.box(1.0, 1.2, 0.06, C.ink, -0.6, 0.65, 1.11);
      b.box(1.0, 0.5, 0.06, C.cream, 0.7, 1.2, 1.11);
      // the crab on the roof
      b.box(1.4, 0.4, 0.9, C.orange, 0, 2.55, 0);
      b.box(1.0, 0.2, 0.7, C.coral, 0, 2.8, 0);
      for (const s of [-1, 1]) {
        b.box(0.4, 0.3, 0.3, C.orange, s * 0.95, 2.75, 0.55);
        b.box(0.32, 0.36, 0.18, C.orange, s * 1.1, 2.95, 0.75);
        for (const z of [-0.35, 0, 0.3]) { const l = b.box(0.5, 0.08, 0.1, C.orange, s * 0.85, 2.45, z); l.rotation.z = s * -0.5; }
        b.box(0.1, 0.18, 0.1, C.ink, s * 0.25, 2.95, 0.42);
      }
      b.sign('CRAB', '#f1ece0', '#c4473a', 1.0, 0.4, 0.7, 1.2, 1.35, 0);
    },
  },

  /* ---- the run home: the caravan park */
  {
    name: 'caravans', near: [33, 57.5], side: -1, offset: 4.2, r: 2.0, turn: Math.PI / 2,
    draw: (b) => caravan(b, C.teal),
  },
  {
    name: 'caravans', near: [33, 57.5], along: 6, side: -1, offset: 4.6, r: 2.0, turn: Math.PI / 2 + 0.15,
    draw: (b) => caravan(b, C.coral),
  },
  {
    name: 'windsock', near: [52, 47], side: -1, offset: 3.0, r: 0.5,
    draw: (b) => {
      b.box(0.12, 4.0, 0.12, C.white, 0, 2.0, 0);
      const sock: Part[] = [];
      for (let k = 0; k < 5; k++) sock.push([0.42 - k * 0.05, 0.42 - k * 0.05, 0.36, k % 2 ? C.white : C.orange, 0, 0, 0.2 + k * 0.36]);
      b.moving(sock, { kind: 'sway', axis: 'y', amp: 0.7, speed: 1.3 }, [0, 3.9, 0]);
    },
  },
  {
    name: 'mind the gulls', near: [58.5, 28], side: 1, offset: 2.8, r: 0.6,
    draw: (b) => {
      b.box(0.12, 1.6, 0.12, C.darkTimber, 0, 0.8, 0);
      b.sign('MIND THE GULLS', '#f1ece0', '#2c3438', 1.9, 0.5, 0, 1.55, 0.08, 0);
      b.box(0.36, 0.22, 0.22, C.white, 0.5, 1.96, 0);
      b.box(0.3, 0.06, 0.26, C.grey, 0.46, 2.08, 0);
      b.box(0.1, 0.06, 0.06, C.orange, 0.72, 1.98, 0);
    },
  },
];

function heron(b: Builder, x: number, z: number, ry = 0) {
  const put = (w: number, h: number, d: number, c: number, px: number, py: number, pz: number) => {
    const o = b.box(w, h, d, c, x + px * Math.cos(ry) + pz * Math.sin(ry), py, z - px * Math.sin(ry) + pz * Math.cos(ry));
    o.rotation.y = ry;
    return o;
  };
  put(0.06, 0.7, 0.06, C.ink, 0, 0.35, -0.05);
  put(0.06, 0.7, 0.06, C.ink, 0, 0.35, 0.08);
  put(0.3, 0.32, 0.65, C.grey, 0, 0.85, 0);
  put(0.26, 0.1, 0.5, C.slate, 0, 1.02, -0.05);
  put(0.1, 0.5, 0.1, C.white, 0, 1.2, 0.3);
  put(0.14, 0.14, 0.2, C.white, 0, 1.45, 0.36);
  put(0.05, 0.05, 0.32, C.yellow, 0, 1.43, 0.58);
  put(0.16, 0.04, 0.12, C.black, 0, 1.53, 0.3);
}

function caravan(b: Builder, stripe: number) {
  b.box(3.2, 1.5, 1.7, C.cream, 0, 1.05, 0);
  b.box(3.22, 0.28, 1.72, stripe, 0, 0.8, 0);
  b.box(3.0, 0.14, 1.5, C.white, 0, 1.86, 0);
  for (const x of [-0.9, 0.7]) b.box(0.7, 0.4, 0.04, C.sky, x, 1.35, 0.86);
  b.box(0.55, 1.0, 0.04, stripe, 1.25, 0.85, 0.86);
  b.box(0.5, 0.5, 0.2, C.black, 0, 0.3, 0.86);
  b.box(0.5, 0.5, 0.2, C.black, 0, 0.3, -0.86);
  b.box(0.6, 0.1, 0.1, C.ink, -1.9, 0.45, 0);
  b.box(2.2, 0.06, 1.2, stripe, -0.2, 1.75, 1.45);
  for (const x of [-1.25, 0.85]) b.box(0.05, 1.7, 0.05, C.white, x, 0.87, 2.0);
  b.box(0.7, 0.05, 0.5, C.white, -0.2, 0.55, 1.7);
  for (const x of [-0.6, 0.2]) b.box(0.3, 0.45, 0.3, stripe, x, 0.23, 1.6);
}

/* Boats moored in the harbour basin and off the beach, each rocking on its
   own swell. Absolute spots: the water decides, not the circuit. */
const BOATS: { at: [number, number]; rot: number; kind: 'trawler' | 'dinghy' | 'yacht'; hull: number }[] = [
  { at: [51, -73], rot: 0.35, kind: 'trawler', hull: C.navy },
  { at: [59, -71], rot: 0.5, kind: 'dinghy', hull: C.red },
  { at: [66, -70], rot: 0.2, kind: 'yacht', hull: C.white },
  { at: [44, -77], rot: 0.4, kind: 'dinghy', hull: C.yellow },
  { at: [72, -15], rot: 1.9, kind: 'trawler', hull: C.red },
  { at: [74, -33], rot: 1.7, kind: 'yacht', hull: C.white },
  { at: [70.5, 4], rot: 2.0, kind: 'dinghy', hull: C.teal },
];

function boatParts(kind: string, hull: number): Part[] {
  if (kind === 'trawler') {
    return [
      [1.7, 0.7, 4.2, hull, 0, 0.2, 0], [1.2, 0.6, 0.7, hull, 0, 0.25, 2.4],
      [1.76, 0.14, 4.26, C.white, 0, 0.6, 0], [1.4, 0.1, 3.6, C.plank, 0, 0.58, -0.1],
      [1.2, 1.0, 1.2, C.white, 0, 1.15, 0.6], [1.3, 0.14, 1.3, C.red, 0, 1.72, 0.6],
      [0.9, 0.3, 0.05, C.sky, 0, 1.35, 1.22], [0.1, 2.6, 0.1, C.timber, 0, 2.0, -0.6],
      [1.6, 0.06, 0.06, C.timber, 0, 2.6, -0.6], [0.9, 0.5, 0.9, C.net, 0, 0.85, -1.4],
      [0.2, 0.2, 0.2, C.orange, 0.9, 0.6, 1.0], [0.2, 0.2, 0.2, C.orange, -0.9, 0.6, -0.4],
    ];
  }
  if (kind === 'yacht') {
    return [
      [1.3, 0.5, 3.6, hull, 0, 0.15, 0], [0.9, 0.4, 0.6, hull, 0, 0.15, 2.0],
      [1.0, 0.1, 3.0, C.plank, 0, 0.42, -0.1], [0.8, 0.35, 1.0, C.white, 0, 0.6, -0.3],
      [0.08, 4.2, 0.08, C.white, 0, 2.5, 0.4], [0.06, 0.06, 1.8, C.white, 0, 0.9, -0.5],
      [0.04, 3.2, 1.2, C.cream, 0, 2.3, -0.2], [1.36, 0.08, 3.66, C.navy, 0, 0.32, 0],
    ];
  }
  return [
    [0.9, 0.36, 2.0, hull, 0, 0.12, 0], [0.6, 0.36, 0.4, hull, 0, 0.12, 1.15],
    [0.7, 0.08, 1.8, C.plank, 0, 0.3, 0], [0.9, 0.06, 0.2, C.timber, 0, 0.34, 0.1],
    [0.2, 0.3, 0.2, C.ink, 0, 0.35, -1.0],
  ];
}

/* ----------------------------------------------------------------- build */

export function buildCoastQuirks(ctx: CoastQuirkContext) {
  const { track, roadHalf, water, colliders, taken, shadows } = ctx;
  const rnd = seeded(4401);
  const live = new THREE.Group();
  live.name = 'coast-quirks-live';
  const statics = new THREE.Group();
  statics.name = 'coast-quirks';
  const movers: { obj: THREE.Object3D; motion: Motion; phase: number; base: THREE.Euler; y: number }[] = [];
  const placed: string[] = [], skipped: string[] = [];
  const moorings: { x: number; z: number; rotation: number }[] = [];

  const clearOf = (x: number, z: number, r: number) =>
    !colliders.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + r + 0.15)
    && !taken.some((t) => Math.hypot(t.x - x, t.z - z) < t.r * 0.8 + r);

  const builderFor = (root: THREE.Group): Builder => ({
    box: (w, h, d, color, x, y, z) => ctx.addBox(root, w, h, d, color, x, y, z),
    moving: (parts, motion, at = [0, 0, 0]) => {
      const mesh = merged(parts);
      root.updateMatrixWorld(true);
      // moving parts live outside the baked layer, so their pivot sits in world space
      const holder = new THREE.Object3D();
      holder.position.set(...at).applyMatrix4(root.matrixWorld);
      holder.quaternion.copy(root.getWorldQuaternion(new THREE.Quaternion()));
      holder.add(mesh);
      live.add(holder);
      movers.push({ obj: mesh, motion, phase: rnd() * Math.PI * 2, base: mesh.rotation.clone(), y: mesh.position.y });
      return mesh;
    },
    sign: (text, bg, fg, w, h, x, y, z, ry = 0, lean = 1.0) => {
      const m = signBoard(text, bg, fg, w, h);
      root.updateMatrixWorld(true);
      m.position.set(x, y, z).applyMatrix4(root.matrixWorld);
      m.quaternion.copy(root.getWorldQuaternion(new THREE.Quaternion()))
        .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry))
        .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -lean));
      live.add(m);
    },
    rnd,
  });

  for (const spec of PIECES) {
    const base = ctx.cum[ctx.nearestIndex(...spec.near)] + (spec.along ?? 0);
    let done = false;
    for (const da of [0, 1.5, -1.5, 3, -3, 5, -5]) {
      for (const dof of [0, 1, 2, -0.6, 3.2]) {
        const i = ctx.indexAt(base + da);
        const { nx, nz } = normalAt(track, i);
        const dist = spec.side * (roadHalf + spec.offset + dof);
        const x = track[i].x + nx * dist, z = track[i].z + nz * dist;
        if (Math.abs(x) > ctx.half - 1 || Math.abs(z) > ctx.half - 1) continue;
        if (ctx.nearbyRoad(x, z, roadHalf + 0.9 + spec.r)) continue;
        if (spec.wet ? !inSea(water, x, z, -spec.r) : inSea(water, x, z, spec.r * 0.5)) continue;
        if (!clearOf(x, z, spec.r)) continue;
        const g = new THREE.Group();
        g.position.set(x, 0, z);
        // local +z faces the road
        g.rotation.y = Math.atan2(track[i].x - x, track[i].z - z) + (spec.turn ?? 0);
        statics.add(g);
        g.updateMatrixWorld(true);
        spec.draw(builderFor(g));
        if (!spec.ghost) colliders.push({ x, z, r: spec.r * 0.8 });
        taken.push({ x, z, r: spec.r });
        shadows.push({ x, z, rot: g.rotation.y, scale: spec.r * 1.1 });
        placed.push(spec.name);
        done = true;
        break;
      }
      if (done) break;
    }
    if (!done) skipped.push(spec.name);
  }

  for (const boat of BOATS) {
    let spot: [number, number] | null = null;
    for (let k = 0; k < 24 && !spot; k++) {
      const a = k * 2.4, r = k * 0.6;
      const x = boat.at[0] + Math.cos(a) * r, z = boat.at[1] + Math.sin(a) * r;
      if (inSea(water, x, z, -2.6) && !ctx.nearbyRoad(x, z, roadHalf + 3)) spot = [x, z];
    }
    if (!spot) { skipped.push(`boat ${boat.kind}`); continue; }
    const holder = new THREE.Object3D();
    holder.position.set(spot[0], 0, spot[1]);
    holder.rotation.y = boat.rot;
    const mesh = merged(boatParts(boat.kind, boat.hull));
    holder.add(mesh);
    live.add(holder);
    movers.push({ obj: mesh, motion: { kind: 'bob', amp: 0.08, roll: 0.07, speed: 1.2 + rnd() * 0.5 }, phase: rnd() * 6.28, base: mesh.rotation.clone(), y: 0 });
    moorings.push({ x: holder.position.x, z: holder.position.z, rotation: holder.rotation.y });
    placed.push(`boat ${boat.kind}`);
  }

  ctx.group.add(statics, live);
  live.userData.coastQuirks = { placed, skipped };

  return {
    placed, skipped, moorings,
    update(time: number) {
      for (const m of movers) {
        const t = time * (m.motion as { speed: number }).speed + m.phase;
        const mo = m.motion;
        if (mo.kind === 'spin') {
          m.obj.rotation[mo.axis] = m.base[mo.axis] + t;
        } else if (mo.kind === 'sway') {
          m.obj.rotation[mo.axis] = m.base[mo.axis] + Math.sin(t) * mo.amp + Math.sin(t * 2.3) * mo.amp * 0.3;
        } else {
          m.obj.position.y = m.y + Math.sin(t) * mo.amp;
          m.obj.rotation.z = Math.sin(t * 0.9) * mo.roll;
          m.obj.rotation.x = Math.sin(t * 0.7 + 1) * mo.roll * 0.5;
        }
      }
    },
  };
}

/* ---------------------------------------------------------------- ground */

/* Pixel detail painted into the ground canvas: towels and footprints on the
   beach, a wrack line of weed at the tide mark, tyre tracks from the boat
   trailers and a concrete slipway down to the water. */
export function paintCoastGround(g: CanvasRenderingContext2D, track: P2[], water: Water[],
  roadHalf: number, toPx: (x: number, z: number) => [number, number], ppu: number,
  waterMask?: CanvasRenderingContext2D) {
  const rnd = seeded(902);
  const nearRoad = (x: number, z: number, r: number) =>
    track.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < r * r);
  const sea = water[0];
  if (!sea) return;
  const px = Math.max(2, Math.round(ppu * 0.25));

  // wrack line: dark weed and pale shells just above the waterline
  for (const l of water) {
    for (let k = 0; k < 900; k++) {
      const t = rnd() * Math.PI * 2, f = 1.03 + rnd() * 0.05;
      const u = Math.cos(t) * (l.rx - 2) * f, v = Math.sin(t) * (l.rz - 1.8) * f;
      const x = l.x + u * CA - v * SA, z = l.z + u * SA + v * CA;
      if (nearRoad(x, z, roadHalf + 0.6) || !nearRoad(x, z, roadHalf + 22)) continue;
      const [cx, cy] = toPx(x, z);
      const r = rnd();
      g.fillStyle = r < 0.55 ? '#3e5b3a' : r < 0.8 ? '#5d6e3c' : r < 0.93 ? '#efe7d2' : '#d98d77';
      g.fillRect(Math.round(cx / px) * px, Math.round(cy / px) * px, px * (r < 0.55 ? 2 : 1), px);
    }
  }

  // along the beach side of the circuit: towels, footprints, tyre tracks
  const n = track.length;
  let lastTowel = -99;
  for (let i = 0; i < n; i += 2) {
    const a = track[(i - 3 + n) % n], b = track[(i + 3) % n];
    const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz) || 1;
    const nx = dz / len, nz = -dx / len;
    for (const side of [1, -1]) {
      const probe = { x: track[i].x + nx * side * (roadHalf + 6), z: track[i].z + nz * side * (roadHalf + 6) };
      if (!inSea(water, probe.x, probe.z, 4) || inSea(water, probe.x, probe.z, -1)) continue;
      // footprints wandering down to the water
      if (rnd() < 0.18) {
        let fx = track[i].x + nx * side * (roadHalf + 1.6), fz = track[i].z + nz * side * (roadHalf + 1.6);
        const wob = (rnd() - 0.5) * 0.6;
        for (let s = 0; s < 14; s++) {
          fx += nx * side * 0.45 + (dx / len) * wob;
          fz += nz * side * 0.45 + (dz / len) * wob;
          if (inSea(water, fx, fz, 0) || nearRoad(fx, fz, roadHalf + 0.8)) break;
          const [cx, cy] = toPx(fx + (s % 2 ? 0.12 : -0.12) * (dz / len), fz - (s % 2 ? 0.12 : -0.12) * (dx / len));
          g.fillStyle = 'rgba(120,96,62,0.55)';
          g.fillRect(cx | 0, cy | 0, px, px);
        }
      }
      // beach towels, every few metres
      if (i - lastTowel > 7 && rnd() < 0.45) {
        lastTowel = i;
        const off = roadHalf + 2.2 + rnd() * 2.2;
        const x = track[i].x + nx * side * off, z = track[i].z + nz * side * off;
        if (inSea(water, x, z, 0.6) || nearRoad(x, z, roadHalf + 1.2)) continue;
        const [cx, cy] = toPx(x, z);
        const cols = [['#e5786a', '#f1ece0'], ['#2f7f8a', '#f1ece0'], ['#e9c04f', '#c4473a'], ['#8fd0b8', '#2b4a6e']];
        const [c1, c2] = cols[(rnd() * cols.length) | 0];
        g.save();
        g.translate(cx, cy);
        g.rotate(Math.atan2(dz, dx) + (rnd() - 0.5) * 0.6);
        const w = 1.9 * ppu, h = 0.9 * ppu;
        g.fillStyle = 'rgba(60,48,30,0.25)';
        g.fillRect(-w / 2 + 2, -h / 2 + 2, w, h);
        for (let s = 0; s < 6; s++) {
          g.fillStyle = s % 2 ? c2 : c1;
          g.fillRect(-w / 2 + (s * w) / 6, -h / 2, w / 6 + 0.5, h);
        }
        g.restore();
      }
    }
  }

  // the slipway by the jetty: a concrete ramp with trailer tracks down to it
  const slip = { x: 68.5, z: 9 };
  const [sx, sy] = toPx(slip.x, slip.z);
  if (waterMask) {
    waterMask.save();
    waterMask.translate(sx, sy);
    waterMask.rotate(-0.1);
    waterMask.clearRect(-1.5 * ppu, -1.4 * ppu, 9 * ppu, 2.8 * ppu);
    waterMask.restore();
  }
  g.save();
  g.translate(sx, sy);
  g.rotate(-0.1);
  g.fillStyle = '#9ea39b';
  g.fillRect(-1.5 * ppu, -1.4 * ppu, 9 * ppu, 2.8 * ppu);
  g.fillStyle = '#7f857d';
  for (let k = 0; k < 9; k++) g.fillRect(-1.5 * ppu + k * ppu, -1.4 * ppu, 2, 2.8 * ppu);
  g.fillStyle = 'rgba(63,91,58,0.7)';
  g.fillRect(4.5 * ppu, -1.4 * ppu, 3 * ppu, 2.8 * ppu);
  g.restore();
}
