/** HUD-independent arcade silhouettes. All pools are bounded and remain children
 * of the car, so replay disposal / visibility also owns every last wake particle. */
import * as THREE from 'three';
import type { CarPower } from './powers';

const TAU = Math.PI * 2;
const material = (color: number, opacity = 1) => new THREE.MeshBasicMaterial({
  color, transparent: true, opacity, depthWrite: false, toneMapped: false,
});

export class SignatureFx {
  readonly group = new THREE.Group();
  private pearl = new THREE.Group();
  private thunder = new THREE.Group();
  private tunnel = new THREE.Group();
  private pearlMat = material(0x87fff0, 0.76);
  private thunderMat = material(0xffdb35, 0.85);
  private sandMat = material(0xf6c86b, 0.65);
  private wake: THREE.InstancedMesh;
  private particles = Array.from({ length: 80 }, () => ({
    position: new THREE.Vector3(), velocity: new THREE.Vector3(),
    life: 0, duration: 1, size: 1, heading: 0, kind: 0,
  }));
  private cursor = 0;
  private timer = 0;
  private wasOn = false;
  private previous = new THREE.Vector3();
  private inverse = new THREE.Matrix4();
  private matrix = new THREE.Matrix4();
  private dummy = new THREE.Object3D();
  private color = new THREE.Color();
  private clock = 0;
  private shock: THREE.Mesh;
  private shockMat = material(0xffef9b, 0);
  private shockLife = 0;

  private parent: THREE.Object3D;

  constructor(parent: THREE.Object3D) {
    this.parent = parent;
    this.group.name = 'signaturePowerFx';
    // Broken, banked orbital ribbons: a very different silhouette to lightning.
    const ribbon = new THREE.RingGeometry(2.1, 2.23, 32, 1, 0, Math.PI * 1.35);
    ribbon.rotateX(-Math.PI / 2);
    this.pearlMat.side = THREE.DoubleSide;
    for (let i = 0; i < 3; i++) {
      const mesh = new THREE.Mesh(ribbon, this.pearlMat);
      mesh.position.y = 0.45 + i * 0.38;
      mesh.rotation.z = (i - 1) * 0.22;
      mesh.scale.setScalar(1 + i * 0.10);
      this.pearl.add(mesh);
    }
    // Fat, angular speed chevrons, behind the rally car rather than over its roof.
    const bar = new THREE.BoxGeometry(1, 0.08, 0.12);
    for (let i = 0; i < 6; i++) {
      const mesh = new THREE.Mesh(bar, this.thunderMat);
      const side = i % 2 ? 1 : -1;
      mesh.position.set(side * 0.55, 0.13, 2.5 + Math.floor(i / 2) * 1.0);
      mesh.rotation.y = side * -0.55;
      mesh.scale.x = 1.4;
      this.thunder.add(mesh);
    }
    const hoop = new THREE.TorusGeometry(1.65, 0.065, 4, 16, Math.PI * 1.6);
    for (let i = 0; i < 2; i++) {
      const mesh = new THREE.Mesh(hoop, this.sandMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(0, 0.16 + i * 0.18, 0.1);
      mesh.scale.setScalar(1 + i * 0.35);
      this.tunnel.add(mesh);
    }
    this.wake = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material(0xffffff), 80);
    this.wake.name = 'powerWake';
    this.wake.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.wake.frustumCulled = false;
    this.shock = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.08, 24), this.shockMat);
    this.shock.rotation.x = -Math.PI / 2;
    this.shock.position.y = 0.10;
    this.group.add(this.pearl, this.thunder, this.tunnel, this.wake, this.shock);
    parent.add(this.group);
    this.clear();
  }

  clear() {
    for (const p of this.particles) p.life = 0;
    this.pearl.visible = this.thunder.visible = this.tunnel.visible = this.wake.visible = false;
    this.timer = 0;
    this.wasOn = false;
    this.shockLife = 0;
    this.shock.visible = false;
  }

  update(dt: number, power: CarPower, on: boolean) {
    this.clock += dt;
    const t = this.clock;
    this.pearl.visible = on && !!power.orbs;
    this.thunder.visible = on && !!power.zap;
    this.tunnel.visible = on && !!power.blink;
    this.pearl.children.forEach((r, i) => { r.rotation.y = t * (i % 2 ? -1.8 : 1.8) + i * 2.1; });
    this.thunder.children.forEach((r, i) => {
      r.position.z = 2.5 + ((Math.floor(i / 2) + t * 5) % 3) * 1.0;
    });
    this.tunnel.rotation.y = -t * 3;
    if (!on && this.shockLife <= 0 && !this.particles.some(p => p.life > 0)) {
      this.wasOn = false;
      this.previous.setFromMatrixPosition(this.parent.matrixWorld);
      return;
    }

    // Store wake samples in world coordinates, then transform them back to car
    // space for rendering. They stay on the road through turns, not glued to it.
    this.parent.updateWorldMatrix(true, false);
    const position = this.dummy.position.setFromMatrixPosition(this.parent.matrixWorld);
    if (position.distanceToSquared(this.previous) > 64) this.clear(); // blink/reset: never draw a connecting streak
    if (on && !this.wasOn && power.zap) this.shockLife = 0.5;
    this.shockLife = Math.max(0, this.shockLife - dt);
    this.shock.visible = this.shockLife > 0;
    this.shock.scale.setScalar(1 + (1 - this.shockLife / 0.5) * 1.6);
    this.shockMat.opacity = this.shockLife / 0.5 * 0.8;
    const moving = dt > 0 && position.distanceToSquared(this.previous) > dt * dt;
    this.previous.copy(position);
    this.inverse.copy(this.parent.matrixWorld).invert();
    this.timer -= dt;
    if (on && moving && (this.timer <= 0 || !this.wasOn)) {
      this.timer = 0.035;
      for (const side of [-1, 1]) {
        const p = this.particles[this.cursor++ % this.particles.length];
        p.kind = power.orbs ? 0 : power.zap ? 1 : 2;
        p.duration = p.kind === 0 ? 0.62 : p.kind === 1 ? 0.32 : 0.48;
        p.life = p.duration;
        p.size = p.kind === 2 ? 0.23 : 0.11;
        p.position.set(side * (p.kind === 0 ? 0.94 : 0.75), 0.22, 1.8).applyMatrix4(this.parent.matrixWorld);
        p.velocity.set(side * (p.kind === 2 ? 1.5 : 0.35), p.kind === 2 ? 1.5 : 0.4, 0)
          .transformDirection(this.parent.matrixWorld).multiplyScalar(p.kind === 2 ? 2 : 0.5);
        p.heading = Math.atan2(this.parent.matrixWorld.elements[8], this.parent.matrixWorld.elements[10]);
        this.color.setHex(p.kind === 0 ? (this.cursor % 3 ? 0x6fffe3 : 0xffffff)
          : p.kind === 1 ? 0xffdb35 : (this.cursor % 2 ? 0xf6c86b : 0xb5793f));
        this.wake.setColorAt((this.cursor - 1) % this.particles.length, this.color);
      }
      if (this.wake.instanceColor) this.wake.instanceColor.needsUpdate = true;
    }
    this.wasOn = on;
    let alive = false;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.life = Math.max(0, p.life - dt);
      const k = p.life / p.duration;
      this.dummy.position.copy(p.position.addScaledVector(p.velocity, dt));
      this.dummy.rotation.set(p.kind === 2 ? t * 2 + i : 0, p.heading, p.kind === 2 ? t + i : 0);
      this.dummy.scale.set(p.size * k, p.size * k, (p.kind === 2 ? p.size : 0.8) * k);
      this.dummy.updateMatrix();
      this.matrix.multiplyMatrices(this.inverse, this.dummy.matrix);
      this.wake.setMatrixAt(i, this.matrix);
      alive ||= p.life > 0;
    }
    this.wake.visible = alive;
    this.wake.instanceMatrix.needsUpdate = true;
  }
}

export interface TunnelPortal {
  group: THREE.Group;
  rim: THREE.MeshBasicMaterial;
  core: THREE.MeshBasicMaterial;
  shards: THREE.InstancedMesh;
  dust: THREE.MeshBasicMaterial;
}

/** Both mouths remain at their actual ground positions while the car surges away. */
export function buildTunnelPortal(): TunnelPortal {
  const group = new THREE.Group();
  group.name = 'tunnelMouth';
  const rim = material(0xf6c86b);
  const core = material(0x38291f, 0.85);
  const dust = material(0xc9a46a);
  const pit = new THREE.Mesh(new THREE.CircleGeometry(1.5, 16), core);
  pit.rotation.x = -Math.PI / 2;
  group.add(pit);
  for (let i = 0; i < 2; i++) {
    const torus = new THREE.Mesh(new THREE.TorusGeometry(1.6 + i * 0.52, 0.14 - i * 0.04, 4, 24), rim);
    torus.rotation.x = -Math.PI / 2;
    torus.position.y = 0.07 + i * 0.1;
    group.add(torus);
  }
  const shards = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), dust, 24);
  shards.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  shards.frustumCulled = false;
  group.add(shards);
  group.visible = false;
  return { group, rim, core, shards, dust };
}

const shard = new THREE.Object3D();
export const TUNNEL_MOUTH_LIFE = 0.9;
export function updateTunnelPortal(portal: TunnelPortal, remaining: number) {
  const k = Math.max(0, remaining) / TUNNEL_MOUTH_LIFE;
  const age = 1 - k;
  portal.group.visible = k > 0;
  portal.group.scale.setScalar(0.72 + age * 0.60);
  portal.rim.opacity = Math.min(1, k * 2);
  portal.core.opacity = k * 0.80;
  portal.dust.opacity = Math.min(0.9, k * 1.7);
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * TAU + age * (i % 2 ? 0.7 : -0.7);
    const r = 1.65 + age * (1.2 + i % 3 * 0.4);
    const y = 0.12 + Math.sin(age * Math.PI) * (0.8 + i % 4 * 0.35);
    shard.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    shard.rotation.set(a + age * 3, a, age * 2);
    shard.scale.setScalar((0.16 + i % 3 * 0.06) * Math.min(1, k * 3));
    shard.updateMatrix();
    portal.shards.setMatrixAt(i, shard.matrix);
  }
  portal.shards.instanceMatrix.needsUpdate = true;
}
