/** A white-hot cut through the road, not a halo around the car.
 * Every segment is sampled in world space and lives in a fixed pool. */
import * as THREE from 'three';

const CAPACITY = 120;
const UP = new THREE.Vector3(1, 0, 0);

export class LightningTrail {
  readonly group = new THREE.Group();
  private gold: THREE.InstancedMesh;
  private core: THREE.InstancedMesh;
  private segments = Array.from({ length: CAPACITY }, () => ({
    a: new THREE.Vector3(), b: new THREE.Vector3(), life: 0, duration: 1,
  }));
  private cursor = 0;
  private wasOn = false;
  private sampled = false;
  private previous = new THREE.Vector3();
  private last = new THREE.Vector3();
  private position = new THREE.Vector3();
  private a = new THREE.Vector3();
  private b = new THREE.Vector3();
  private side = new THREE.Vector3();
  private direction = new THREE.Vector3();
  private inverse = new THREE.Matrix4();
  private matrix = new THREE.Matrix4();
  private dummy = new THREE.Object3D();
  private color = new THREE.Color();
  private parent: THREE.Object3D;

  constructor(parent: THREE.Object3D) {
    this.parent = parent;
    this.group.name = 'thunderLightningTrail';
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const make = (name: string, color: number) => {
      const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial({
        color, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false,
      }), CAPACITY);
      mesh.name = name;
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.group.add(mesh);
      return mesh;
    };
    this.gold = make('lightningGold', 0xffb617);
    this.core = make('lightningCore', 0xfff7cf);
    parent.add(this.group);
    this.clear();
  }

  clear() {
    this.segments.forEach(s => { s.life = 0; });
    this.group.visible = false;
    this.wasOn = this.sampled = false;
  }

  private segment(a: THREE.Vector3, b: THREE.Vector3, duration: number) {
    const s = this.segments[this.cursor++ % CAPACITY];
    s.a.copy(a); s.b.copy(b);
    s.life = s.duration = duration;
  }

  update(dt: number, on: boolean) {
    this.parent.updateWorldMatrix(true, false);
    this.position.setFromMatrixPosition(this.parent.matrixWorld);
    // Reset/teleport must not connect two distant pieces of road.
    if (this.sampled && this.position.distanceToSquared(this.previous) > 64) this.clear();
    if (!on && !this.group.visible) {
      this.previous.copy(this.position);
      this.wasOn = false;
      this.sampled = true;
      return;
    }
    this.inverse.copy(this.parent.matrixWorld).invert();
    const ignition = on && !this.wasOn;
    if (ignition) {
      // One decisive forward cut at ignition; the strike stays on the road as
      // the car leaves it, instead of expanding into a circular shockwave.
      for (const side of [-1, 1]) {
        this.a.set(side * 0.7, 0.18, -4.5).applyMatrix4(this.parent.matrixWorld);
        for (let i = 0; i < 9; i++) {
          this.b.set(side * (0.7 + (i % 2 ? 0.65 : -0.15)), 0.18, -3 + i * 1.5)
            .applyMatrix4(this.parent.matrixWorld);
          this.segment(this.a, this.b, 0.32);
          this.a.copy(this.b);
        }
      }
      this.last.copy(this.position);
    }
    if (on && this.sampled && this.position.distanceToSquared(this.last) > 1.44) {
      this.direction.subVectors(this.position, this.last);
      this.side.set(this.direction.z, 0, -this.direction.x).normalize();
      // Jagged afterimage follows the actual driven line through the corner.
      for (const side of [-1, 1]) {
        this.a.copy(this.last).addScaledVector(this.side, side * 0.65);
        this.a.y += 0.16;
        for (let i = 1; i <= 3; i++) {
          this.b.lerpVectors(this.last, this.position, i / 3)
            .addScaledVector(this.side, side * (i === 2 ? 1.2 : 0.65));
          this.b.y += 0.16;
          this.segment(this.a, this.b, 0.38);
          this.a.copy(this.b);
        }
      }
      this.last.copy(this.position);
    }
    this.previous.copy(this.position);
    this.sampled = true;
    this.wasOn = on;
    let alive = false;
    for (let i = 0; i < CAPACITY; i++) {
      const s = this.segments[i];
      s.life = Math.max(0, s.life - dt);
      const k = s.life / s.duration;
      this.direction.subVectors(s.b, s.a);
      const length = this.direction.length();
      this.dummy.position.copy(s.a).addScaledVector(this.direction, 0.5);
      this.dummy.quaternion.setFromUnitVectors(UP, this.direction.normalize());
      this.dummy.scale.set(length, 0.11 * k, 0.28 * k);
      this.dummy.updateMatrix();
      this.matrix.multiplyMatrices(this.inverse, this.dummy.matrix);
      this.gold.setMatrixAt(i, this.matrix);
      this.dummy.scale.set(length, 0.13 * k, 0.085 * k);
      this.dummy.updateMatrix();
      this.matrix.multiplyMatrices(this.inverse, this.dummy.matrix);
      this.core.setMatrixAt(i, this.matrix);
      this.color.setScalar(0.25 + 0.75 * k);
      this.gold.setColorAt(i, this.color);
      this.core.setColorAt(i, this.color);
      alive ||= s.life > 0;
    }
    this.group.visible = alive;
    for (const mesh of [this.gold, this.core]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }
}
