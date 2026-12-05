import * as THREE from 'three';
import { Car } from './car';
import { CAR_POWERS } from './powers';
import type { World } from './world';
import { createWormAimRing } from './wormFx';

type WindowRect = { x: number; y: number; w: number; h: number };

/** An isolated stretch of road: the real car and power code, not a recording
 * or a second drawing of the car that goes stale when its model changes. */
async function makePreview(variant: number) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x292e36);
  scene.add(new THREE.AmbientLight(0xffffff, 2.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-3, 8, -5);
  scene.add(sun);
  const group = new THREE.Group();
  scene.add(group);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(300, 2000),
    new THREE.MeshLambertMaterial({ color: 0x363943 }));
  road.rotation.x = -Math.PI / 2;
  group.add(road);
  const stripeGeo = new THREE.PlaneGeometry(0.15, 2);
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0x8b9396 });
  const stripes = new THREE.InstancedMesh(stripeGeo, stripeMat, 200);
  const marker = new THREE.Object3D();
  for (let i = 0; i < 200; i++) {
    marker.position.set(3.4, 0.012, 20 - i * 4);
    marker.rotation.x = -Math.PI / 2;
    marker.updateMatrix();
    stripes.setMatrixAt(i, marker.matrix);
  }
  group.add(stripes);

  // Bounded skid pool: repeated demo loops never accumulate geometry.
  const skid = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.6),
    new THREE.MeshBasicMaterial({ color: 0x171b20 }), 80);
  skid.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  skid.frustumCulled = false;
  group.add(skid);
  let skidIndex = 0;
  const clearSkid = () => { skid.count = 0; skidIndex = 0; };
  clearSkid();
  const world: World = {
    group, sky: '#292e36', roadHalf: 6, half: 10000,
    start: { x: variant === 2 ? -6 : 0, z: 0, heading: 0 },
    colliders: [], track: [], minimapPath: [],
    roadAt: () => true, kerbAt: () => false, groundAt: () => 0,
    update() {}, clearSkid,
    addSkid(x, z, angle) {
      marker.position.set(x, 0.016, z);
      marker.rotation.set(-Math.PI / 2, 0, -angle);
      marker.updateMatrix();
      skid.setMatrixAt(skidIndex, marker.matrix);
      skid.count = Math.max(skid.count, skidIndex + 1);
      skidIndex = (skidIndex + 1) % 80;
      skid.instanceMatrix.needsUpdate = true;
    },
  };
  const car = new Car();
  car.variant = variant;
  await car.init(world);
  scene.add(car.group);
  const aim = variant === 2 ? createWormAimRing(car.power.blink) : null;
  if (aim) scene.add(aim.group);
  const camera = new THREE.OrthographicCamera(-10, 10, 4, -4, 0.1, 2000);
  let elapsed = 0, fired = false, aimed = false;
  const reset = () => {
    elapsed = 0; fired = aimed = false;
    car.reset(world);
    car.place(world.start.x, 0, 0);
    if (variant !== 2) car.vz = -7;
    clearSkid();
    aim?.show(false);
  };
  reset();

  return {
    scene, camera, reset,
    tick(dt: number, aspect: number) {
      elapsed += dt;
      if (elapsed > (variant === 2 ? 4.5 : car.power.duration + 2)) reset();
      if (variant === 2) {
        if (!aimed && elapsed >= 0.6) {
          aimed = true;
          car.activatePower(world);
        }
        aim!.show(aimed && !fired);
        aim!.place(-6, 0, 0);
        aim!.marker(6, 0);
        if (!fired && elapsed >= 1.8) {
          fired = true;
          car.confirmAim(world, 6, 0);
        }
      } else if (!fired && elapsed >= 0.8) {
        fired = true;
        car.activatePower(world);
      }
      car.update(dt, {
        throttle: variant === 2 ? 0 : 1,
        steer: variant === 0 && car.powerActive ? Math.sin(elapsed * 2.4) * 0.45 : 0,
        handbrake: variant === 0 && elapsed > 1.2 && elapsed < 1.65,
      }, world);
      const halfH = variant === 2 ? 7 : 3.5;
      camera.left = -halfH * aspect; camera.right = halfH * aspect;
      camera.top = halfH; camera.bottom = -halfH;
      if (variant === 2) {
        camera.position.set(0, 18, 12);
        camera.lookAt(0, 0, 0);
      } else {
        camera.position.set(car.x + 8, 6, car.z - 10);
        camera.lookAt(car.x, 0.4, car.z);
      }
      camera.updateProjectionMatrix();
    },
  };
}

/** Shares the game's WebGL context. The UI cuts a window in its own canvas;
 * rendering here stays below modals/wipes, with no video overlay or fallback. */
export class GaragePowerPreview {
  private rigs = new Map<number, Awaited<ReturnType<typeof makePreview>>>();
  private loading = new Set<number>();
  private selected = -1;
  private viewport = new THREE.Vector4();
  private scissor = new THREE.Vector4();
  private size = new THREE.Vector2();
  private clearColor = new THREE.Color();

  render(renderer: THREE.WebGLRenderer, rect: WindowRect | null, variant: number, dt: number) {
    if (!rect) { this.selected = -1; return; }
    const ci = ((variant % CAR_POWERS.length) + CAR_POWERS.length) % CAR_POWERS.length;
    const rig = this.rigs.get(ci);
    if (!rig && !this.loading.has(ci)) {
      this.loading.add(ci);
      void makePreview(ci).then(p => this.rigs.set(ci, p));
    }
    if (rig && this.selected !== ci) {
      this.selected = ci;
      rig.reset();
    }

    renderer.getSize(this.size);
    renderer.getViewport(this.viewport);
    renderer.getScissor(this.scissor);
    const scissorOn = renderer.getScissorTest();
    renderer.getClearColor(this.clearColor);
    const alpha = renderer.getClearAlpha();
    try {
      const bottom = this.size.y - rect.y - rect.h;
      renderer.setViewport(rect.x, bottom, rect.w, rect.h);
      renderer.setScissor(rect.x, bottom, rect.w, rect.h);
      renderer.setScissorTest(true);
      renderer.setClearColor(0x292e36, 1);
      renderer.clear();
      if (rig) {
        rig.tick(dt, rect.w / Math.max(1, rect.h));
        renderer.render(rig.scene, rig.camera);
      }
    } finally {
      renderer.setClearColor(this.clearColor, alpha);
      renderer.setViewport(this.viewport);
      renderer.setScissor(this.scissor);
      renderer.setScissorTest(scissorOn);
    }
  }
}
