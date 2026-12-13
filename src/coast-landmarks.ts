import * as THREE from 'three';
import {
  C, CA, SA, RAIL_DIST, TrackFrame, boatParts, creekDist, inSea, marshSpan, merged, seeded, signBoard,
  southSpan, trawlerPath, type P2, type Part, type Water,
} from './coast-kit';
import type { CoastQuirkContext } from './coast-quirks';
import { CAR_COLLISION_RADIUS } from './car';

/* Saltmarsh Coast's landmark moments: the places a lap is remembered by.
   The harbour at the hairpin (a stone quay, a lighthouse on its pier
   sweeping its beam, a trawler working the basin with gulls in tow), the
   tidal marsh (a creek beside the road, reed beds, egrets that lift off as
   the car comes by, a boardwalk), the crab shack on the south straight
   (a giant crab on the roof waving its claws, smoke, crabs scuttling on the
   sand) and the dunes and salt railway along the run home. */

type Racer = { x: number; z: number };
type Tick = (time: number, dt: number, racer?: Racer) => void;

const SKIN = 0xe0a882;
const unit = new THREE.BoxGeometry(1, 1, 1);

export function buildCoastLandmarks(ctx: CoastQuirkContext, statics: THREE.Group, live: THREE.Group) {
  const { track, roadHalf, water, colliders, taken, shadows } = ctx;
  const F = new TrackFrame(track);
  const rnd = seeded(7313);
  const ticks: Tick[] = [];
  const placed: string[] = [], skipped: string[] = [];
  const rippleBoats: THREE.Object3D[] = [];
  const abs = new THREE.Group();
  abs.name = 'coast-landmarks';
  statics.add(abs);

  /* ------------------------------------------------------------ helpers */

  const site = (x: number, z: number, ry = 0) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    abs.add(g);
    const put = (w: number, h: number, d: number, c: number, lx: number, y: number, lz: number,
      lry = 0, lrz = 0, lrx = 0) => {
      const o = ctx.addBox(g, w, h, d, c, lx, y, lz);
      o.rotation.set(lrx, lry, lrz, 'YXZ');
      return o;
    };
    // local -> world, for the parts that move
    const world = (lx: number, lz: number): P2 => ({
      x: x + lx * Math.cos(ry) + lz * Math.sin(ry),
      z: z - lx * Math.sin(ry) + lz * Math.cos(ry),
    });
    return { put, world, ry };
  };
  type Site = ReturnType<typeof site>;
  const box = site(0, 0, 0).put;

  const mover = (parts: Part[], x: number, y: number, z: number, ry = 0) => {
    const holder = new THREE.Object3D();
    holder.position.set(x, y, z);
    holder.rotation.order = 'YXZ';
    holder.rotation.y = ry;
    const mesh = merged(parts);
    holder.add(mesh);
    live.add(holder);
    return holder;
  };
  const siteMover = (s: Site, parts: Part[], lx: number, y: number, lz: number) => {
    const p = s.world(lx, lz);
    return mover(parts, p.x, y, p.z, s.ry);
  };
  const sign = (text: string, bg: string, fg: string, w: number, h: number,
    x: number, y: number, z: number, ry: number, lean = 0.9) => {
    const m = signBoard(text, bg, fg, w, h);
    m.position.set(x, y, z);
    m.rotation.set(-lean, ry, 0, 'YXZ');
    live.add(m);
  };
  /* signs face back down the road at the cars coming towards them, so the
     chase camera reads them square on */
  const siteSign = (s: Site, text: string, bg: string, fg: string, w: number, h: number,
    lx: number, y: number, lz: number, lean = 0.9) => {
    const p = s.world(lx, lz);
    const { tx, tz } = F.at(F.sOf(p.x, p.z));
    sign(text, bg, fg, w, h, p.x, y, p.z, Math.atan2(-tx, -tz), lean);
  };

  const overlaps = (x: number, z: number, r: number) =>
    colliders.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + r + 0.15)
    || taken.some((t) => Math.hypot(t.x - x, t.z - z) < t.r * 0.8 + r);
  const clear = (x: number, z: number, r: number, ghost = false) =>
    Math.abs(x) < ctx.half - 2 && Math.abs(z) < ctx.half - 2
    && !ctx.nearbyRoad(x, z, roadHalf + (ghost ? r + 0.9 : r * 0.8 + CAR_COLLISION_RADIUS + 0.1))
    && !inSea(water, x, z, r * 0.5)
    && !overlaps(x, z, r);
  const solid = (x: number, z: number, r: number, rot = 0) => {
    colliders.push({ x, z, r: r * 0.8 });
    taken.push({ x, z, r });
    shadows.push({ x, z, rot, scale: r * 1.1 });
  };
  const faceRoad = (x: number, z: number) => {
    const p = track[F.nearest(x, z)];
    return Math.atan2(p.x - x, p.z - z);
  };
  /* the first clear spot `dist` out from the road near lap distance s */
  const spotNear = (s: number, side: number, dist: number, r: number, ghost = false) => {
    for (const ds of [0, 2, -2, 4, -4, 6, -6, 9, -9]) {
      for (const dd of [0, 1, 2.2, -0.5]) {
        const p = F.at(s + ds, side, dist + dd);
        if (clear(p.x, p.z, r, ghost)) return p;
      }
    }
    return null;
  };

  const person = (put: Site['put'], lx: number, lz: number, shirt: number, legs = C.navy, hat = -1) => {
    put(0.14, 0.62, 0.14, legs, lx - 0.1, 0.31, lz);
    put(0.14, 0.62, 0.14, legs, lx + 0.1, 0.31, lz);
    put(0.44, 0.58, 0.28, shirt, lx, 0.9, lz);
    put(0.12, 0.5, 0.12, shirt, lx - 0.28, 0.92, lz);
    put(0.12, 0.5, 0.12, shirt, lx + 0.28, 0.92, lz);
    put(0.28, 0.28, 0.28, SKIN, lx, 1.35, lz);
    if (hat >= 0) put(0.34, 0.1, 0.34, hat, lx, 1.52, lz);
  };

  const gull = (scale = 1.6) => {
    const holder = new THREE.Object3D();
    holder.rotation.order = 'YXZ';
    const body = merged([
      [0.22, 0.2, 0.55, C.white, 0, 0, 0], [0.18, 0.16, 0.18, C.white, 0, 0.08, 0.32],
      [0.06, 0.05, 0.16, C.orange, 0, 0.06, 0.48], [0.2, 0.06, 0.2, C.grey, 0, 0.02, -0.34],
    ]);
    const wl = merged([[0.75, 0.04, 0.28, C.grey, 0.37, 0, 0], [0.2, 0.045, 0.26, C.black, 0.72, 0, -0.02]]);
    const wr = merged([[0.75, 0.04, 0.28, C.grey, -0.37, 0, 0], [0.2, 0.045, 0.26, C.black, -0.72, 0, -0.02]]);
    wl.position.x = 0.1;
    wr.position.x = -0.1;
    holder.add(body, wl, wr);
    holder.scale.setScalar(scale);
    live.add(holder);
    return {
      holder,
      flap(a: number) { wl.rotation.z = a; wr.rotation.z = -a; },
    };
  };

  /* ------------------------------------------------------------ harbour */

  const basin = water.reduce((a, b) => (b.rx * b.rz < a.rx * a.rz ? b : a));
  const sea = water.filter((w) => w !== basin);
  const waterline = (t: number, grow = 0) => {
    const u = Math.cos(t) * (basin.rx - 2 + grow), v = Math.sin(t) * (basin.rz - 1.8 + grow);
    return { x: basin.x + u * CA - v * SA, z: basin.z + u * SA + v * CA };
  };
  {
    // the quay: a stone apron with coping, fenders and bollards round the road side of the basin
    let k = 0;
    for (let t = 0; t < Math.PI * 2; t += 0.045) {
      const p = waterline(t), q = waterline(t, 1);
      const ol = Math.hypot(q.x - p.x, q.z - p.z) || 1;
      const ox = (q.x - p.x) / ol, oz = (q.z - p.z) / ol;
      if (!ctx.nearbyRoad(p.x, p.z, roadHalf + 10)) continue;
      if (inSea(sea, p.x, p.z, 0)) continue;
      const cx = p.x + ox * 1.3, cz = p.z + oz * 1.3;
      if (ctx.nearbyRoad(cx, cz, roadHalf + 1.6)) continue;
      const ry = Math.atan2(ox, oz);
      box(1.15, 0.36, 2.8, C.concrete, cx, 0.18, cz, ry);
      box(1.15, 0.1, 0.4, C.cream, p.x + ox * 0.2, 0.4, p.z + oz * 0.2, ry);
      if (k % 3 === 0) box(0.55, 0.5, 0.24, C.black, p.x - ox * 0.05, 0.18, p.z - oz * 0.05, ry);
      if (k % 5 === 2) {
        box(0.34, 0.5, 0.34, C.ink, p.x + ox * 0.6, 0.6, p.z + oz * 0.6, ry);
        box(0.48, 0.1, 0.48, C.ink, p.x + ox * 0.6, 0.88, p.z + oz * 0.6, ry);
      }
      if (k % 9 === 4 && !ctx.nearbyRoad(p.x + ox * 2, p.z + oz * 2, roadHalf + 1.8)) {
        // crates and a heap of net on the quay
        const cols = [C.orange, C.sky, C.teal, C.red];
        for (let j = 0; j < 4; j++) {
          box(0.6, 0.38, 0.45, cols[(k + j) % 4], p.x + ox * 1.9 + (j % 2) * 0.62 * oz, 0.55 + Math.floor(j / 2) * 0.4,
            p.z + oz * 1.9 - (j % 2) * 0.62 * ox, ry);
        }
        box(0.9, 0.3, 0.8, C.net, p.x + ox * 1.6 - oz * 1.1, 0.5, p.z + oz * 1.6 + ox * 1.1, ry + 0.4);
      }
      k++;
    }
    placed.push('quay');

    // the pier at the hairpin apex, and the lighthouse at its end
    const apexI = F.nearest(61, -58.5);
    const ap = track[apexI];
    let ox = basin.x - ap.x, oz = basin.z - ap.z;
    const ol = Math.hypot(ox, oz);
    ox /= ol; oz /= ol;
    const ry = Math.atan2(ox, oz);
    const end = roadHalf + 3.5;
    for (let d = roadHalf + 2; d < end; d += 1.0) {
      box(2.6, 0.55, 1.05, C.concrete, ap.x + ox * d, 0.27, ap.z + oz * d, ry);
      for (const s of [-1, 1]) box(0.25, 0.22, 1.05, C.darkConcrete, ap.x + ox * d + oz * s * 1.2, 0.62, ap.z + oz * d - ox * s * 1.2, ry);
    }
    const L = { x: ap.x + ox * (end + 1.2), z: ap.z + oz * (end + 1.2) };
    const lh = site(L.x, L.z, ry + Math.PI);
    lh.put(4.6, 0.8, 4.6, C.darkConcrete, 0, 0.4, 0);
    lh.put(4.8, 0.12, 4.8, C.cream, 0, 0.84, 0);
    for (let k2 = 0; k2 < 9; k2++) {
      const r = 1.5 - k2 * 0.06;
      const color = k2 % 2 ? C.white : C.red;
      lh.put(r * 2, 1.05, r * 1.2, color, 0, 1.4 + k2 * 1.05, 0);
      lh.put(r * 1.2, 1.05, r * 2, color, 0, 1.4 + k2 * 1.05, 0);
      if (k2 % 3 === 1) lh.put(0.3, 0.45, 0.06, C.navy, 0, 1.4 + k2 * 1.05, r);
    }
    lh.put(0.6, 1.0, 0.08, C.navy, 0, 1.3, 1.5);
    lh.put(2.9, 0.22, 2.9, C.ink, 0, 10.9, 0);
    for (const s of [-1, 1]) {
      lh.put(2.9, 0.4, 0.07, C.ink, 0, 11.2, s * 1.42);
      lh.put(0.07, 0.4, 2.9, C.ink, s * 1.42, 11.2, 0);
    }
    lh.put(1.7, 0.3, 1.7, C.red, 0, 12.55, 0);
    lh.put(1.1, 0.4, 1.1, C.red, 0, 12.9, 0);
    lh.put(0.12, 0.7, 0.12, C.ink, 0, 13.4, 0);
    lh.put(0.5, 0.06, 0.08, C.ink, 0.2, 13.6, 0);
    solid(L.x, L.z, 2.4, ry);
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xfff2b0, toneMapped: false });
    const lamp = new THREE.Mesh(unit, lampMat);
    lamp.scale.set(1.5, 1.2, 1.5);
    lamp.position.set(L.x, 11.8, L.z);
    live.add(lamp);
    const housing = mover([[0.5, 0.9, 0.5, C.ink, 0.62, 0, 0], [0.5, 0.9, 0.5, C.ink, -0.62, 0, 0]], L.x, 11.8, L.z);
    const Lb = 20, Wb = 6;
    const beamGeo = new THREE.BufferGeometry();
    beamGeo.setAttribute('position', new THREE.Float32BufferAttribute([
      0, 0, 0, Lb, -1.2, -Wb / 2, Lb, -1.2, Wb / 2,
      0, 0, 0, -Lb, -1.2, Wb / 2, -Lb, -1.2, -Wb / 2,
    ], 3));
    const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({
      color: 0xfff0a0, transparent: true, opacity: 0.3, depthWrite: false,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
    }));
    beam.position.set(L.x, 11.8, L.z);
    beam.renderOrder = 3;
    live.add(beam);
    ticks.push((t) => {
      beam.rotation.y = t * 0.9;
      housing.rotation.y = t * 0.9 + Math.PI / 2;
      const glow = 0.5 + 0.5 * Math.cos(t * 1.8);
      lampMat.color.setRGB(1, 0.86 + 0.14 * glow, 0.45 + 0.45 * glow);
    });
    placed.push('lighthouse');

    // gulls wheeling round the lighthouse
    for (let i = 0; i < 6; i++) {
      const g = gull();
      const r = 3.6 + i * 1.1, h = 8.5 + (i % 3) * 1.5, sp = (0.45 + i * 0.07) * (i % 2 ? -1 : 1), ph = i * 1.7;
      ticks.push((t) => {
        const a = t * sp + ph;
        g.holder.position.set(L.x + Math.cos(a) * r, h + Math.sin(t * 0.7 + i) * 0.6, L.z + Math.sin(a) * r);
        const vx = -Math.sin(a) * sp, vz = Math.cos(a) * sp;
        g.holder.rotation.y = Math.atan2(vx, vz);
        g.holder.rotation.z = -0.35 * Math.sign(sp);
        g.flap(Math.sin(t * 10 + i) * (Math.sin(t * 0.8 + i) > 0.2 ? 0.6 : 0.08));
      });
    }

    // a trawler working the basin, wake and gulls behind it
    const pathAt = trawlerPath(basin);
    const trawler = mover(boatParts('trawler', C.red), 0, 0, 0);
    trawler.name = 'coast-working-trawler';
    trawler.scale.setScalar(1.15);
    rippleBoats.push(trawler);
    const wakeMat = new THREE.MeshBasicMaterial({ color: 0xeef6f2, transparent: true, opacity: 0.6, toneMapped: false });
    const wake: THREE.Mesh[] = [];
    for (let k2 = 0; k2 < 16; k2++) {
      const m = new THREE.Mesh(unit, wakeMat);
      live.add(m);
      wake.push(m);
    }
    const tgulls = [gull(1.4), gull(1.4), gull(1.4)];
    ticks.push((t) => {
      const th = t * 0.2;
      const p = pathAt(th), q = pathAt(th + 0.01);
      const hd = Math.atan2(q.x - p.x, q.z - p.z);
      trawler.position.set(p.x, Math.sin(t * 1.6) * 0.08, p.z);
      trawler.rotation.set(Math.sin(t * 1.1) * 0.04, hd, Math.sin(t * 1.4) * 0.06);
      for (let k2 = 0; k2 < 8; k2++) {
        const w = pathAt(th - (k2 + 1) * 0.035), w2 = pathAt(th - (k2 + 1) * 0.035 + 0.01);
        const wh = Math.atan2(w2.x - w.x, w2.z - w.z);
        for (const s of [0, 1]) {
          const m = wake[k2 * 2 + s], spread = (0.5 + k2 * 0.22) * (s ? 1 : -1);
          m.position.set(w.x + Math.cos(wh) * spread, 0.06, w.z - Math.sin(wh) * spread);
          m.rotation.y = wh + (s ? 0.5 : -0.5);
          m.scale.set(0.35, 0.05, 1.2 - k2 * 0.1);
        }
      }
      tgulls.forEach((g, i) => {
        const ga = t * (0.9 + i * 0.2) + i * 2.1, r = 2.6 + i * 0.7;
        g.holder.position.set(p.x + Math.cos(ga) * r, 4.2 + i * 0.7 + Math.sin(t + i) * 0.3, p.z + Math.sin(ga) * r);
        g.holder.rotation.y = Math.atan2(-Math.sin(ga), Math.cos(ga));
        g.holder.rotation.z = -0.4;
        g.flap(Math.sin(t * 11 + i) * 0.55);
      });
    });
    placed.push('trawler');

    // the fish stall on the quay, before the apex
    const sApex = F.cum[apexI];
    const n0 = F.at(sApex);
    const side = Math.sign(n0.nx * ox + n0.nz * oz) || 1;
    const fs = spotNear(sApex - 11, side, roadHalf + 4.2, 1.6);
    if (fs) {
      const st = site(fs.x, fs.z, faceRoad(fs.x, fs.z));
      const { put } = st;
      put(2.8, 0.12, 1.1, C.plank, 0, 0.85, 0.5);
      for (const x of [-1.25, 1.25]) for (const z of [0.05, 0.95]) put(0.1, 0.85, 0.1, C.darkTimber, x, 0.42, z);
      for (const [x, c] of [[-0.9, C.sky], [0, C.white], [0.9, C.sky]] as [number, number][]) {
        put(0.8, 0.16, 0.8, c, x, 0.98, 0.5);
        for (let f = 0; f < 3; f++) put(0.6, 0.08, 0.14, f % 2 ? C.grey : C.slate, x, 1.08, 0.25 + f * 0.25, 0.2 * (f - 1));
      }
      for (let k2 = 0; k2 < 7; k2++) put(0.42, 0.06, 1.7, k2 % 2 ? C.white : C.red, -1.26 + k2 * 0.42, 2.15, 0.45, 0, 0, 0.32);
      for (const x of [-1.4, 1.4]) for (const z of [-0.3, 1.2]) put(0.08, 2.2, 0.08, C.white, x, 1.1, z);
      put(1.2, 0.8, 0.8, C.white, 1.9, 0.4, -0.2);
      person(put, 0, -0.4, C.white, C.navy, C.navy);
      siteSign(st, 'FRESH FISH', '#2b4a6e', '#f4ead0', 2.4, 0.5, 0, 2.55, 1.35, 0.8);
      solid(fs.x, fs.z, 1.6);
      placed.push('fish stall');
    } else skipped.push('fish stall');
  }

  /* --------------------------------------------------------- tidal marsh */

  const [m0, m1] = marshSpan(F);
  const creekAt = (s: number, side: number, extra = 0) => F.at(s, side, creekDist(roadHalf, s, side) + extra);
  const creekOk = (p: P2) => !ctx.nearbyRoad(p.x, p.z, roadHalf + 2.4) && !inSea(water, p.x, p.z, 1);
  {
    // a boardwalk out across the creek, with a birdwatcher at the end
    let built = false;
    for (const f of [0.34, 0.28, 0.4, 0.22, 0.55]) {
      for (const side of [1, -1]) {
        if (built) break;
        const s = m0 + (m1 - m0) * f;
        const start = F.at(s, side, roadHalf + 2.6);
        const cd = creekDist(roadHalf, s, side);
        const len = cd - roadHalf + 1.4;
        const nx = F.at(s).nx * side, nz = F.at(s).nz * side;
        let ok = creekOk(creekAt(s, side));
        for (let d = 0; d <= len + 2 && ok; d += 1) {
          const x = start.x + nx * d, z = start.z + nz * d;
          if (ctx.nearbyRoad(x, z, roadHalf + 2.4) && d > 0.5) ok = false;
          if (overlaps(x, z, 0.9)) ok = false;
        }
        if (!ok) continue;
        const bw = site(start.x, start.z, Math.atan2(nx, nz));
        const { put } = bw;
        for (let z = 0; z < len; z += 0.45) put(1.4, 0.08, 0.36, z % 0.9 < 0.45 ? C.plank : C.timber, 0, 0.42, z);
        for (let z = 0; z < len; z += 1.8) for (const x of [-0.7, 0.7]) put(0.12, 1.0, 0.12, C.darkTimber, x, 0.5, z);
        for (const x of [-0.7, 0.7]) put(0.08, 0.08, len, C.timber, x, 0.95, len / 2);
        put(2.8, 0.1, 2.4, C.plank, 0, 0.44, len + 1.1);
        for (const [x, z] of [[-1.35, len], [1.35, len], [-1.35, len + 2.2], [1.35, len + 2.2]]) put(0.12, 1.0, 0.12, C.darkTimber, x, 0.5, z);
        put(2.8, 0.08, 0.08, C.timber, 0, 0.95, len + 2.25);
        person(put, 0.5, len + 1.4, C.green, C.ink, C.yellow);
        put(0.08, 0.9, 0.08, C.ink, -0.3, 0.9, len + 1.6);
        put(0.16, 0.16, 0.6, C.ink, -0.3, 1.4, len + 1.8, 0, 0, -0.25);
        siteSign(bw, 'NATURE RESERVE', '#3d5a4a', '#f1ece0', 2.2, 0.5, 1.6, 1.1, -0.2, 0.9);
        put(0.1, 0.9, 0.1, C.darkTimber, 1.6, 0.45, -0.3);
        for (let d = 0; d < len + 2.4; d += 1.5) taken.push({ x: start.x + nx * d, z: start.z + nz * d, r: 1.4 });
        placed.push('boardwalk');
        built = true;
      }
    }
    if (!built) skipped.push('boardwalk');

    const reedCols = [0x9a9a4a, 0xb9a865, 0x6f8a3e, 0x8a9c50];
    const reeds = (x: number, z: number) => {
      const n = 7 + Math.floor(rnd() * 5);
      for (let k = 0; k < n; k++) {
        const h = 0.9 + rnd() * 1.0;
        const jx = (rnd() - 0.5) * 0.9, jz = (rnd() - 0.5) * 0.9;
        const o = box(0.08, h, 0.08, reedCols[k % 4], x + jx, h / 2, z + jz, 0, (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3);
        if (k % 2 === 0) box(0.13, 0.3, 0.13, 0x6b4a2e, x + jx + o.rotation.z * -h * 0.5, h, z + jz + o.rotation.x * h * 0.5);
      }
    };
    let beds = 0;
    for (const side of [1, -1]) {
      for (let s = m0; s < m1; s += 1.6) {
        if (rnd() < 0.2) continue;
        if (!creekOk(creekAt(s, side))) continue;
        for (const bank of [-1, 1]) {
          const p = creekAt(s + (rnd() - 0.5), side, bank * (1.5 + rnd() * 1.3));
          if (ctx.nearbyRoad(p.x, p.z, roadHalf + 1.7) || overlaps(p.x, p.z, 0.5)) continue;
          reeds(p.x, p.z);
          taken.push({ x: p.x, z: p.z, r: 0.7 });
          beds++;
        }
      }
    }
    placed.push(`reed beds x${beds}`);

    // egrets standing in the creek: they lift off as the car comes by
    type Bird = { holder: THREE.Object3D; flap: (a: number) => void; home: P2; ry: number; t0: number; dir: P2; flying: boolean };
    const birds: Bird[] = [];
    const egret = () => {
      const holder = new THREE.Object3D();
      holder.rotation.order = 'YXZ';
      const body = merged([
        [0.05, 0.62, 0.05, C.black, 0, 0.31, -0.04], [0.05, 0.62, 0.05, C.black, 0, 0.31, 0.06],
        [0.3, 0.32, 0.62, C.white, 0, 0.8, 0], [0.24, 0.1, 0.3, C.white, 0, 0.84, -0.4],
        [0.09, 0.5, 0.09, C.white, 0, 1.12, 0.27], [0.14, 0.14, 0.2, C.white, 0, 1.38, 0.33],
        [0.05, 0.05, 0.32, C.yellow, 0, 1.36, 0.56],
      ]);
      const wl = merged([[0.85, 0.05, 0.42, C.white, 0.42, 0, 0]]);
      const wr = merged([[0.85, 0.05, 0.42, C.white, -0.42, 0, 0]]);
      wl.position.set(0.12, 0.9, 0);
      wr.position.set(-0.12, 0.9, 0);
      holder.add(body, wl, wr);
      holder.scale.setScalar(2.2);
      live.add(holder);
      return { holder, flap(a: number) { wl.rotation.z = a; wr.rotation.z = -a; } };
    };
    for (const [f, side] of [[0.16, -1], [0.44, 1], [0.72, -1], [0.9, 1]] as [number, number][]) {
      const s = m0 + (m1 - m0) * f;
      for (let k = 0; k < 6; k++) {
        const p = creekAt(s + (k - 2.5) * 1.4 + rnd() * 0.5, side, (rnd() - 0.5) * 0.8);
        if (!creekOk(p)) continue;
        const e = egret();
        const ry = rnd() * Math.PI * 2;
        e.holder.position.set(p.x, 0, p.z);
        e.holder.rotation.y = ry;
        e.flap(-1.4);
        birds.push({ ...e, home: { x: p.x, z: p.z }, ry, t0: 0, dir: { x: 0, z: 1 }, flying: false });
      }
    }
    ticks.push((t, _dt, racer) => {
      for (const b of birds) {
        const near = racer ? Math.hypot(racer.x - b.home.x, racer.z - b.home.z) : 99;
        if (!b.flying) {
          b.holder.rotation.x = Math.max(0, Math.sin(t * 0.9 + b.home.x)) * 0.35;
          if (near < 15) {
            b.flying = true;
            b.t0 = t;
            const dx = b.home.x - (racer?.x ?? 0), dz = b.home.z - (racer?.z ?? 0), dl = Math.hypot(dx, dz) || 1;
            const turn = (Math.sin(b.home.x * 12.9 + b.home.z * 78.2) - 0.2) * 0.9;
            b.dir = {
              x: (dx / dl) * Math.cos(turn) - (dz / dl) * Math.sin(turn),
              z: (dx / dl) * Math.sin(turn) + (dz / dl) * Math.cos(turn),
            };
          }
          continue;
        }
        const tau = t - b.t0;
        if (tau > 9) {
          b.holder.visible = false;
          if (near > 32) {
            b.flying = false;
            b.holder.visible = true;
            b.holder.position.set(b.home.x, 0, b.home.z);
            b.holder.rotation.set(0, b.ry, 0);
            b.flap(-1.4);
          }
          continue;
        }
        const run = tau * 4.5 + tau * tau * 0.5;
        b.holder.position.set(b.home.x + b.dir.x * run, Math.min(10, tau * 1.6 + tau * tau * 0.9), b.home.z + b.dir.z * run);
        b.holder.rotation.set(-0.25, Math.atan2(b.dir.x, b.dir.z), Math.sin(t * 1.3) * 0.15);
        b.flap(Math.sin(tau * 13) * 0.75 + 0.1);
      }
    });
    placed.push(`egrets x${birds.length}`);

    // sandpipers running up and down the creek edge
    for (const [f, side] of [[0.3, 1], [0.6, -1], [0.83, -1]] as [number, number][]) {
      const s = m0 + (m1 - m0) * f;
      for (let k = 0; k < 4; k++) {
        const p = creekAt(s + k * 0.9, side, 0.75);
        if (!creekOk(p)) continue;
        const q = creekAt(s + k * 0.9 + 0.5, side, 0.75);
        const hd = Math.atan2(q.x - p.x, q.z - p.z);
        const sp = mover([
          [0.2, 0.18, 0.34, 0x9a8466, 0, 0.32, 0], [0.18, 0.06, 0.3, C.white, 0, 0.23, 0],
          [0.12, 0.12, 0.12, 0x9a8466, 0, 0.45, 0.18], [0.03, 0.03, 0.16, C.black, 0, 0.44, 0.31],
          [0.03, 0.22, 0.03, C.black, 0, 0.11, 0],
        ], p.x, 0, p.z, hd);
        sp.scale.setScalar(1.5);
        const ph = rnd() * 6;
        ticks.push((t) => {
          const u = Math.sin(t * 0.9 + ph);
          sp.position.set(p.x + Math.sin(hd) * u * 1.6, Math.abs(Math.sin(t * 22)) * 0.03, p.z + Math.cos(hd) * u * 1.6);
          sp.rotation.y = hd + (Math.cos(t * 0.9 + ph) > 0 ? 0 : Math.PI);
        });
      }
    }

  }

  /* ---------------------------------------------------------- crab shack */
  {
    const s0 = F.sOf(15, 56);
    const p = spotNear(s0, -1, roadHalf + 5.4, 2.6);
    if (p) {
      const st = site(p.x, p.z, faceRoad(p.x, p.z));
      const { put } = st;
      put(6.0, 0.2, 4.4, C.plank, 0, 0.1, 0.2);
      put(4.4, 2.3, 3.0, C.red, 0, 1.35, -0.4);
      for (let y = 0.55; y < 2.4; y += 0.38) put(4.44, 0.05, 3.04, C.rust, 0, y, -0.4);
      for (const x of [-2.2, 2.2]) for (const z of [-1.9, 1.1]) put(0.16, 2.3, 0.16, C.white, x, 1.35, z);
      put(4.9, 0.18, 1.95, C.slate, 0, 2.85, 0.35, 0, 0, 0.42);
      put(4.9, 0.18, 1.95, C.slate, 0, 2.85, -1.15, 0, 0, -0.42);
      put(4.9, 0.16, 0.3, C.ink, 0, 3.2, -0.4);
      put(1.9, 0.85, 0.06, C.ink, 0.7, 1.45, 1.12);
      put(2.1, 0.1, 0.55, C.white, 0.7, 1.02, 1.35);
      for (let k = 0; k < 5; k++) put(0.44, 0.06, 1.0, k % 2 ? C.white : C.red, 0.7 - 0.88 + k * 0.44, 2.05, 1.55, 0, 0, 0.35);
      put(0.8, 1.6, 0.06, C.navy, -1.3, 0.95, 1.12);
      for (const [x, c] of [[-2.0, C.orange], [-0.4, C.white], [1.9, C.orange]] as [number, number][]) put(0.3, 0.42, 0.3, c, x, 1.9, 1.2);
      // the giant crab on the roof
      put(2.8, 0.6, 1.6, C.orange, 0, 3.55, -0.4);
      put(2.0, 0.6, 2.1, C.orange, 0, 3.55, -0.4);
      put(2.1, 0.24, 1.3, C.coral, 0, 3.95, -0.4);
      for (const x of [-0.6, 0, 0.6]) put(0.3, 0.06, 0.3, C.red, x, 4.1, -0.5);
      for (const s of [-1, 1]) {
        put(0.13, 0.55, 0.13, C.orange, s * 0.45, 4.1, 0.45);
        put(0.3, 0.3, 0.3, C.white, s * 0.45, 4.45, 0.45);
        put(0.14, 0.14, 0.06, C.black, s * 0.45, 4.47, 0.6);
        for (const z of [-1.1, -0.6, -0.1]) put(1.0, 0.14, 0.18, C.orange, s * 1.7, 3.3, z - 0.2, 0, s * -0.55);
      }
      const claws = [-1, 1].map((s) => siteMover(st, [
        [0.9, 0.24, 0.24, C.orange, s * 0.45, 0, 0.1], [0.6, 0.5, 0.55, C.orange, s * 1.0, 0.15, 0.45],
        [0.55, 0.16, 0.2, C.red, s * 1.05, 0.42, 0.88], [0.5, 0.14, 0.18, C.red, s * 1.05, 0.05, 0.85],
      ], s * 1.25, 3.65, 0.3));
      ticks.push((t) => claws.forEach((c, i) => {
        const s = i ? 1 : -1;
        c.rotation.z = s * (0.3 + Math.sin(t * 3.2 + i * 1.7) * 0.45);
        c.rotation.x = Math.sin(t * 2.1 + i) * 0.15;
      }));
      for (const x of [-1.5, 1.5]) put(0.16, 4.2, 0.16, C.white, x - 1.2, 2.1, 2.3);
      siteSign(st, 'CRAB SHACK', '#f1ece0', '#c4473a', 3.8, 0.85, -1.2, 4.0, 2.3, 0.85);
      // chimney and its smoke
      put(0.55, 1.4, 0.55, C.darkConcrete, -1.7, 3.4, -1.2);
      const smokeMat = new THREE.MeshBasicMaterial({ color: 0xdedbd2, toneMapped: false });
      const top = st.world(-1.7, -1.2);
      const puffs = Array.from({ length: 5 }, () => {
        const m = new THREE.Mesh(unit, smokeMat);
        live.add(m);
        return m;
      });
      ticks.push((t) => puffs.forEach((m, i) => {
        const f = (t * 0.35 + i / puffs.length) % 1;
        const sc = (0.35 + f * 0.9) * Math.min(1, (1 - f) * 5);
        m.position.set(top.x + f * 1.4, 4.2 + f * 4, top.z + Math.sin(f * 6 + i) * 0.3);
        m.scale.setScalar(sc);
        m.rotation.y = f * 2;
      }));
      // picnic tables, parasols, crab pots, the chalkboard
      for (const [x, z, c] of [[-3.7, 1.4, C.teal], [3.8, 0.9, C.yellow]] as [number, number, number][]) {
        put(1.6, 0.1, 0.8, C.plank, x, 0.75, z);
        for (const dz of [-0.6, 0.6]) put(1.6, 0.08, 0.3, C.plank, x, 0.45, z + dz);
        put(0.08, 2.0, 0.08, C.white, x, 1.0, z);
        put(2.0, 0.1, 0.5, c, x, 2.05, z);
        put(0.5, 0.1, 2.0, C.white, x, 2.06, z);
        put(1.4, 0.12, 1.4, c, x, 2.12, z, Math.PI / 4);
      }
      for (let k = 0; k < 6; k++) put(0.62, 0.5, 0.62, C.net, 2.8 + (k % 2) * 0.66, 0.45 + Math.floor(k / 2) * 0.52, -1.9, 0.1 * k);
      put(0.36, 0.36, 0.36, C.orange, 3.1, 1.95, -1.9);
      put(0.06, 1.0, 0.5, C.darkTimber, 1.9, 0.5, 2.7, 0, 0.25);
      put(0.06, 1.0, 0.5, C.darkTimber, 2.3, 0.5, 2.7, 0, -0.25);
      siteSign(st, 'CRABS!', '#2f4a3a', '#f4ead0', 0.9, 0.6, 2.1, 1.05, 2.75, 0.7);
      solid(p.x, p.z, 2.6);
      // crabs scuttling sideways on the sand in front
      const crabParts: Part[] = [
        [0.5, 0.18, 0.36, C.red, 0, 0.16, 0], [0.36, 0.08, 0.24, C.coral, 0, 0.28, 0],
        [0.2, 0.14, 0.16, C.red, 0.28, 0.18, 0.28], [0.2, 0.14, 0.16, C.red, -0.28, 0.18, 0.28],
        [0.7, 0.05, 0.06, C.red, 0, 0.1, -0.08], [0.7, 0.05, 0.06, C.red, 0, 0.1, 0.08],
        [0.05, 0.1, 0.05, C.black, 0.09, 0.32, 0.16], [0.05, 0.1, 0.05, C.black, -0.09, 0.32, 0.16],
      ];
      for (let k = 0; k < 6; k++) {
        const bx = -2.4 + k * 0.95, bz = 2.4 + (k % 3) * 0.35;
        const c = siteMover(st, crabParts, bx, 0, bz);
        c.scale.setScalar(1.35);
        const ph = k * 1.9;
        ticks.push((t) => {
          const u = Math.sin(t * 1.3 + ph) * 0.9 + Math.sin(t * 3.1 + ph) * 0.25;
          const w = st.world(bx + u, bz);
          c.position.set(w.x, Math.abs(Math.sin(t * 16 + ph)) * 0.04, w.z);
          c.rotation.y = st.ry + Math.sin(t * 7 + ph) * 0.12;
        });
      }
      placed.push('crab shack');
    } else skipped.push('crab shack');
  }

  /* -------------------------------------------- dunes and the run home */
  const [d0, d1] = southSpan(F);
  {
    const marram = [0x9fae62, 0xc4c27a, 0x7f9a4e];
    let tufts = 0;
    for (let s = d0; s < d1; s += 1.5) {
      if (rnd() < 0.3) continue;
      const p = F.at(s, -1, roadHalf + 3.4 + rnd() * 15);
      if (ctx.nearbyRoad(p.x, p.z, roadHalf + 2) || overlaps(p.x, p.z, 0.6)) continue;
      for (let k = 0; k < 9; k++) {
        const h = 0.55 + rnd() * 0.6;
        box(0.07, h, 0.07, marram[k % 3], p.x + (rnd() - 0.5) * 0.7, h / 2, p.z + (rnd() - 0.5) * 0.7,
          0, (rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.7);
      }
      taken.push({ x: p.x, z: p.z, r: 0.6 });
      tufts++;
    }
    placed.push(`marram x${tufts}`);

    // sand fences zigzagging along the dunes
    for (let j = 0; j < 6; j++) {
      const s = d0 + (d1 - d0) * (0.06 + j * 0.165);
      const dist = roadHalf + 3.2 + (j % 2) * 1.6;
      for (let u = 0; u < 7; u += 0.32) {
        const p = F.at(s + u, -1, dist + Math.sin(u * 0.9) * 0.6);
        if (ctx.nearbyRoad(p.x, p.z, roadHalf + 1.3) || overlaps(p.x, p.z, 0.2)) continue;
        const h = Math.floor(u / 0.32) % 4 === 0 ? 1.0 : 0.8;
        box(0.08, h, 0.05, u % 0.64 < 0.32 ? C.timber : C.darkTimber, p.x, h / 2, p.z, Math.atan2(p.tx, p.tz) + Math.PI / 2);
      }
    }

    // windbreaks and towels on the sand
    for (const f of [0.22, 0.58, 0.86]) {
      const p = spotNear(d0 + (d1 - d0) * f, -1, roadHalf + 7, 1.6, true);
      if (!p) continue;
      const st = site(p.x, p.z, faceRoad(p.x, p.z) + 0.4);
      const cols = [C.coral, C.yellow, C.teal, C.white];
      for (let k = 0; k < 4; k++) {
        st.put(1.0, 0.9, 0.05, cols[(k + Math.round(f * 7)) % 4], -1.5 + k * 1.0, 0.55, -0.6 + Math.abs(k - 1.5) * 0.3, (k - 1.5) * 0.2);
        st.put(0.06, 1.2, 0.06, C.timber, -2.0 + k * 1.0, 0.6, -0.6 + Math.abs(k - 1.5) * 0.3);
      }
      st.put(1.8, 0.04, 0.8, cols[Math.round(f * 5) % 4], 0, 0.03, 0.4);
      person(st.put, 0, 0.4, C.sky, SKIN);
      taken.push({ x: p.x, z: p.z, r: 2 });
    }

    // a land yacht racing up and down the dunes on its own loop
    const sa = d0 + 8, sb = d1 - 8, R = 1.6;
    let lane = -1;
    for (const dist of [roadHalf + 14.5, roadHalf + 16.5, roadHalf + 12.5]) {
      let hits = 0;
      for (let s = sa - R; s <= sb + R; s += 1.5) {
        for (const dd of [0, 2 * R]) {
          const p = F.at(s, -1, dist + dd);
          if (colliders.some((c) => Math.hypot(c.x - p.x, c.z - p.z) < c.r + 1.4)) hits++;
          if (Math.abs(p.z) > ctx.half - 4 || Math.abs(p.x) > ctx.half - 4) hits += 10;
        }
      }
      if (hits === 0) { lane = dist; break; }
    }
    if (lane > 0) {
      for (let s = sa - R; s <= sb + R; s += 2.5) {
        for (const dd of [0, 2 * R]) { const p = F.at(s, -1, lane + dd); taken.push({ x: p.x, z: p.z, r: 1.6 }); }
      }
      const yacht = mover([
        [0.12, 0.12, 3.2, C.ink, 0, 0.45, 0], [2.3, 0.1, 0.12, C.ink, 0, 0.45, -0.9],
        [0.16, 0.5, 0.5, C.black, 1.15, 0.25, -0.9], [0.16, 0.5, 0.5, C.black, -1.15, 0.25, -0.9],
        [0.16, 0.5, 0.5, C.black, 0, 0.25, 1.5], [0.7, 0.22, 1.0, C.yellow, 0, 0.6, -0.6],
        [0.42, 0.42, 0.5, C.red, 0, 0.92, -0.5], [0.32, 0.32, 0.32, C.white, 0, 1.3, -0.45],
        [0.1, 4.6, 0.1, C.white, 0, 2.7, 0.35], [0.05, 3.9, 1.8, C.coral, 0.05, 2.8, -0.6],
        [0.06, 0.6, 1.8, C.yellow, 0.07, 2.2, -0.6], [0.06, 0.5, 1.8, C.navy, 0.07, 3.6, -0.6],
      ], 0, 0, 0);
      yacht.scale.setScalar(1.2);
      const Lr = sb - sa, loop = 2 * Lr + 2 * Math.PI * R;
      const at = (u: number) => {
        u = ((u % loop) + loop) % loop;
        let s: number, dd: number;
        if (u < Lr) { s = sa + u; dd = 0; }
        else if (u < Lr + Math.PI * R) { const a2 = (u - Lr) / R; s = sb + R * Math.sin(a2); dd = R * (1 - Math.cos(a2)); }
        else if (u < 2 * Lr + Math.PI * R) { s = sb - (u - Lr - Math.PI * R); dd = 2 * R; }
        else { const a2 = (u - 2 * Lr - Math.PI * R) / R; s = sa - R * Math.sin(a2); dd = R * (1 + Math.cos(a2)); }
        return F.at(s, -1, lane + dd);
      };
      ticks.push((t) => {
        const u = t * 7.5;
        const p = at(u), q = at(u + 0.3);
        yacht.position.set(p.x, Math.abs(Math.sin(t * 9)) * 0.04, p.z);
        yacht.rotation.y = Math.atan2(q.x - p.x, q.z - p.z);
        yacht.rotation.z = 0.12;
      });
      placed.push('land yacht');
    } else skipped.push('land yacht');

    // a kite over the dunes, and the kid flying it
    const kp = spotNear(F.sOf(15, 56) + 14, -1, roadHalf + 10, 0.8, true);
    if (kp) {
      const st = site(kp.x, kp.z, faceRoad(kp.x, kp.z));
      person(st.put, 0, 0, C.yellow, C.navy, C.red);
      taken.push({ x: kp.x, z: kp.z, r: 0.8 });
      const hand = { x: kp.x, y: 1.2, z: kp.z };
      const outx = -F.at(F.sOf(kp.x, kp.z)).nx * -1, outz = -F.at(F.sOf(kp.x, kp.z)).nz * -1;
      const kite = mover([
        [1.4, 1.4, 0.06, C.yellow, 0, 0, 0, 0, Math.PI / 4], [0.7, 0.7, 0.08, C.red, 0, 0, 0, 0, Math.PI / 4],
        [0.06, 1.9, 0.09, C.ink, 0, 0, 0], [1.9, 0.06, 0.09, C.ink, 0, 0, 0],
      ], 0, 0, 0);
      const tail = Array.from({ length: 6 }, (_, i) => mover([[0.3, 0.12, 0.06, i % 2 ? C.red : C.sky, 0, 0, 0]], 0, 0, 0));
      const line = new THREE.Mesh(unit, new THREE.MeshBasicMaterial({ color: 0x2c3438, toneMapped: false }));
      live.add(line);
      const hist: THREE.Vector3[] = [];
      const ax = F.at(F.sOf(kp.x, kp.z)).tx, az = F.at(F.sOf(kp.x, kp.z)).tz;
      ticks.push((t) => {
        const sw = Math.sin(t * 0.8), up = Math.sin(t * 1.6);
        const k = new THREE.Vector3(kp.x + outx * 5 + ax * sw * 4.5, 10.5 + up * 1.6, kp.z + outz * 5 + az * sw * 4.5);
        kite.position.copy(k);
        kite.rotation.set(-0.9, Math.atan2(ax, az), sw * 0.5);
        hist.unshift(k.clone());
        if (hist.length > 40) hist.pop();
        tail.forEach((m, i) => {
          const h = hist[Math.min(hist.length - 1, (i + 1) * 5)];
          m.position.set(h.x, h.y - 0.9 - i * 0.35, h.z);
          m.rotation.set(-0.9, Math.atan2(ax, az), Math.sin(t * 6 + i) * 0.5);
        });
        const mid = new THREE.Vector3((k.x + hand.x) / 2, (k.y + hand.y) / 2, (k.z + hand.z) / 2);
        line.position.copy(mid);
        line.scale.set(0.03, 0.03, k.distanceTo(new THREE.Vector3(hand.x, hand.y, hand.z)));
        line.lookAt(k);
      });
      placed.push('kite');
    } else skipped.push('kite');

    // the salt railway: a little loco shunting salt wagons by the works
    const r0 = F.sOf(-35, 57.5), r1 = F.sOf(-9, 57.5);
    let railOk = true;
    for (let s = r0; s <= r1; s += 2) {
      const p = F.at(s, 1, RAIL_DIST);
      if (ctx.nearbyRoad(p.x, p.z, roadHalf + 3) || colliders.some((c) => Math.hypot(c.x - p.x, c.z - p.z) < c.r + 1.2)) railOk = false;
    }
    if (railOk) {
      for (let s = r0; s <= r1; s += 2) { const p = F.at(s, 1, RAIL_DIST); taken.push({ x: p.x, z: p.z, r: 1.5 }); }
      const wheels = (z: number): Part[] => [[1.16, 0.32, 0.32, C.black, 0, 0.2, z]];
      const loco: Part[] = [
        [1.1, 0.3, 2.0, C.ink, 0, 0.42, 0], [1.05, 1.0, 0.8, C.green, 0, 1.05, -0.5], [1.25, 0.12, 1.0, C.red, 0, 1.6, -0.5],
        [0.85, 0.65, 1.1, C.green, 0, 0.85, 0.45], [0.22, 0.45, 0.22, C.ink, 0, 1.35, 0.8], [0.6, 0.35, 0.05, C.sky, 0, 1.2, -0.08],
        ...wheels(-0.6), ...wheels(0.6),
      ];
      const wagon: Part[] = [
        [1.0, 0.25, 1.5, C.ink, 0, 0.38, 0], [1.0, 0.55, 1.4, C.rust, 0, 0.78, 0], [0.86, 0.35, 1.2, C.salt, 0, 1.15, 0],
        [0.5, 0.2, 0.6, C.salt, 0, 1.38, 0], ...wheels(-0.45), ...wheels(0.45),
      ];
      const cars = [loco, wagon, wagon, wagon].map((parts) => mover(parts, 0, 0, 0));
      const span = r1 - r0 - 8;
      ticks.push((t) => {
        const cyc = (t * 2.4) % (span * 2 + 6);
        const run = cyc < span + 3 ? Math.min(span, Math.max(0, cyc - 1.5)) : span - Math.min(span, Math.max(0, cyc - span - 4.5));
        const head = r0 + 6.4 + run;
        cars.forEach((c, i) => {
          const p = F.at(head - i * 2.1, 1, RAIL_DIST), q = F.at(head - i * 2.1 + 0.5, 1, RAIL_DIST);
          c.position.set(p.x, 0, p.z);
          c.rotation.y = Math.atan2(q.x - p.x, q.z - p.z);
        });
      });
      placed.push('salt railway');
    } else skipped.push('salt railway');
  }

  let last = -1;
  return {
    placed, skipped, rippleBoats,
    update(time: number, racer?: Racer) {
      const dt = last < 0 ? 0 : Math.min(0.1, time - last);
      last = time;
      for (const tick of ticks) tick(time, dt, racer);
    },
  };
}

/* Ground the landmarks need kept clear of the trees planted before them, so
   the race camera sees the crab shack, the lighthouse and the wreck whole. */
export function coastLandmarkReserve(track: P2[], roadHalf: number) {
  const F = new TrackFrame(track);
  const apex = track[F.nearest(61, -58.5)];
  return [
    { ...F.at(F.sOf(15, 56), -1, roadHalf + 5.4), r: 9 },
    { ...F.at(F.sOf(15, 56) + 14, -1, roadHalf + 10), r: 3 },
    { ...F.at(F.sOf(-16, 20), -1, roadHalf + 6.5), r: 7 },
    { x: apex.x, z: apex.z, r: roadHalf + 9 },
  ].map(({ x, z, r }) => ({ x, z, r, coastReserve: true }));
}

/* ------------------------------------------------------------ painting */

export function paintCoastLandmarks(g: CanvasRenderingContext2D, track: P2[], water: Water[],
  roadHalf: number, toPx: (x: number, z: number) => [number, number], ppu: number,
  waterMask?: CanvasRenderingContext2D) {
  const F = new TrackFrame(track);
  const rnd = seeded(5501);
  const px = Math.max(2, Math.round(ppu * 0.25));
  const dot = (x: number, z: number, color: string, w = 1, h = 1) => {
    const [cx, cy] = toPx(x, z);
    g.fillStyle = color;
    g.fillRect(Math.round(cx / px) * px, Math.round(cy / px) * px, px * w, px * h);
  };
  const paintMask = (wet: boolean | undefined, paint: (ctx: CanvasRenderingContext2D, color: string) => void) => {
    if (!waterMask || wet === undefined) return;
    waterMask.save();
    waterMask.globalCompositeOperation = wet ? 'source-over' : 'destination-out';
    paint(waterMask, '#000');
    waterMask.restore();
  };
  const blob = (x: number, z: number, rx: number, rz: number, color: string, rot = 0, wet?: boolean) => {
    const [cx, cy] = toPx(x, z);
    const paint = (ctx: CanvasRenderingContext2D, ink: string) => {
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * ppu, rz * ppu, rot, 0, Math.PI * 2);
      ctx.fill();
    };
    paint(g, color);
    paintMask(wet, paint);
  };
  const stroke = (pts: P2[], w: number, color: string, wet?: boolean) => {
    if (pts.length < 2) return;
    const paint = (ctx: CanvasRenderingContext2D, ink: string) => {
      ctx.strokeStyle = ink;
      ctx.lineWidth = w * ppu;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      pts.forEach((p, i) => { const [cx, cy] = toPx(p.x, p.z); if (i) ctx.lineTo(cx, cy); else ctx.moveTo(cx, cy); });
      ctx.stroke();
    };
    paint(g, color);
    paintMask(wet, paint);
  };

  /* the marsh creek, its mud banks, spurs and the saltmarsh flowers */
  const [m0, m1] = marshSpan(F);
  for (const side of [1, -1]) {
    const runs: P2[][] = [];
    let cur: P2[] = [];
    for (let s = m0 - 6; s < m1 + 6; s += 0.5) {
      const p = F.at(s, side, creekDist(roadHalf, s, side));
      const ok = !F.nearRoad(p.x, p.z, roadHalf + 2.4) && !inSea(water, p.x, p.z, 1);
      if (ok) cur.push(p);
      else if (cur.length) { runs.push(cur); cur = []; }
    }
    if (cur.length) runs.push(cur);
    const spurs: P2[][] = [];
    for (const run of runs) {
      for (let k = 10; k < run.length - 4; k += 22 + Math.floor(rnd() * 10)) {
        const a = run[k], b = run[k + 1];
        const tx = b.x - a.x, tz = b.z - a.z, tl = Math.hypot(tx, tz) || 1;
        let nx = -tz / tl, nz = tx / tl;
        const toRoad = track[F.nearest(a.x, a.z)];
        if ((toRoad.x - a.x) * nx + (toRoad.z - a.z) * nz > 0) { nx = -nx; nz = -nz; }
        const spur: P2[] = [a];
        let x = a.x, z = a.z, ang = Math.atan2(nx, nz);
        for (let j = 0; j < 16; j++) {
          ang += (rnd() - 0.5) * 0.7;
          x += Math.sin(ang) * 0.6; z += Math.cos(ang) * 0.6;
          if (F.nearRoad(x, z, roadHalf + 2.4) || inSea(water, x, z, 1)) break;
          spur.push({ x, z });
        }
        spurs.push(spur);
      }
    }
    // sea lavender and samphire along the banks
    for (const run of runs) {
      for (const p of run) {
        for (let k = 0; k < 3; k++) {
          const r = 1.6 + rnd() * 2.6, a = rnd() * Math.PI * 2;
          const x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
          if (F.nearRoad(x, z, roadHalf + 0.8)) continue;
          const c = rnd();
          dot(x, z, c < 0.4 ? '#8e74a8' : c < 0.7 ? '#a85a3c' : c < 0.85 ? '#b8a2c8' : '#6f8a3e');
        }
      }
    }
    for (const run of [...runs, ...spurs]) {
      const main = runs.includes(run);
      stroke(run, main ? 3.0 : 1.9, '#77705a', false);
      stroke(run, main ? 2.2 : 1.3, '#5f5a46', false);
    }
    for (const run of [...runs, ...spurs]) {
      const main = runs.includes(run);
      stroke(run, main ? 1.25 : 0.65, '#3c7a80', true);
    }
    for (const run of runs) {
      for (let k = 0; k < run.length; k += 3) if (rnd() < 0.5) dot(run[k].x, run[k].z, '#a9d8d2', 2, 1);
    }
  }

  /* the wreck's mud hole */
  {
    const w = F.at(F.sOf(-16, 20), -1, roadHalf + 6.5);
    const rot = Math.atan2(w.tz, w.tx);
    blob(w.x, w.z, 6.5, 4.2, '#77705a', rot, false);
    blob(w.x, w.z, 5.4, 3.3, '#5f5a46', rot, false);
    blob(w.x + w.tx * 2.2, w.z + w.tz * 2.2, 2.4, 1.4, '#3c7a80', rot, true);
    for (let k = 0; k < 60; k++) {
      const a = rnd() * Math.PI * 2, r = 4 + rnd() * 3;
      dot(w.x + Math.cos(a) * r * 1.3, w.z + Math.sin(a) * r * 0.8, rnd() < 0.5 ? '#a85a3c' : '#8e74a8');
    }
  }

  /* dunes along the outside of the south straight */
  const [d0, d1] = southSpan(F);
  const sand = ['#d9c58e', '#d2bc82', '#dfcd98'];
  const ridges: [number, number, number][] = [];
  for (let s = d0 - 4; s < d1 + 4; s += 1.1) {
    const depth = 13 + 6 * Math.sin(s * 0.05) + 3 * Math.sin(s * 0.17);
    for (let d = roadHalf + 2.6; d < roadHalf + 2.6 + depth; d += 2.0) {
      const p = F.at(s, -1, d + (rnd() - 0.5) * 1.2);
      const r = 2.0 + rnd() * 1.6;
      if (F.nearRoad(p.x, p.z, roadHalf + 0.9 + r * 0.6)) continue;
      blob(p.x, p.z, r, r * 0.8, sand[(rnd() * 3) | 0], rnd());
      if (rnd() < 0.08) ridges.push([p.x, p.z, r]);
    }
  }
  for (const [x, z, r] of ridges) {
    blob(x + 0.5, z + 0.4, r * 0.9, r * 0.45, '#bfa46c');
    blob(x - 0.2, z - 0.2, r * 0.85, r * 0.4, '#ece0b4');
  }
  for (let k = 0; k < 500; k++) {
    const s = d0 + rnd() * (d1 - d0), p = F.at(s, -1, roadHalf + 3 + rnd() * 14);
    if (F.nearRoad(p.x, p.z, roadHalf + 1.5)) continue;
    dot(p.x, p.z, rnd() < 0.6 ? 'rgba(160,132,84,0.55)' : 'rgba(250,244,224,0.8)', 3, 1);
  }

  /* the crab shack's patch of beach */
  {
    // painted on its own layer with the road and kerbs cut out, since the
    // chicane's other leg passes inside the patch
    const c = F.at(F.sOf(15, 56), -1, roadHalf + 5.4);
    const R = 7.5, size = Math.ceil(2 * R * ppu);
    const [ox, oy] = toPx(c.x - R, c.z - R);
    const layer = document.createElement('canvas');
    layer.width = layer.height = size;
    const l = layer.getContext('2d')!;
    const at = (x: number, z: number): [number, number] => { const [px, py] = toPx(x, z); return [px - ox, py - oy]; };
    for (const [rx, rz, color] of [[7.5, 6, '#dccb94'], [6, 4.5, '#e3d4a2']] as const) {
      const [cx, cy] = at(c.x, c.z);
      l.fillStyle = color;
      l.beginPath();
      l.ellipse(cx, cy, rx * ppu, rz * ppu, 0, 0, Math.PI * 2);
      l.fill();
    }
    l.globalCompositeOperation = 'destination-out';
    l.lineWidth = 2 * (roadHalf + 1.2) * ppu;
    l.lineJoin = 'round';
    l.beginPath();
    track.forEach((p, i) => { const [px, py] = at(p.x, p.z); if (i) l.lineTo(px, py); else l.moveTo(px, py); });
    l.closePath();
    l.stroke();
    g.drawImage(layer, ox, oy);
  }

  /* the salt railway: rails and sleepers */
  {
    const r0 = F.sOf(-35, 57.5), r1 = F.sOf(-9, 57.5);
    const left: P2[] = [], right: P2[] = [];
    for (let s = r0; s <= r1; s += 0.6) {
      const p = F.at(s, 1, RAIL_DIST);
      const [ax, az] = [p.x + p.nx * 0.5, p.z + p.nz * 0.5], [bx, bz] = [p.x - p.nx * 0.5, p.z - p.nz * 0.5];
      stroke([{ x: p.x + p.nx * 0.85, z: p.z + p.nz * 0.85 }, { x: p.x - p.nx * 0.85, z: p.z - p.nz * 0.85 }], 0.28, '#6b5236');
      left.push({ x: ax, z: az });
      right.push({ x: bx, z: bz });
    }
    stroke(left, 0.14, '#3b3f42');
    stroke(right, 0.14, '#3b3f42');
  }
}
