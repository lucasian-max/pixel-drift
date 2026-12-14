// Geometry-only checks: no browser/GPU required. Exercise the actual car builders
// through Vite's TS loader, including the repeated coplanar wheel-pocket cuts.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
let buildCarModel, CAR_NAMES;
try {
  ({ buildCarModel, CAR_NAMES } = await server.ssrLoadModule('/src/carModel.ts'));
} finally {
  await server.close();
}

for (const [variant, name] of CAR_NAMES.entries()) {
  test(`${name}: arches leave the central bodywork and glass intact`, () => {
    const car = buildCarModel(variant);
    car.updateMatrixWorld(true);
    const body = car.getObjectByName('body');
    const cabin = car.getObjectByName('cabin');
    for (const x of [-0.50, 0, 0.50]) {
      for (let z = -2.1; z <= 2.1; z += 0.15) {
        const ray = new THREE.Raycaster(new THREE.Vector3(x, 3, z), new THREE.Vector3(0, -1, 0));
        assert.ok(ray.intersectObject(body, false).length, `missing deck at x=${x}, z=${z}`);
      }
      for (const z of [-1.1, -0.5, 0.3]) {
        const ray = new THREE.Raycaster(new THREE.Vector3(x, 3, z), new THREE.Vector3(0, -1, 0));
        assert.ok(ray.intersectObject(cabin, false).length, `missing glass at x=${x}, z=${z}`);
      }
    }
    // Keep the centre floor, too: the cut must not tunnel through the whole car.
    const up = new THREE.Raycaster(new THREE.Vector3(0, -1, 1.45), new THREE.Vector3(0, 1, 0));
    assert.ok(up.intersectObject(body, false).length, 'missing centre floor under front axle');
  });

  test(`${name}: wheel faces are open, with the door panel between them preserved`, () => {
    const car = buildCarModel(variant);
    car.updateMatrixWorld(true);
    const body = car.getObjectByName('body');
    for (const wheel of car.userData.wheels) {
      const mount = wheel.parent;
      const side = Math.sign(mount.position.x);
      const ray = new THREE.Raycaster(
        new THREE.Vector3(side * 2, mount.position.y, mount.position.z),
        new THREE.Vector3(-side, 0, 0),
      );
      assert.equal(ray.intersectObject(body, false).filter(h => Math.abs(h.point.x) > 0.71).length, 0,
        `${wheel.name} still covered by bodywork`);
      assert.ok(ray.intersectObject(wheel, true).length, `${wheel.name} face missing`);
    }
    const door = new THREE.Raycaster(new THREE.Vector3(2, 0.5, 0), new THREE.Vector3(-1, 0, 0));
    assert.ok(door.intersectObject(body, false).some(h => h.point.x > 0.9), 'door panel was cut away');
    assert.equal(car.userData.wheels.length, 4);
    assert.equal(car.userData.frontMounts.length, 2);
    assert.equal(car.userData.brakes.length, 2);
    car.traverse(mesh => {
      if (!mesh.isMesh) return;
      for (const value of mesh.geometry.getAttribute('position').array) assert.ok(Number.isFinite(value));
    });
  });
}

test('original wedge, rally coupe, and long-roof raid silhouettes retain their signature equipment', () => {
  const [pearl, rally, dune] = CAR_NAMES.map((_, i) => buildCarModel(i));
  const roofHeight = car => {
    car.updateMatrixWorld(true);
    return new THREE.Box3().setFromObject(car.getObjectByName('cabin')).max.y;
  };
  assert.ok(roofHeight(pearl) < 1.05, 'Pearl must stay a low wedge');
  assert.ok(roofHeight(rally) > roofHeight(pearl) + .25, 'rally coupe must read taller than the wedge');
  const cabinLength = car => new THREE.Box3().setFromObject(car.getObjectByName('cabin')).getSize(new THREE.Vector3()).z;
  assert.ok(cabinLength(dune) > cabinLength(rally) + .5, 'raid wagon must retain its long greenhouse');
  assert.ok(rally.getObjectByName('roof-scoop'));
  assert.ok(rally.getObjectByName('wing'));
  assert.ok(dune.getObjectByName('spare-wheel'));
  const basket = dune.getObjectByName('roof-basket');
  assert.ok(basket);
  assert.equal(basket.children.filter(c => c.name === 'recovery-board').length, 2);
  for (const car of [pearl, rally, dune]) {
    for (const brake of car.userData.brakes) {
      assert.ok(brake.material.emissive, 'brake lights must retain the runtime emissive material');
      assert.ok(brake.position.z < -2, 'brake lights belong on the tail');
    }
  }
});

test('Pearl front fenders cover the tyres from above without headlight-like holes', () => {
  const car = buildCarModel(0);
  car.updateMatrixWorld(true);
  for (const side of [-1, 1]) {
    for (const z of [1.25, 1.45, 1.65]) {
      const ray = new THREE.Raycaster(new THREE.Vector3(side * .84, 3, z), new THREE.Vector3(0, -1, 0));
      const hits = ray.intersectObject(car.getObjectByName('body'), false);
      assert.ok(hits.length, `open fender on side ${side}, z=${z}`);
      const crown = .33 + Math.sqrt(.365 ** 2 - (z - 1.45) ** 2);
      assert.ok(hits[0].point.y > crown, 'fender should cover the wheel pocket crown');
    }
  }
  // CPU raycasts cannot see WebGL polygon offset. Keep the confirmed render fix:
  // pushing the recessed tubs forward in depth produced paired dark hood patches.
  const tubs = [];
  car.traverse(mesh => {
    if (mesh.isMesh && !Array.isArray(mesh.material) && mesh.material.color.getHex() === 0x10171c) tubs.push(mesh);
  });
  assert.equal(tubs.length, 8, 'each wheel pocket has a back sheet and surrounding walls');
  for (const tub of tubs) assert.equal(tub.material.polygonOffset, false);
});
