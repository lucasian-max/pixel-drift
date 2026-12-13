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
const { nextLapProgress } = await import('../src/lapProgress.ts');
const { createSceneryLife, drawDressing, drawScenery, dressingSize, sceneryDimensions } = await import('../src/scenery.ts');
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

test('biome scenery is bounded and its solid footprints clear the racing line', async () => {
  for (const id of Object.keys(sceneryDimensions)) {
    const race = await buildWorld(new Scene(), id);
    const sakuraDistricts = race.group.getObjectByName('sakura-districts');
    if (id === 'sakura') {
      assert.ok(sakuraDistricts);
      for (const name of ['Torii approach', 'Hanami market', 'Bamboo walk', 'Pagoda court', 'Pond bank', 'Koi pond']) {
        assert.ok(sakuraDistricts.children.some((district) => district.name.startsWith(name)), name);
      }
      for (const { name, position: { x, z } } of sakuraDistricts.children) {
        assert.ok(Math.min(...race.track.map((p) => Math.hypot(x - p.x, z - p.z))) > race.roadHalf + 1, name);
        assert.ok(!race.colliders.some((c) => c.x === x && c.z === z), name);
      }
      const stalls = sakuraDistricts.children.filter(({ name }) => name.startsWith('Hanami market'));
      assert.ok(stalls.length >= 6, `only ${stalls.length} market stalls fit`);
      const crossings = race.group.getObjectByName('Hanami lantern crossings');
      assert.ok(crossings.children.length >= 3);
      const moving = race.group.getObjectByName('sakura-moving-scenery');
      assert.ok(moving.isInstancedMesh);
      const before = moving.instanceMatrix.array.slice();
      race.update(race.start);
      assert.notDeepEqual(moving.instanceMatrix.array, before);
      race.update();
      const canopy = race.group.getObjectByName('sakura-canopy');
      assert.ok(canopy.isInstancedMesh);
      const depth = race.group.getObjectByName('sakura-canopy-depth');
      assert.equal(depth.instanceMatrix, canopy.instanceMatrix);
      assert.ok(depth.renderOrder < canopy.renderOrder);
      assert.equal(depth.material.colorWrite, false);
      assert.equal(canopy.material.depthWrite, false);
      const shader = { uniforms: {}, vertexShader: '#include <project_vertex>', fragmentShader: '#include <alphatest_fragment>' };
      canopy.material.onBeforeCompile(shader);
      const strength = () => shader.uniforms.sakuraCutaway.value;
      assert.equal(strength(), 0);
      const approach = race.track[85];
      race.update(approach);
      assert.equal(strength(), 1);
      assert.equal(shader.uniforms.sakuraSightline.value.x, approach.x);
      assert.equal(shader.uniforms.sakuraSightline.value.z, approach.z);
      for (const side of [-1, 1]) {
        const edge = race.roadHalf * side / Math.sqrt(2);
        race.update({ x: approach.x + edge, z: approach.z - edge });
        assert.equal(strength(), 1);
      }
      race.update(race.start);
      assert.equal(strength(), 0);
      race.update(approach);
      race.update();
      assert.equal(strength(), 0);
    } else {
      assert.equal(sakuraDistricts, undefined, id);
      assert.equal(race.group.getObjectByName('sakura-moving-scenery'), undefined, id);
      assert.equal(race.group.getObjectByName('sakura-canopy'), undefined, id);
    }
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

test('Midnight Spiral climbs four marked decks, returns to street level and can be lapped', async () => {
  const race = await buildWorld(new Scene(), 'midnight-spiral');
  const { track } = race;
  const n = track.length - 1;
  const height = (x, z) => race.groundAt(x, z, 0);
  const decks = [0, 6.4, 12.8, 21];
  for (let f = 0; f < decks.length; f++) {
    const level = track.filter(({ x, z }) => Math.abs(height(x, z) - decks[f]) < 0.001);
    assert.ok(level.length >= 60, `level ${f + 1} has a flat deck`);
  }
  assert.equal(height(race.start.x, race.start.z), 0);
  assert.equal(height(track[n - 2].x, track[n - 2].z), 0);
  const stripe = race.group.getObjectByName('wayfinding-line').geometry.getAttribute('color');
  assert.equal(new Set(Array.from({ length: stripe.count / 6 }, (_, i) =>
    [stripe.getX(i * 6), stripe.getY(i * 6), stripe.getZ(i * 6)].join(','))).size, decks.length);

  const car = await new Car().init(race);
  let i = 0, progress = 0, impacts = 0, highest = 0;
  car.onImpact = () => impacts++;
  for (let tick = 0; tick < 120 * 160 && progress < n; tick++) {
    let ahead = 1;
    while (Math.hypot(track[(i + ahead) % n].x - car.x, track[(i + ahead) % n].z - car.z) < 5) ahead++;
    const target = track[(i + ahead) % n];
    const error = Math.atan2(car.x - target.x, car.z - target.z) - car.heading;
    car.update(1 / 120, {
      steer: Math.max(-1, Math.min(1, Math.atan2(Math.sin(error), Math.cos(error)) * 2.4)),
      throttle: Math.max(-1, Math.min(1, (15 - car.speed) * 0.35)),
      handbrake: false,
    }, race);
    highest = Math.max(highest, car.groundY);
    assert.ok(car.onRoad, `left concrete at (${car.x.toFixed(2)}, ${car.z.toFixed(2)})`);
    let next = i, d = Infinity;
    for (let k = -8; k <= 8; k++) {
      const j = (i + k + n) % n;
      const gap = (track[j].x - car.x) ** 2 + (track[j].z - car.z) ** 2;
      if (gap < d) { d = gap; next = j; }
    }
    progress += ((next - i + n + n / 2) % n) - n / 2;
    i = next;
  }
  assert.ok(progress >= n, 'failed to complete a lap');
  assert.ok(Math.abs(highest - 21) < 1e-6);
  assert.equal(car.groundY, 0);
  assert.equal(impacts, 0);
});

test('Midnight Spiral barriers stop a Tunnel exit with outward momentum', async () => {
  const race = await buildWorld(new Scene(), 'midnight-spiral');
  const car = await new Car().init(race);
  car.setVariant(2);
  const p = race.track[660], next = race.track[661];
  const length = Math.hypot(next.x - p.x, next.z - p.z);
  const nx = (next.z - p.z) / length, nz = (p.x - next.x) / length;
  car.place(p.x, p.z, Math.atan2(-nx, -nz), race.groundAt(p.x, p.z, 0));
  car.vx = nx * 24;
  car.vz = nz * 24;
  assert.ok(car.activatePower(race));
  const x = p.x + nx * 3.25, z = p.z + nz * 3.25;
  assert.ok(race.roadAt(x, z));
  assert.ok(car.confirmAim(race, x, z));
  for (let i = 0; i < 50; i++) {
    car.update(1 / 120, { steer: 0, throttle: 1, handbrake: false }, race);
    assert.ok((car.x - p.x) * nx + (car.z - p.z) * nz < 6.2,
      `Tunnel crossed the deck barrier at step ${i + 1}`);
  }
});

test('Midnight Spiral lap progress starts fresh after each counted Tunnel lap', async () => {
  const { track } = await buildWorld(new Scene(), 'midnight-spiral');
  const driven = 1 - (942 - 692) / track.length;
  let progress = 0;
  for (let lap = 1; lap <= 2; lap++) {
    progress += driven;
    assert.ok(progress > 0.85, `lap ${lap} reached the finish after driving ${progress} circuits`);
    progress = nextLapProgress(progress, true);
  }
  assert.equal(progress, 0);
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
