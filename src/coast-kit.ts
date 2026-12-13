import * as THREE from 'three';

/* Shared pieces of Saltmarsh Coast's dressing: palette, box merging, signs
   and the shape of the water. */

export type P2 = { x: number; z: number };
export type Water = { x: number; z: number; rx: number; rz: number };

export const TILT = 0.35;
export const CA = Math.cos(TILT), SA = Math.sin(TILT);

/* The painted sea is an ellipse tilted by 0.35 rad with its waterline 2 m
   (rx) and 1.8 m (rz) inside the sand. pad > 0 grows it, pad < 0 shrinks it. */
export function inSea(water: Water[], x: number, z: number, pad = 0) {
  return water.some((l) => {
    const dx = x - l.x, dz = z - l.z;
    const u = dx * CA + dz * SA, v = -dx * SA + dz * CA;
    return (u / (l.rx - 2 + pad)) ** 2 + (v / (l.rz - 1.8 + pad)) ** 2 < 1;
  });
}

export function normalAt(track: P2[], i: number) {
  const n = track.length;
  const a = track[(i - 3 + n) % n], b = track[(i + 3) % n];
  const dx = b.x - a.x, dz = b.z - a.z;
  const len = Math.hypot(dx, dz) || 1;
  return { nx: dz / len, nz: -dx / len, tx: dx / len, tz: dz / len };
}

// palette: kept small, since the bake makes one draw call per colour
export const C = {
  white: 0xf1ece0, cream: 0xe6debc, sand: 0xd8c690, ink: 0x2c3438, slate: 0x4c5a63,
  red: 0xc4473a, rust: 0x9a4a2e, coral: 0xe5786a, pink: 0xeaa3b4, yellow: 0xe9c04f,
  mint: 0x8fd0b8, teal: 0x2f7f8a, navy: 0x2b4a6e, sky: 0x8cc4dc, orange: 0xe58a3a,
  timber: 0x8a6440, darkTimber: 0x5b4130, plank: 0xa9865a, concrete: 0x9ea39b,
  darkConcrete: 0x6e746d, grey: 0x8b9296, salt: 0xf6f3ea, saltShade: 0xd9d6cc,
  net: 0x3d5a4a, green: 0x4e7a46, glass: 0xf7e7a0, black: 0x22201e,
};

export type Part = [w: number, h: number, d: number, color: number, x: number, y: number, z: number, ry?: number, rz?: number, rx?: number];

const vcMaterial = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
const unitBox = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();

/* One mesh from many coloured boxes, for the parts that move. */
export function merged(parts: Part[]) {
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
export function signBoard(text: string, bg: string, fg: string, w: number, h: number) {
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

export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function boatParts(kind: string, hull: number): Part[] {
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


/* Arc-length lookups along the closed circuit: where a spot `s` metres into
   the lap is, and which way the road runs there. side +1 is the left of the
   driving line, as in normalAt. */
export class TrackFrame {
  readonly cum: number[] = [];
  readonly total: number;
  readonly track: P2[];
  constructor(track: P2[]) {
    this.track = track;
    let d = 0;
    track.forEach((p, i) => {
      if (i) d += Math.hypot(p.x - track[i - 1].x, p.z - track[i - 1].z);
      this.cum.push(d);
    });
    const a = track[track.length - 1], b = track[0];
    this.total = d + Math.hypot(a.x - b.x, a.z - b.z);
  }
  nearest(x: number, z: number) {
    let bi = 0, bd = Infinity;
    this.track.forEach((p, i) => {
      const d = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (d < bd) { bd = d; bi = i; }
    });
    return bi;
  }
  sOf(x: number, z: number) { return this.cum[this.nearest(x, z)]; }
  indexAt(s: number) {
    const m = ((s % this.total) + this.total) % this.total;
    let lo = 0, hi = this.cum.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.cum[mid] <= m) lo = mid; else hi = mid - 1;
    }
    return lo;
  }
  at(s: number, side = 0, dist = 0) {
    const i = this.indexAt(s);
    const { nx, nz, tx, tz } = normalAt(this.track, i);
    const p = this.track[i], q = this.track[(i + 1) % this.track.length];
    const m = ((s % this.total) + this.total) % this.total;
    const seg = (this.cum[i + 1] ?? this.total) - this.cum[i];
    const f = seg > 0 ? (m - this.cum[i]) / seg : 0;
    const x = p.x + (q.x - p.x) * f, z = p.z + (q.z - p.z) * f;
    return { x: x + nx * side * dist, z: z + nz * side * dist, tx, tz, nx, nz, i };
  }
  nearRoad(x: number, z: number, r: number) {
    const r2 = r * r;
    return this.track.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < r2);
  }
}

/* The loop the harbour trawler steams round its basin; moorings keep clear of it. */
export function trawlerPath(basin: Water) {
  const a = basin.rx - 12, b = basin.rz - 6.4;
  return (th: number): P2 => {
    const u = Math.cos(th) * a, v = Math.sin(th) * b;
    return { x: basin.x + u * CA - v * SA, z: basin.z + u * SA + v * CA };
  };
}
export const TRAWLER_LANE = 2.6;

/* The tidal creek that wanders beside the marsh stretch of the lap, so the
   painted ground, the reeds and the wading birds all agree on where it is. */
export function marshSpan(F: TrackFrame): [number, number] {
  return [F.sOf(16, -14), F.sOf(-44, 16.5)];
}
export function creekDist(roadHalf: number, s: number, side: number) {
  return roadHalf + 4.9 + 1.5 * Math.sin(s * 0.075 + side) + 0.8 * Math.sin(s * 0.21 + 2 * side);
}
/* The dunes and the salt railway along the south straight. */
export function southSpan(F: TrackFrame): [number, number] {
  return [F.sOf(-38, 57.5), F.sOf(29, 57.5)];
}
/** the salt railway runs this far from the centreline, inside the south straight */
export const RAIL_DIST = 14.5;
