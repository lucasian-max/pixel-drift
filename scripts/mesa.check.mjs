import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { Matrix4, Raycaster, Scene, Vector3 } from 'three';

registerHooks({
  resolve(specifier, context, next) {
    return next(specifier.startsWith('.') && !/\.[cm]?[jt]s$/.test(specifier)
      ? `${specifier}.ts` : specifier, context);
  },
});

// Keep the real scene, collision generation and physics; stub only texture I/O.
const noop = () => {};
let paintOrder;
const paint = new Proxy({
  createRadialGradient: () => ({ addColorStop: noop }),
  measureText: () => ({ width: 0 }),
  fill() { paintOrder?.push({ color: this.fillStyle }); },
  stroke() { paintOrder?.push({ color: this.strokeStyle, width: this.lineWidth }); },
}, {
  get: (target, key) => target[key] ?? noop,
});
globalThis.document = {
  fonts: { load: async () => [] },
  createElement: () => ({ getContext: () => paint }),
  createElementNS: () => ({
    addEventListener(type, fn) { if (type === 'load') this.load = fn; },
    removeEventListener: noop,
    set src(url) { this.url = url; queueMicrotask(() => this.load()); },
  }),
};
globalThis.requestAnimationFrame = queueMicrotask;

const { buildWorld, MAPS } = await import('../src/world.ts');
const { Car, CAR_COLLISION_RADIUS } = await import('../src/car.ts');
const { createSceneryLife, drawDressing, drawScenery, dressingSize, sceneryDimensions, sceneryExists } = await import('../src/scenery.ts');
const { LAST_TRAIN_ID, RAIL_Z, onRailBridge, passTerrainHeight } = await import('../src/lastTrain.ts');
const { createWormAimRing } = await import('../src/wormFx.ts');
const world = await buildWorld(new Scene(), 'mesa');
const map = MAPS.find(({ id }) => id === 'mesa');
const { track } = world;
const fromTrack = (x, z) => Math.min(...track.map((p) => Math.hypot(x - p.x, z - p.z)));

test('Mirage Mesa landmarks frame the road without spilling into its runoff', () => {
  assert.equal(world.roadHalf, 3.7);
  const runoff = world.roadHalf + 1.5;
  const spires = map.mesas.filter(({ x, z }) => Math.hypot(x + 18, z) < 5);
  const buttes = map.mesas.filter((mesa) => !spires.includes(mesa));
  for (const { x, z } of [...buttes, ...map.cacti]) {
    const gap = fromTrack(x, z) - world.roadHalf;
    assert.ok(gap >= 7 && gap <= 11, `landmark at (${x}, ${z}): ${gap.toFixed(2)} m from road`);
  }
  assert.equal(map.lake, undefined);
  assert.equal(map.dressing.groves.length, 0);
  assert.ok(spires.length >= 3, 'middle hairpin must have a cluster of sandstone spires');
  for (const { x, z, r } of spires) {
    assert.ok(fromTrack(x, z) - r * 1.22 - CAR_COLLISION_RADIUS >= runoff,
      'spire colliders must clear the runoff');
  }
  const arch = world.group.getObjectByName('rockArch');
  assert.ok(arch);
  world.group.updateMatrixWorld(true);
  const forward = new Vector3(0, 0, 1).applyQuaternion(arch.quaternion);
  for (const x of [-runoff, 0, runoff]) {
    const entry = arch.localToWorld(new Vector3(x, 1, -8));
    assert.equal(new Raycaster(entry, forward, 0, 16).intersectObject(arch).length, 0);
  }
  const belowArch = arch.localToWorld(new Vector3(0, 1, 0));
  assert.ok(new Raycaster(belowArch, new Vector3(0, 1, 0)).intersectObject(arch).length > 0,
    'arch must span the centerline above the car');
  const feet = world.colliders.filter(({ x, z, r }) => {
    const local = arch.worldToLocal(new Vector3(x, 0, z));
    return Math.abs(local.z) < 0.25 && Math.abs(local.x) < 13 && r >= 2;
  });
  assert.equal(feet.length, 2, 'both arch feet must have colliders');
  for (const { x, z, r } of feet) {
    const clearance = fromTrack(x, z) - r - CAR_COLLISION_RADIUS;
    assert.ok(clearance >= runoff, `arch foot leaves only ${clearance.toFixed(2)} m of runoff clearance`);
  }
});

test('Mirage Mesa sandstone sprites and their collisions clear the runoff', () => {
  let rocks;
  world.group.traverse((mesh) => {
    if (mesh.isInstancedMesh && mesh.material.map?.image?.url?.includes('/sprites/rock-mesa.png')) rocks = mesh;
  });
  assert.ok(rocks?.count > 0, 'Mesa must render its sandstone sprites');
  const matrix = new Matrix4();
  const center = new Vector3();
  const scale = new Vector3();
  for (let i = 0; i < rocks.count; i++) {
    rocks.getMatrixAt(i, matrix);
    center.setFromMatrixPosition(matrix);
    scale.setFromMatrixScale(matrix);
    const distance = fromTrack(center.x, center.z);
    assert.ok(distance - Math.hypot(scale.x, scale.z) / 2 >= world.roadHalf + 1.5);
    const collider = world.colliders.find(({ x, z }) => Math.hypot(x - center.x, z - center.z) < 0.001);
    assert.ok(collider && distance - collider.r - CAR_COLLISION_RADIUS >= world.roadHalf + 1.5);
  }
});

test('Mirage Mesa fades the arch roof on approach and exit, not the supports', () => {
  const arch = world.group.getObjectByName('rockArch');
  const roof = arch.getObjectByName('rockArchRoof');
  const crown = roof.children.flatMap((mesh) => mesh.material);
  const supports = arch.children.filter((mesh) => mesh.isMesh).flatMap((mesh) => mesh.material);
  assert.ok(crown.length > 0 && supports.length > 0);
  for (const z of [-9, 0, 9]) {
    world.update(arch.localToWorld(new Vector3(0, 0, z)));
    assert.ok(crown.every((mat) => mat.opacity <= 0.15 && !mat.depthWrite));
    assert.ok(supports.every((mat) => mat.opacity === 1 && mat.depthWrite));
  }
  world.update(arch.localToWorld(new Vector3(0, 0, 16)));
  assert.ok(crown.every((mat) => mat.opacity > 0.15 && mat.opacity < 1));
  world.update(arch.localToWorld(new Vector3(0, 0, 24)));
  assert.ok(crown.every((mat) => mat.opacity === 1 && mat.depthWrite));
  world.update(arch.position);
  world.update();
  assert.ok(crown.every((mat) => mat.opacity === 1 && mat.depthWrite));
});

test('Mirage Mesa completes an on-road lap with production car physics and no impacts', async () => {
  const car = await new Car().init(world);
  const n = track.length;
  const nearest = () => track.reduce((best, p, i) => (
    Math.hypot(p.x - car.x, p.z - car.z) < Math.hypot(track[best].x - car.x, track[best].z - car.z) ? i : best
  ), 0);
  let i = nearest(), progress = 0, impacts = 0;
  car.onImpact = () => impacts++;
  let tick = 0;
  for (; tick < 120 * 55 && progress < n; tick++) {
    const target = track[(i + 13) % n];
    const desired = Math.atan2(car.x - target.x, car.z - target.z);
    const error = desired - car.heading;
    car.update(1 / 120, {
      steer: Math.max(-1, Math.min(1, Math.atan2(Math.sin(error), Math.cos(error)) * 2.4)),
      throttle: Math.max(-1, Math.min(1, (13 - car.speed) * 0.35)),
      handbrake: false,
    }, world);
    assert.ok(car.onRoad, `left asphalt at (${car.x.toFixed(2)}, ${car.z.toFixed(2)})`);
    const next = nearest();
    progress += ((next - i + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);
    i = next;
  }
  assert.ok(progress >= n, 'failed to complete a lap');
  assert.equal(impacts, 0);
  console.log(`Mirage Mesa: clean lap in ${(tick / 120).toFixed(2)} s`);
});

test('Interlagos paints gravel aprons and outer kerbs beneath the full road', async () => {
  const operations = [];
  paintOrder = operations;
  try {
    await buildWorld(new Scene(), 'interlagos');
  } finally {
    paintOrder = undefined;
  }
  const { palette } = MAPS.find(({ id }) => id === 'interlagos');
  const shoulder = operations.findIndex(({ color }) => color === palette.shoulder);
  const asphalt = operations.findIndex(({ color }) => color === palette.asphalt);
  assert.ok(asphalt > shoulder && shoulder > 0);
  const outerKerbWidth = operations.find(({ color }) => color === '#efe9d8')?.width;
  assert.ok(outerKerbWidth > 0);
  const runoff = ({ color, width }) => color === '#b9ae8e' || color === '#efe9d8'
    || (color === '#c8463c' && width === outerKerbWidth);
  assert.ok(operations.some(({ color }) => color === '#b9ae8e'));
  assert.ok(operations.some((op) => op.color === '#c8463c' && runoff(op)));
  assert.ok(operations.findLastIndex(runoff) < shoulder);
});

test('shared biome scenery is bounded and its solid footprints clear the racing line', async () => {
  for (const { id } of MAPS.filter(({ id }) => sceneryExists(id))) {
    const race = await buildWorld(new Scene(), id);
    const scenery = race.group.getObjectByName('scenery');
    const { r, h } = sceneryDimensions[id];
    assert.ok(scenery.children.length >= 3 && scenery.children.length <= 5, id);
    for (const { position: { x, z }, scale: { x: scale } } of scenery.children) {
      const gap = Math.min(...race.track.map((p) => Math.hypot(x - p.x, z - p.z)));
      assert.ok(gap >= race.roadHalf + CAR_COLLISION_RADIUS + r * scale + 1.5, id);
      assert.ok(race.colliders.some((p) => p.x === x && p.z === z && p.r === r * scale), id);
    }
    for (let i = 0; i < 5; i++) {
      drawScenery(id, (w, height, d, _, bx, y, bz) => {
        assert.ok(Math.hypot(Math.abs(bx) + w / 2, Math.abs(bz) + d / 2) <= r, id);
        assert.ok(y + height / 2 <= h + 1e-8, id);
      }, i);
    }
    const dressing = race.group.getObjectByName('scenery-dressing');
    assert.ok(dressing.children.length >= race.track.length / 20, id);
    for (const { position: { x, z }, scale: { x: scale } } of dressing.children) {
      const gap = Math.min(...race.track.map((p) => Math.hypot(x - p.x, z - p.z)));
      assert.ok(gap >= race.roadHalf + CAR_COLLISION_RADIUS + dressingSize.r * scale + 1.5, id);
      assert.ok(race.colliders.some((p) => p.x === x && p.z === z && p.r === dressingSize.r * scale), id);
    }
    for (let i = 0; i < 3; i++) {
      drawDressing(id, (w, height, d, _, bx, y, bz) => {
        assert.ok(Math.hypot(Math.abs(bx) + w / 2, Math.abs(bz) + d / 2) <= dressingSize.r, id);
        assert.ok(y + height / 2 <= dressingSize.h + 1e-8, id);
      }, i);
    }
    const life = race.group.getObjectByName('scenery-life');
    assert.equal(life.visible, false, id);
    race.update(race.start);
    assert.equal(life.visible, true, id);
    race.update();
    assert.equal(life.visible, false, id);
  }
});

test('Last Train Pass climbs to the switchbacks and takes the road over a moving train', async () => {
  const race = await buildWorld(new Scene(), LAST_TRAIN_ID);
  const heightAt = (x, z) => race.groundAt(x, z, 0);
  const high = Math.max(...race.track.map(({ x, z }) => heightAt(x, z)));
  assert.ok(high - heightAt(race.start.x, race.start.z) > 12);
  const crossing = race.track.filter(({ x, z }) => onRailBridge(x, z));
  assert.ok(crossing.length > 10);
  const center = crossing.reduce((a, b) => Math.abs(a.z - RAIL_Z) < Math.abs(b.z - RAIL_Z) ? a : b);
  assert.ok(heightAt(center.x, center.z) - passTerrainHeight(center.x, center.z) > 5);
  assert.ok(race.roadAt(center.x, center.z));
  assert.ok(Math.abs(race.deckSurfaceAt(center.x, center.z) - heightAt(center.x, center.z)) < 0.03);
  assert.ok(race.bridgeColliders.every(({ x, z }) => !race.roadAt(x, z)));
  assert.equal(race.group.getObjectsByProperty('name', 'last-train-chevron').length, 16);
  for (const name of ['last-train-catenary', 'last-train-roadside', 'last-train-rock-cuts']) {
    assert.ok(race.group.getObjectByName(name).children.some(mesh => mesh.count > 0), name);
  }

  const train = race.group.getObjectByName('last-train-locomotive');
  const startingX = train.position.x;
  race.update(race.start, 12);
  assert.ok(train.position.x > startingX + 50);
  race.update(race.start, 26);
  const waitingX = train.position.x;
  race.update(race.start, 40);
  assert.equal(train.position.x, waitingX, 'waits for a racer approaching the bridge');
  race.update({ x: 87, z: -3 }, 40);
  race.update(center, 43);
  assert.equal(train.position.z, RAIL_Z);
  assert.ok(train.position.y + 3 < heightAt(center.x, center.z), 'locomotive clears the bridge deck');
  assert.ok(train.position.x > center.x && train.position.x - 22 < center.x, 'coaches pass beneath the road');
  const headlight = race.group.getObjectByName('last-train-headlight');
  assert.ok(headlight.visible && headlight.position.x > train.position.x + 3.3);
  for (const speed of [18, 32]) {
    const approach = { x: 72, z: 31, speed };
    race.update(race.start, 0);
    race.update(approach, 24);
    race.update(center, 24 + (approach.z - center.z) * 1.055 / speed);
    const tail = race.group.getObjectByName('last-train-coach-4');
    assert.ok(tail.visible && tail.position.x < center.x && train.position.x > center.x,
      'the train spans the crossing at different approach speeds');
  }
  race.update(race.start, 0);
  race.update({ x: 72, z: 31, speed: 32 }, 24);
  race.update({ x: 86, z: -4, speed: 6 }, 26);
  const beforeBraking = train.position.x;
  race.update({ x: 88, z: -43, speed: 6 }, 33);
  race.update(center, 35);
  const tail = race.group.getObjectByName('last-train-coach-4');
  assert.ok(train.position.x > beforeBraking, 'the train continues moving while the racer brakes');
  assert.ok(tail.visible && tail.position.x < center.x && train.position.x > center.x,
    'the train still spans the crossing after the racer brakes to 6 m/s');
  race.update(race.start, 0);
  assert.equal(train.position.x, startingX, 'starts another race for the next lap');
});

test('Tunnel aim uses the hit height and samples the surface at the radius limit', () => {
  const aim = createWormAimRing(10);
  const target = aim.group.getObjectByName('wormMarker');
  const groundAt = (x) => 5 + x / 2;
  const [bed, , , , route] = aim.group.children;
  aim.place(0, 0, 0, groundAt(0));
  assert.equal(bed.position.y, 5.04);
  aim.marker(6, 0, 8, groundAt);
  assert.deepEqual(target.position.toArray(), [6, 8.07, 0]);
  aim.marker(20, 0, 15, groundAt);
  assert.deepEqual(target.position.toArray(), [10, 10.07, 0]);
  const matrix = new Matrix4();
  route.getMatrixAt(7, matrix);
  const [x, y] = new Vector3().setFromMatrixPosition(matrix).toArray();
  assert.ok(Math.abs(y - groundAt(x) - 0.13) < 1e-6);
  aim.place(0, 0, 0);
  aim.marker(6, 0);
  assert.equal(bed.position.y, 0.04);
  assert.equal(target.position.y, 0.07);
  aim.dispose();
});

test('ambient scenery drifts without adding colliders', () => {
  const scene = createSceneryLife('mesa', 86);
  const [mesh] = scene.group.children;
  const first = new Matrix4(), next = new Matrix4();
  scene.update({ x: 0, z: 0 }, 0);
  mesh.getMatrixAt(0, first);
  scene.update({ x: 0, z: 0 }, 1);
  mesh.getMatrixAt(0, next);
  assert.notEqual(first.elements[12], next.elements[12]);
});
