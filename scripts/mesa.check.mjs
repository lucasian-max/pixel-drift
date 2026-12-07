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
const spriteRequests = [];
const paint = new Proxy({
  createRadialGradient: () => ({ addColorStop: noop }),
  measureText: () => ({ width: 0 }),
  fill() { paintOrder?.push({ color: this.fillStyle }); },
  stroke() { paintOrder?.push({ color: this.strokeStyle, width: this.lineWidth }); },
}, {
  get: (target, key) => target[key] ?? noop,
});
globalThis.document = {
  createElement: () => ({ getContext: () => paint }),
  createElementNS: () => ({
    addEventListener(type, fn) { if (type === 'load') this.load = fn; },
    removeEventListener: noop,
    set src(url) { this.url = url; spriteRequests.push(url); queueMicrotask(() => this.load()); },
  }),
};
globalThis.requestAnimationFrame = queueMicrotask;

const { buildWorld, MAPS } = await import('../src/world.ts');
const { Car, CAR_COLLISION_RADIUS } = await import('../src/car.ts');
const { indexTrackPoints } = await import('../src/trackside.ts');
const world = await buildWorld(new Scene(), 'mesa');
const mesaSprites = spriteRequests.slice();
const map = MAPS.find(({ id }) => id === 'mesa');
const { track } = world;
const fromTrack = (x, z) => Math.min(...track.map((p) => Math.hypot(x - p.x, z - p.z)));

test('Mirage Mesa does not load tree or town sprites from other circuits', () => {
  assert.ok(mesaSprites.some((url) => url.includes('/sprites/palm.png')));
  assert.ok(!mesaSprites.some((url) => /\/sprites\/(sakura|pine-snow|building-[abc])\.png/.test(url)));
});

test('restart only clears and uploads the skid layer when there are marks', () => {
  const skid = world.group.children.find((o) => o.material?.opacity === 0.55);
  assert.ok(skid);
  const texture = skid.material.map;
  const initial = texture.version;
  world.clearSkid();
  world.update();
  assert.equal(texture.version, initial);
  world.addSkid(world.start.x, world.start.z, 0, 1);
  world.update();
  assert.equal(texture.version, initial + 1);
  world.clearSkid();
  world.update();
  assert.equal(texture.version, initial + 2);
  world.clearSkid();
  world.update();
  assert.equal(texture.version, initial + 2);
});

test('restart immediately resets displayed speed and drift state', () => {
  const car = new Car();
  car.speed = 18;
  car.slip = 4;
  car.drifting = true;
  car.reset(world);
  assert.equal(car.speed, 0);
  assert.equal(car.slip, 0);
  assert.equal(car.drifting, false);
});

test('switching worlds preserves shared assets and isolates world dimensions', async () => {
  const scene = new Scene();
  const mesa = await buildWorld(scene, 'mesa');
  const roadSamples = mesa.track.filter((_, i) => i % 200 === 0).map(({ x, z }) => [x, z, mesa.roadAt(x, z)]);
  const texture = mesa.group.children.find((o) => o.material?.opacity === 0.55).material.map;
  let disposed = 0;
  texture.addEventListener('dispose', () => { disposed++; });
  const before = spriteRequests.length;
  const coast = await buildWorld(scene, 'coast');
  assert.ok(!spriteRequests.slice(before).some((url) => /\/sprites\/(shadow|tyres|palm)\.png/.test(url)));
  for (const [x, z, onRoad] of roadSamples) assert.equal(mesa.roadAt(x, z), onRoad);
  mesa.dispose();
  assert.equal(disposed, 1);
  assert.deepEqual(scene.children, [coast.group]);
  coast.dispose();
});

test('track point index matches the full scan across cell and radius boundaries', () => {
  const points = [...track, { x: -8, z: 8 }];
  const within = indexTrackPoints(points);
  for (let x = -100; x <= 100; x += 8.25) {
    for (let z = -100; z <= 100; z += 7.75) {
      for (const r of [0, 3.7, 8, 20]) {
        assert.equal(within(x, z, r), points.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < r * r));
      }
    }
  }
  const single = indexTrackPoints([{ x: -8, z: 8 }]);
  assert.equal(single(0, 8, 8), false);
  assert.equal(single(0, 8, 8.01), true);
});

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
