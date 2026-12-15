// src/wormFx.ts — the DUNE RUNNER's earth-toned power visuals.
// One palette, one aim ring, one placement marker, one dust burst. Everything wears the
// nearest-filter pixel look and stays additive-on-road / normal-on-grass so the sand reads
// on both the asphalt and the verge at 360p.
//
//   DUST_HOT      #F6C86B  pale straw — the lifted dust at its brightest, arrival core
//   DUST_AMBER    #E8A33D  car's AMBER trim — inner portal torus, aim ribbon
//   DUST_TERRA    #D4642A  car's ORANGE flares — outer portal torus, aim bed
//   DUST_SAND     #C9A46A  sand body, one step darker — default dust puff
//   DUST_DIRT     #8C6B44  shaded earth — marker rim, burst anchor
import * as THREE from 'three';
import { SignatureFx } from './signatureFx';

export const DUST = {
  hot: 0xf6c86b,
  amber: 0xe8a33d,
  terra: 0xd4642a,
  sand: 0xc9a46a,
  dirt: 0x8c6b44,
} as const;

/** Ground-hugging soft disc (radial alpha), NEAREST-sampled like everything else in the game. */
function dustTexture(size = 32): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const g = cv.getContext('2d')!;
  const grd = g.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  grd.addColorStop(0, 'rgba(255,255,255,0.30)');
  grd.addColorStop(0.70, 'rgba(255,255,255,0.12)');
  grd.addColorStop(0.94, 'rgba(255,255,255,0.55)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface WormAimRing {
  group: THREE.Group;
  /** radius of the placement disc, metres (14 by design) */
  readonly radius: number;
  /** move the disc under the car; heading only steers the forward chevrons */
  place(x: number, z: number, heading: number, y?: number): void;
  /** where the pointer sits inside the disc, as a world position (clamped to the radius) */
  marker(x: number, z: number, y?: number, groundAt?: (x: number, z: number) => number): void;
  show(on: boolean): void;
  dispose(): void;
}

/**
 * Flat aim disc (the tunnel's blink radius) + chunky placement marker, for main's aim mode.
 * `mesh.material.opacity` never animates on its own: main owns the in/out fade, so the
 * ring is perfectly steady (no flicker) while the mouse moves.
 */
export function createWormAimRing(radius = 22): WormAimRing {
  const group = new THREE.Group();
  group.name = 'wormAim';
  group.visible = false;

  const tex = dustTexture();
  // the bed takes the existing additive ring look (reads on asphalt); the rim is drawn
  // normal-blended one step paler so the rim survives on light grass too
  const bed = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 48),
    new THREE.MeshBasicMaterial({
      map: tex, color: DUST.terra, transparent: true, opacity: 0.22, depthWrite: false,
      blending: THREE.AdditiveBlending, toneMapped: false,
    }),
  );
  bed.rotation.x = -Math.PI / 2;
  bed.position.y = 0.04;
  bed.renderOrder = 2;
  const rim = new THREE.Mesh(
    new THREE.RingGeometry(radius - 0.35, radius, 64),
    new THREE.MeshBasicMaterial({
      color: DUST.sand, transparent: true, opacity: 0.55, depthWrite: false,
      toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    }),
  );
  rim.rotation.x = -Math.PI / 2;
  rim.position.y = 0.045;
  rim.renderOrder = 3;
  group.add(bed, rim);

  // forward emphasis: a broken arc of four chunky chevrons inside the rim
  const chevrons = new THREE.Group();
  const chevMat = new THREE.MeshBasicMaterial({
    color: DUST.amber, transparent: true, opacity: 0.7, depthWrite: false,
    blending: THREE.AdditiveBlending, toneMapped: false,
  });
  for (let i = 0; i < 4; i++) {
    const arc = new THREE.ShapeGeometry(new THREE.Shape([
      new THREE.Vector2(radius * 0.52, 0),              // tip: points at the rim's forward sector
      new THREE.Vector2(radius * 0.88, 0.30),
      new THREE.Vector2(radius * 0.72, 0),
      new THREE.Vector2(radius * 0.88, -0.30),
    ]));
    arc.rotateX(-Math.PI / 2);
    arc.rotateY(-Math.PI / 2 - (i - 1.5) * 0.5 + Math.PI / 2);
    const m = new THREE.Mesh(arc, chevMat);
    m.position.y = 0.05;
    m.renderOrder = 4;
    chevrons.add(m);
  }
  group.add(chevrons);

  // marker: a small target ring + four corner ticks, pivoted at the landing spot
  const marker = new THREE.Group();
  marker.name = 'wormMarker';
  const mkMat = new THREE.MeshBasicMaterial({
    color: DUST.hot, transparent: true, opacity: 0.95, depthWrite: false,
    blending: THREE.AdditiveBlending, toneMapped: false,
  });
  const mk = new THREE.Mesh(new THREE.RingGeometry(1.55, 1.95, 16), mkMat);
  mk.rotation.x = -Math.PI / 2;
  mk.position.y = 0.07;
  mk.renderOrder = 5;
  marker.add(mk);
  // dark under-ring: a cream pixel-outlined halo so the marker survives pale sand, not
  // only asphalt (the HUD's trick for cream-on-anything)
  const haloMat = new THREE.MeshBasicMaterial({ color: 0x2a1c10, transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false });
  const halo = new THREE.Mesh(new THREE.RingGeometry(1.95, 2.35, 16), haloMat);
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.065;
  halo.renderOrder = 4;
  marker.add(halo);
  // the landing frame: a bright chevron showing the heading the car keeps on
  // landing, plus dark wing pairs beyond it for a 1-frame read
  const arrow = new THREE.ShapeGeometry(new THREE.Shape([
    new THREE.Vector2(0.36, 0),
    new THREE.Vector2(-0.20, 0.26),
    new THREE.Vector2(-0.04, 0),
    new THREE.Vector2(-0.20, -0.26),
  ]));
  arrow.rotateX(-Math.PI / 2);
  const tip = new THREE.Mesh(arrow, mkMat);
  tip.position.set(0, 0.071, 0.30);
  tip.renderOrder = 5;
  marker.add(tip);
  const wing = new THREE.ShapeGeometry(new THREE.Shape([
    new THREE.Vector2(0.30, 0),
    new THREE.Vector2(-0.14, 0.20),
    new THREE.Vector2(0.02, 0),
    new THREE.Vector2(-0.14, -0.20),
  ]));
  wing.rotateX(-Math.PI / 2);
  for (const s of [1, -1]) {
    const w = new THREE.Mesh(wing, haloMat);
    w.position.set(s * 1.45, 0.069, 0.30);
    w.renderOrder = 4;
    marker.add(w);
  }
  group.add(marker);

  // Chunky excavation teeth and a dotted underground route make the target
  // legible without the aiming instructions. Nothing animates while time stops.
  const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.45, 0.46), mkMat, 12);
  const tooth = new THREE.Object3D();
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    tooth.position.set(Math.cos(a) * 2.05, 0.22, Math.sin(a) * 2.05);
    tooth.rotation.y = -a;
    tooth.updateMatrix();
    teeth.setMatrixAt(i, tooth.matrix);
  }
  marker.add(teeth);
  const routeMat = new THREE.MeshBasicMaterial({ color: DUST.hot, toneMapped: false });
  const routeOutlineMat = new THREE.MeshBasicMaterial({ color: 0x38291f, toneMapped: false });
  const route = new THREE.InstancedMesh(new THREE.BoxGeometry(0.32, 0.09, 0.78), routeMat, 16);
  const routeOutline = new THREE.InstancedMesh(new THREE.BoxGeometry(0.52, 0.05, 0.98), routeOutlineMat, 16);
  route.frustumCulled = false;
  routeOutline.frustumCulled = false;
  group.add(route, routeOutline);
  const dash = new THREE.Object3D();

  return {
    group,
    radius,
    place(x, z, heading, y = 0) {
      bed.position.set(x, y + 0.04, z);
      rim.position.set(x, y + 0.045, z);
      chevrons.position.set(x, y, z);
      // chevrons sit on the forward (-z) side; forward for the car is -x sin(h), -z cos(h)
      chevrons.rotation.y = heading;
      marker.position.set(x, y, z);
    },
    marker(x, z, y = 0, groundAt) {
      const dx = x - bed.position.x, dz = z - bed.position.z;
      const d = Math.hypot(dx, dz);
      const k = d > radius ? radius / d : 1;
      const mx = bed.position.x + dx * k, mz = bed.position.z + dz * k;
      marker.position.set(mx, (k < 1 ? groundAt?.(mx, mz) ?? y : y) + 0.07, mz);
      const length = d * k;
      for (let i = 0; i < 16; i++) {
        const f = (i + 1) / 17;
        const px = bed.position.x + dx * k * f, pz = bed.position.z + dz * k * f;
        const ground = groundAt?.(px, pz) ?? 0;
        dash.position.set(px, ground + 0.13, pz);
        dash.rotation.y = Math.atan2(dx, dz);
        dash.scale.setScalar(length * f > 2.8 && length * (1 - f) > 2.8 ? 1 : 0);
        dash.updateMatrix();
        route.setMatrixAt(i, dash.matrix);
        dash.position.y = ground + 0.075;
        dash.updateMatrix();
        routeOutline.setMatrixAt(i, dash.matrix);
      }
      route.instanceMatrix.needsUpdate = true;
      routeOutline.instanceMatrix.needsUpdate = true;
    },
    show(on) { group.visible = on; },
    dispose() {
      group.removeFromParent();
      tex.dispose();
      const resources = new Set<THREE.BufferGeometry | THREE.Material | THREE.InstancedMesh>();
      group.traverse(node => {
        if (!(node instanceof THREE.Mesh)) return;
        resources.add(node.geometry);
        for (const mat of Array.isArray(node.material) ? node.material : [node.material]) resources.add(mat);
        if (node instanceof THREE.InstancedMesh) resources.add(node);
      });
      for (const resource of resources) resource.dispose();
    },
  };
}

/** The radial ground glow the car and ghost power rigs share: 64×64, nearest. */
export function glowTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const g = cv.getContext('2d')!;
  const grd = g.createRadialGradient(32, 32, 3, 32, 32, 31);
  grd.addColorStop(0, 'rgba(255,255,255,0.95)');
  grd.addColorStop(0.45, 'rgba(255,255,255,0.35)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Long, branching lightning swept behind the launch, rather than a radial
 * spider around the roof. The 30-segment pool is shared by player and ghost. */
export function writeBolts(segs: THREE.Mesh[], t: number) {
  const up = new THREE.Vector3(1, 0, 0);
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  let n = 0;
  for (let bolt = 0; bolt < 6; bolt++) {
    const side = bolt % 2 ? 1 : -1;
    const branch = Math.floor(bolt / 2);
    let px = side * (branch === 0 ? 0.85 : 1.05);
    let pz = -1.8 + branch * 1.1;
    let py = 0.35 + branch * 0.25;
    for (let s = 0; s < 5; s++) {
      const f = (s + 1) / 5;
      const jitter = Math.sin(s * 7.3 + bolt * 4.1 + Math.floor(t * 18) * 2.7);
      const nx = side * (0.9 + f * (branch === 2 ? 2.0 : 0.25)) + jitter * 0.5;
      const nz = -1.8 + branch * 1.1 + f * (branch === 0 ? 9.5 : 4.0);
      const ny = branch === 2 ? 0.8 + f * 1.2 + jitter * 0.18 : 0.24 + Math.abs(jitter) * 0.48;
      a.set(px, py, pz);
      b.set(nx, ny, nz);
      const dir = b.clone().sub(a);
      const len = dir.length() || 0.001;
      const seg = segs[n++];
      seg.position.copy(a).addScaledVector(dir, 0.5);
      seg.scale.set(len, branch === 0 ? 1.6 : 1, branch === 0 ? 1.6 : 1);
      seg.quaternion.setFromUnitVectors(up, dir.normalize());
      seg.visible = true;
      px = nx; py = ny; pz = nz;
    }
  }
}

/** The power rig the player's car and the ghost wear identically: ground ring,
 *  blink arrival burst, point light, pixel lightning, orbiting pearls. */
export interface PowerFxRig {
  signature: SignatureFx;
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  arrival: THREE.Mesh;
  arrivalMat: THREE.MeshBasicMaterial;
  light: THREE.PointLight;
  boltMat: THREE.MeshBasicMaterial;
  bolts: THREE.Group;
  boltSegs: THREE.Mesh[];
  orbMat: THREE.MeshBasicMaterial;
  orbs: THREE.Group;
  orbMeshes: THREE.Mesh[];
}

/** Build the rig onto `parent` in the power's colour. Both callers then drive it
 *  from their own update loop; only the tuning constants differ between them. */
export function buildPowerFx(parent: THREE.Object3D, color: number): PowerFxRig {
  const tex = glowTexture();

  const ringMat = new THREE.MeshBasicMaterial({
    map: tex, color, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  ring.renderOrder = 2;
  parent.add(ring);

  // the blink arrival burst: a bright disc that only the flash lights up
  const arrivalMat = new THREE.MeshBasicMaterial({
    map: tex, color, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const arrival = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), arrivalMat);
  arrival.rotation.x = -Math.PI / 2;
  arrival.position.y = 0.06;
  arrival.renderOrder = 4;
  arrival.visible = false;
  parent.add(arrival);

  const light = new THREE.PointLight(color, 0, 15, 2);
  light.position.set(0, 0.9, 0);
  parent.add(light);

  const boltMat = new THREE.MeshBasicMaterial({
    color: 0xffbe22, transparent: true, opacity: 0.95,
    depthWrite: false, toneMapped: false,
  });
  const boltCoreMat = new THREE.MeshBasicMaterial({
    color: 0xfff8db, transparent: true, opacity: 0.95,
    depthWrite: false, toneMapped: false,
  });
  const boltGeo = new THREE.BoxGeometry(1, 0.14, 0.14);
  const bolts = new THREE.Group();
  const boltSegs: THREE.Mesh[] = [];
  for (let i = 0; i < 6 * 5; i++) {
    const seg = new THREE.Mesh(boltGeo, boltMat);
    const core = new THREE.Mesh(boltGeo, boltCoreMat);
    core.scale.set(1.01, 0.34, 0.34);
    core.position.y = 0.06;
    core.renderOrder = 3;
    seg.add(core);
    seg.visible = false;
    seg.frustumCulled = false;
    boltSegs.push(seg);
    bolts.add(seg);
  }
  bolts.visible = false;
  parent.add(bolts);

  const orbMat = new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0.9,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const orbs = new THREE.Group();
  const orbMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.21, 0), orbMat);
    orb.visible = false;
    orbMeshes.push(orb);
    orbs.add(orb);
  }
  orbs.visible = false;
  parent.add(orbs);

  const signature = new SignatureFx(parent);
  return { signature, ring, ringMat, arrival, arrivalMat, light, boltMat, bolts, boltSegs, orbMat, orbs, orbMeshes };
}
