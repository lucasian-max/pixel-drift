import * as THREE from 'three';
import type { Car } from './car';
import type { World } from './world';

type Pose = Pick<Car, 'x' | 'z' | 'heading' | 'groundY' | 'trackIndex' | 'speed' | 'slip' | 'drifting' | 'onRoad' | 'onKerb' | 'vx' | 'vz'>;
type Surface = Pick<World, 'roadAt' | 'groundAt'> & Partial<Pick<World, 'group' | 'kerbAt' | 'deckSurfaceAt'>>;
const dustColor = (map: string) => map === 'alpine' ? 0xe1edf0 : map === 'mesa' ? 0xd9a878 : 0xbbae8d;

/** Physics samples a smooth hill; decals must sit on its rendered triangles.
 * Flat maps retain groundAt so Sakura's upper/lower bridge choice is preserved. */
export function renderedGroundAt(world: Surface, car: Pose, x: number, z: number): number {
  const deck = world.deckSurfaceAt?.(x, z);
  if (deck !== undefined) return deck;
  const height = world.groundAt?.(x, z, car.heading, car.trackIndex) ?? car.groundY;
  const mesh = world.group?.getObjectByName('terrain-surface') as THREE.Mesh<THREE.PlaneGeometry> | undefined;
  const p = mesh?.geometry.parameters;
  if (!mesh || !p || p.widthSegments <= 1 || p.heightSegments <= 1) return height;
  const u = (x / p.width + 0.5) * p.widthSegments;
  const v = (z / p.height + 0.5) * p.heightSegments;
  const ix = Math.floor(u), iz = Math.floor(v);
  if (ix < 0 || iz < 0 || ix >= p.widthSegments || iz >= p.heightSegments) return height;
  const a = iz * (p.widthSegments + 1) + ix, b = a + p.widthSegments + 1;
  const pos = mesh.geometry.attributes.position;
  const fx = u - ix, fz = v - iz;
  // PlaneGeometry indexes each cell as (a,b,d), (b,c,d), not a bilinear patch.
  return mesh.position.y + (fx + fz <= 1
    ? pos.getZ(a) * (1 - fx - fz) + pos.getZ(b) * fz + pos.getZ(a + 1) * fx
    : pos.getZ(b + 1) * (fx + fz - 1) + pos.getZ(b) * (1 - fx) + pos.getZ(a + 1) * (1 - fz));
}

/** Keep Three's fog, colour management and instancing; add per-particle fading. */
function fadingMaterial(options: THREE.MeshBasicMaterialParameters) {
  const mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, ...options });
  mat.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute float fxAlpha; varying float vFxAlpha;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFxAlpha = fxAlpha;');
    shader.fragmentShader = 'varying float vFxAlpha;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <alphatest_fragment>', 'diffuseColor.a *= vFxAlpha;\n#include <alphatest_fragment>');
  };
  return mat;
}

/** A bounded ribbon buffer: two real rear-tyre tracks, not repeated stamps.
 * Segments follow road elevation and expire; a reset or Tunnel never joins them. */
export class TyreTrails {
  readonly mesh: THREE.Mesh;
  private readonly capacity = 1536;
  private readonly positions = new Float32Array(this.capacity * 18);
  private readonly alpha = new Float32Array(this.capacity * 6);
  private readonly life = new Float32Array(this.capacity);
  private readonly strength = new Float32Array(this.capacity);
  private cursor = 0;
  private last: { x: number; z: number; heading: number; points: THREE.Vector3[] } | null = null;
  private world: Surface;

  constructor(world: Surface) {
    this.world = world;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('fxAlpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    this.mesh = new THREE.Mesh(geo, fadingMaterial({ color: 0x171b22, side: THREE.DoubleSide, opacity: 0.68,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    this.mesh.name = 'race-tyre-trails';
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
  }

  update(dt: number, car: Pose | null) {
    for (let i = 0; i < this.capacity; i++) {
      this.life[i] = Math.max(0, this.life[i] - dt);
      this.alpha.fill(this.strength[i] * Math.min(1, this.life[i] / 3), i * 6, i * 6 + 6);
    }
    this.mesh.geometry.attributes.fxAlpha.needsUpdate = true;
    if (!car || !car.drifting || Math.abs(car.speed) < 5) { this.last = null; return; }
    const rx = Math.cos(car.heading), rz = -Math.sin(car.heading);
    const bx = car.x + Math.sin(car.heading) * 1.5, bz = car.z + Math.cos(car.heading) * 1.5;
    const points = [-1, 1].map(side => {
      const x = bx + side * rx * 0.9, z = bz + side * rz * 0.9;
      const y = renderedGroundAt(this.world, car, x, z);
      return new THREE.Vector3(x, y + 0.022, z);
    });
    const last = this.last;
    const distance = last ? Math.hypot(car.x - last.x, car.z - last.z) : 0;
    if (last && distance < 0.12) return;
    if (last && distance < 4 && Math.abs(Math.atan2(Math.sin(car.heading - last.heading), Math.cos(car.heading - last.heading))) < 0.8) {
      for (let side = 0; side < 2; side++) {
        const a = last.points[side], b = points[side];
        if (!this.world.roadAt(a.x, a.z) || !this.world.roadAt(b.x, b.z) || Math.abs(a.y - b.y) > 0.6) continue;
        const oldRx = Math.cos(last.heading) * 0.11, oldRz = -Math.sin(last.heading) * 0.11;
        const dx = rx * 0.11, dz = rz * 0.11;
        const a0 = renderedGroundAt(this.world, car, a.x - oldRx, a.z - oldRz) + 0.022;
        const a1 = renderedGroundAt(this.world, car, a.x + oldRx, a.z + oldRz) + 0.022;
        const b0 = renderedGroundAt(this.world, car, b.x - dx, b.z - dz) + 0.022;
        const b1 = renderedGroundAt(this.world, car, b.x + dx, b.z + dz) + 0.022;
        const i = this.cursor++ % this.capacity;
        this.positions.set([
          a.x - oldRx, a0, a.z - oldRz, b.x - dx, b0, b.z - dz, a.x + oldRx, a1, a.z + oldRz,
          a.x + oldRx, a1, a.z + oldRz, b.x - dx, b0, b.z - dz, b.x + dx, b1, b.z + dz,
        ], i * 18);
        this.life[i] = 14;
        this.strength[i] = Math.min(0.85, 0.25 + car.slip / 12);
        this.alpha.fill(this.strength[i], i * 6, i * 6 + 6);
      }
      this.mesh.geometry.attributes.position.needsUpdate = true;
    }
    this.last = { x: car.x, z: car.z, heading: car.heading, points };
  }

  setSurface(world: Surface) {
    this.world = world;
  }

  clear() {
    this.last = null;
    this.life.fill(0);
    this.alpha.fill(0);
    this.mesh.geometry.attributes.fxAlpha.needsUpdate = true;
  }
}

type Particle = { life: number; max: number; x: number; y: number; z: number; vx: number; vy: number; vz: number;
  size: number; turn: number; opacity: number; spark: boolean; floor: number };

/** Two draw calls regardless of drift length: instanced pixel smoke + tyre ribbons. */
export class RaceFx {
  readonly trails: TyreTrails;
  private readonly particles: Particle[] = [];
  private readonly smoke: THREE.InstancedMesh;
  private readonly alpha = new Float32Array(128);
  private readonly dummy = new THREE.Object3D();
  private readonly turn = new THREE.Quaternion();
  private readonly axis = new THREE.Vector3(0, 0, 1);
  private cursor = 0;
  private timer = 0;
  private driftHeat = 0;
  private lastX = NaN;
  private lastZ = NaN;
  private readonly dust: THREE.Color;
  private world: Surface;

  constructor(scene: THREE.Scene, world: Surface, map: string) {
    this.world = world;
    this.trails = new TyreTrails(world);
    scene.add(this.trails.mesh);
    this.dust = new THREE.Color(dustColor(map));
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 32;
    const ctx = canvas.getContext('2d')!;
    // Stepped, irregular lobes keep the smoke in the game's pixel-art language.
    ctx.fillStyle = '#fff';
    ctx.fillRect(8, 0, 12, 4); ctx.fillRect(4, 4, 20, 4);
    ctx.fillRect(0, 8, 28, 12); ctx.fillRect(4, 20, 24, 8); ctx.fillRect(12, 28, 12, 4);
    // Cool undersides and a bright stepped crown give each cloud volume.
    ctx.fillStyle = '#b8c7ce';
    ctx.fillRect(4, 20, 8, 4); ctx.fillRect(8, 24, 16, 4); ctx.fillRect(12, 28, 12, 4);
    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.setAttribute('fxAlpha', new THREE.InstancedBufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    this.smoke = new THREE.InstancedMesh(geo, fadingMaterial({ map: texture, toneMapped: false }), this.alpha.length);
    this.smoke.name = 'race-smoke';
    this.smoke.frustumCulled = false;
    this.smoke.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < this.alpha.length; i++) {
      this.particles.push({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, size: 0, turn: 0, opacity: 0, spark: false, floor: 0 });
      this.dummy.scale.setScalar(0); this.dummy.updateMatrix();
      this.smoke.setMatrixAt(i, this.dummy.matrix);
      this.smoke.setColorAt(i, this.dust);
    }
    scene.add(this.smoke);
  }

  setCircuit(world: Surface, map: string) {
    this.world = world;
    this.trails.setSurface(world);
    this.dust.setHex(dustColor(map));
  }

  update(dt: number, car: Pose, camera: THREE.Camera, emit: boolean) {
    this.trails.update(dt, emit ? car : null);
    const jumped = Math.hypot(car.x - this.lastX, car.z - this.lastZ) > 4;
    this.lastX = car.x; this.lastZ = car.z;
    // A held slide builds a bold twin plume, not an instant opaque burst.
    this.driftHeat = emit && !jumped && car.drifting
      ? Math.min(1, this.driftHeat + dt / 0.8) : 0;
    const velocity = Math.hypot(car.vx, car.vz);
    this.timer -= dt;
    if (emit && !jumped && this.timer <= 0 && Math.abs(car.speed) > 5 && (car.drifting || !car.onRoad)) {
      const intensity = Math.min(1, car.slip / 9);
      this.timer = car.drifting ? 0.032 - this.driftHeat * 0.014 : 0.065;
      const rx = Math.cos(car.heading), rz = -Math.sin(car.heading);
      const bx = car.x + Math.sin(car.heading) * 1.5, bz = car.z + Math.cos(car.heading) * 1.5;
      for (const side of [-1, 1]) {
        const x = bx + side * rx * 0.9, z = bz + side * rz * 0.9;
        const floor = renderedGroundAt(this.world, car, x, z);
        this.emit(x, floor, z, car, intensity, false);
        // A short fan of chunky shards must survive the native pixel grid.
        // Check the actual rear contact as well as the car's kerb flag.
        if (car.onKerb && this.world.kerbAt?.(x, z) && car.drifting && Math.abs(car.speed) > 12 && Math.random() < 0.35) {
          this.emit(x, floor, z, car, intensity, true);
          this.emit(x, floor, z, car, intensity, true);
        }
      }
    }
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.life = Math.max(0, p.life - dt);
      if (p.life > 0) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.spark) { p.vy -= dt * 10; if (p.y < p.floor) p.life = 0; }
        const age = 1 - p.life / p.max;
        this.dummy.position.set(p.x, p.y, p.z);
        this.turn.setFromAxisAngle(this.axis, p.turn + (p.spark ? 0 : age * 0.5));
        this.dummy.quaternion.copy(camera.quaternion).multiply(this.turn);
        const size = p.size * (1 + age * 2.2);
        this.dummy.scale.set(p.spark ? 0.18 : size, p.spark ? 0.6 : size * 0.85, 1);
        this.alpha[i] = p.spark ? (1 - age) ** 0.65
          : p.opacity * Math.min(1, age * 9) * (1 - age) ** 1.3;
        if (!p.spark && velocity > 3) {
          // Even on a tight switchback, old smoke must not hide the next road.
          const behind = ((car.x - p.x) * car.vx + (car.z - p.z) * car.vz) / velocity;
          this.alpha[i] *= THREE.MathUtils.clamp((behind + 1) / 2, 0, 1);
        }
      } else { this.dummy.scale.setScalar(0); this.alpha[i] = 0; }
      this.dummy.updateMatrix(); this.smoke.setMatrixAt(i, this.dummy.matrix);
    }
    this.smoke.instanceMatrix.needsUpdate = true;
    this.smoke.geometry.attributes.fxAlpha.needsUpdate = true;
    if (this.smoke.instanceColor) this.smoke.instanceColor.needsUpdate = true;
  }

  private emit(x: number, floor: number, z: number, car: Pose, intensity: number, spark: boolean) {
    const i = this.cursor++ % this.particles.length, p = this.particles[i];
    const dirt = !this.world.roadAt(x, z);
    p.life = p.max = spark ? 0.2 + Math.random() * 0.14 : 0.8 + this.driftHeat * 0.6 + Math.random() * 0.15;
    p.x = x; p.y = floor + 0.12; p.z = z; p.floor = floor + 0.03;
    p.vx = -car.vx * 0.12 + (Math.random() - 0.5) * (spark ? 5 : 1.5);
    p.vz = -car.vz * 0.12 + (Math.random() - 0.5) * (spark ? 5 : 1.5);
    p.vy = spark ? 1.3 + Math.random() : 0.18 + Math.random() * 0.18;
    p.size = 0.58 + Math.random() * 0.2 + this.driftHeat * 0.5 + intensity * 0.15;
    p.turn = Math.random() * Math.PI * 2;
    p.opacity = spark ? 1 : dirt ? 0.52 : 0.64 + this.driftHeat * 0.18;
    p.spark = spark;
    this.smoke.setColorAt(i, spark ? new THREE.Color(0xffc56d) : dirt ? this.dust : new THREE.Color(0xf1f4ef));
  }

  clear() {
    this.trails.clear();
    for (const p of this.particles) p.life = 0;
    this.alpha.fill(0);
    this.smoke.geometry.attributes.fxAlpha.needsUpdate = true;
    this.timer = 0;
    this.driftHeat = 0;
    this.lastX = this.lastZ = NaN;
  }
}
