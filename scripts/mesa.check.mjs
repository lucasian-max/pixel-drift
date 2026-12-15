import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { Box3, FrontSide, Frustum, LinearFilter, LinearMipmapLinearFilter, Matrix4, OrthographicCamera, Ray, Raycaster, Scene, Vector3 } from 'three';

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
let path;
const paint = new Proxy({
  fillText(text) { paintOrder?.push({ text }); },
  createRadialGradient: () => ({ addColorStop: noop }),
  createLinearGradient: () => ({ addColorStop: noop }),
  measureText: () => ({ width: 0 }),
  fill() { paintOrder?.push({ color: this.fillStyle, points: path }); },
  beginPath() { if (paintOrder) path = []; },
  moveTo(x, y) { if (paintOrder) path.push([x, y]); },
  lineTo(x, y) { if (paintOrder) path.push([x, y]); },
  stroke() { paintOrder?.push({ color: this.strokeStyle, width: this.lineWidth, points: path }); },
}, {
  get: (target, key) => target[key] ?? noop,
});
globalThis.document = {
  fonts: { load: async () => [] },
  createElement: () => ({ getContext: () => paint }),
  createElementNS: () => ({
    addEventListener(type, fn) { if (type === 'load') this.load = fn; },
    removeEventListener: noop,
    set src(url) { this.url = url; spriteRequests.push(url); queueMicrotask(() => this.load()); },
  }),
};
globalThis.requestAnimationFrame = queueMicrotask;

const { buildWorld, MAPS, trackLayouts } = await import('../src/world.ts');
const { PixelUI } = await import('../src/pixelui.ts');
const { Car, CAR_COLLISION_RADIUS } = await import('../src/car.ts');
const { indexTrackPoints } = await import('../src/trackside.ts');
const { breakerDockCamera, breakerDockOffset, buildBreakerYard } = await import('../src/breakerYard.ts');
const { chaseMarkerSites, cornerRange, corners } = await import('../src/interlagos.ts');
const { createSceneryLife, drawDressing, drawScenery, dressingSize, sceneryDimensions, sceneryExists } = await import('../src/scenery.ts');
const { LAST_TRAIN_ID, RAIL_Z, onRailBridge, passTerrainHeight } = await import('../src/lastTrain.ts');
const { createWormAimRing } = await import('../src/wormFx.ts');
const { trainMix } = await import('../src/trainAudio.ts');
const { buildPassRail } = await import('../src/passRail.ts');
const { RaceFx } = await import('../src/raceFx.ts');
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

test('restart immediately resets displayed speed and drift state', async () => {
  const car = await new Car().init(world);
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

test('race effects reuse their meshes and sample the new circuit surface', () => {
  const scene = new Scene();
  const old = { roadAt: () => { throw new Error('retired road'); }, groundAt: () => { throw new Error('retired ground'); } };
  let samples = 0;
  const next = { roadAt: () => true, groundAt: () => { samples++; return 4; } };
  const fx = new RaceFx(scene, old, 'coast');
  const meshes = scene.children.slice();
  const car = new Car();
  car.speed = 15;
  car.drifting = true;
  fx.setCircuit(next, 'alpine');
  fx.trails.update(1 / 60, car);
  car.x += 1;
  fx.trails.update(1 / 60, car);
  assert.ok(samples > 4);
  assert.ok(Math.abs(fx.trails.mesh.geometry.attributes.position.getY(0) - 4.022) < 0.0001);
  assert.deepEqual(scene.children, meshes);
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

test('compact titles keep every circuit card separate from the race controls', () => {
  for (const [w, h] of [[360, 640], [390, 844], [400, 300]]) {
    for (const room of [undefined, 'TEST']) {
      const ui = Object.assign(Object.create(PixelUI.prototype), {
        w, h, ctx: paint, buttons: [], menuCar: { draw: noop }, outlines: new Map(), pressAt: -1,
        bMenu: { id: 'menu', label: 'M MENU' },
        canvas: { getBoundingClientRect: () => ({ width: w, height: h, left: 0, top: 0 }) },
      });
      ui.drawTitle(1, { maps: MAPS, car: { variant: 0 }, room, connected: true });
      const cards = ui.buttons.filter(b => b.id.startsWith('pick-map-'));
      assert.equal(cards.length, MAPS.length);
      for (const id of room ? ['copy-invite', 'leave-room', 'solo'] : ['solo', 'online']) {
        const action = ui.buttons.find(b => b.id === id);
        assert.ok(action, id);
        assert.ok(action.y + action.h + 3 <= h - 6, `${w}x${h}: ${id} crosses the bottom checker strip`);
        assert.ok(cards.every(b => b.y + b.h < action.y), `${w}x${h}: cards overlap ${id}`);
        assert.equal(ui.hit(action.x + action.w / 2, action.y + action.h / 2), id);
      }
    }
  }
});

test('leaderboard rows and hit targets follow wrapped circuit tabs', () => {
  const maps = MAPS.map(({ id, name }) => ({ id, name, rows: [{ rank: 1, username: 'LEADER', ms: 48000 }] }));
  for (const [w, h] of [[360, 640], [390, 844], [400, 300], [640, 360]]) {
    let rowY;
    const ctx = Object.create(paint);
    ctx.measureText = text => ({ width: text.length * 6 });
    ctx.fillText = (text, x, y) => { if (text === 'LEADER') rowY = y; };
    const ui = Object.assign(Object.create(PixelUI.prototype), {
      w, h, ctx, buttons: [],
      canvas: { getBoundingClientRect: () => ({ width: w, height: h, left: 0, top: 0 }) },
    });
    ui.drawFullBoard({ fullBoard: { maps, page: maps.length - 1, scroll: 0, me: '' } });
    const tabs = ui.buttons.filter(b => b.id.startsWith('fb-map-'));
    const left = Math.round((w - Math.min(w - 16, 620)) / 2);
    assert.equal(tabs.length, maps.length);
    for (const tab of tabs) {
      assert.ok(tab.x >= left + 10 && tab.x + tab.w <= w - left - 10, `${w}x${h}: ${tab.label} leaves modal`);
      assert.ok(tab.y + tab.h < rowY, `${tab.label} overlaps the leaderboard`);
      assert.equal(ui.hit(tab.x + tab.w / 2, tab.y + tab.h / 2), tab.id);
    }
    if (w === 640) assert.ok(tabs.every(b => b.y === tabs[0].y), 'wide modal keeps a single row');
    else {
      let emptyHintY, footerY;
      ctx.fillText = (text, x, y) => {
        if (text === 'BE THE FIRST') emptyHintY = y;
        if (text === 'CLOSE') footerY = y;
      };
      ui.drawFullBoard({ fullBoard: { maps: maps.map(m => ({ ...m, rows: [] })), page: 0, scroll: 0, me: '' } });
      assert.ok(emptyHintY + 8 <= footerY - 4, 'empty board copy clears the footer');
    }
  }
});

test('short leaderboards scroll to the last rank and clamp after resizing', () => {
  const rows = Array.from({ length: 12 }, (_, i) => ({ rank: i + 1, username: `DRIVER ${i + 1}`, ms: 48000 }));
  const maps = MAPS.map(({ id, name }, i) => ({ id, name, rows: i === 0 ? rows : [] }));
  const labels = [];
  const ctx = Object.create(paint);
  ctx.measureText = text => ({ width: text.length * 6 });
  ctx.fillText = text => { if (text.startsWith('DRIVER ')) labels.push(text); };
  const ui = Object.assign(Object.create(PixelUI.prototype), { w: 400, h: 240, ctx, buttons: [] });
  const limit = ui.fullBoardScrollLimit(maps, 0);
  assert.equal(limit, 2);
  ui.drawFullBoard({ fullBoard: { maps, page: 0, scroll: limit, me: '' } });
  assert.deepEqual(labels, rows.slice(2).map(row => row.username));
  labels.length = 0;
  ui.h = 300;
  assert.equal(ui.fullBoardScrollLimit(maps, 0), 0);
  ui.drawFullBoard({ fullBoard: { maps, page: 0, scroll: limit, me: '' } });
  assert.deepEqual(labels, rows.map(row => row.username));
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

test('Mirage Mesa keeps each hand-placed landmark present and beyond the runoff', () => {
  const details = world.group.getObjectByName('mesa-handplaced');
  const sites = details.children.filter((child) => child.userData.footprint);
  assert.deepEqual(sites.map(({ name }) => name), [
    'last-gas', 'dry-windmill', 'old-claim', 'cracked-clay',
    'telegraph-pole', 'telegraph-pole', 'telegraph-pole',
    'welcome-board', 'no-water', 'speed-sign', 'cattle-skull',
    'arch-scrub', 'saguaro-undergrowth', 'hairpin-cacti', 'pickup-shell', 'dust-devil',
  ]);
  assert.equal(details.getObjectsByProperty('isMesh', true).filter((mesh) => !mesh.isInstancedMesh).length, 6);
  for (const sign of ['LAST GAS', 'MIRAGE MESA', 'NO WATER', 'SPEED 25']) {
    assert.ok(details.getObjectByName(sign)?.isMesh, sign);
  }
  assert.equal(details.getObjectByName('vulture')?.parent.name, 'telegraph-pole');
  for (const site of sites) {
    const { name, userData: { footprint: { x, z, r }, contacts = [] } } = site;
    const solid = name !== 'cracked-clay' && name !== 'dust-devil';
    const clearance = fromTrack(x, z) - r - (solid ? CAR_COLLISION_RADIUS : 0);
    assert.ok(clearance >= world.roadHalf + 1.5, name);
    assert.equal(contacts.length > 0, solid, name);
    assert.ok(!world.colliders.some((c) => c.x === x && c.z === z && c.r === r), name);
    for (const { x: localX, z: localZ, w, d, circles } of contacts) {
      for (const c of circles) {
        assert.ok(world.colliders.includes(c), name);
        const local = site.worldToLocal(new Vector3(c.x, 0, c.z));
        assert.ok(Math.abs(local.x - localX) + c.r <= w / 2 + 1e-8, name);
        assert.ok(Math.abs(local.z - localZ) + c.r <= d / 2 + 1e-8, name);
        assert.ok(fromTrack(c.x, c.z) - c.r - CAR_COLLISION_RADIUS >= world.roadHalf + 1.5, name);
      }
    }
  }
});

test('Mirage Mesa welcome board collides on its two posts, not empty runoff-facing ground', () => {
  const board = world.group.getObjectByName('welcome-board');
  const { footprint, contacts } = board.userData;
  assert.equal(contacts.filter(({ w, d }) => w === 0.18 && d === 0.18).length, 2);
  const nearest = track.reduce((best, p) =>
    Math.hypot(p.x - footprint.x, p.z - footprint.z) < Math.hypot(best.x - footprint.x, best.z - footprint.z) ? p : best);
  const dx = footprint.x - nearest.x, dz = footprint.z - nearest.z;
  const offset = (world.roadHalf + 2) / Math.hypot(dx, dz);
  const x = nearest.x + dx * offset, z = nearest.z + dz * offset;
  const hits = (c) => Math.hypot(c.x - x, c.z - z) < c.r + CAR_COLLISION_RADIUS;
  assert.ok(hits(footprint), 'the old scenery envelope hit this empty patch');
  assert.ok(!contacts.flatMap(({ circles }) => circles).some(hits), 'the rendered posts and cactus do not reach it');
});

test('Mirage Mesa updates baked race-camera animation without changing collision geometry', (t) => {
  const details = world.group.getObjectByName('mesa-handplaced');
  const rotor = details.getObjectByName('windmill-rotor');
  const dust = details.getObjectByName('dust-funnel');
  const tumbleweeds = details.getObjectsByProperty('name', 'rolling-tumbleweed');
  assert.equal(tumbleweeds.length, 2);
  assert.ok(rotor.children.every((mesh) => mesh.isInstancedMesh) && rotor.children.length > 0);
  const measured = () => [rotor.rotation.z, dust.rotation.y, ...tumbleweeds.map((weed) => weed.parent.position.z)];
  const hits = structuredClone(world.colliders);
  const clock = t.mock.method(performance, 'now', () => 0);
  world.update(world.start);
  const before = measured();
  clock.mock.mockImplementation(() => 500);
  world.update(world.start);
  measured().forEach((value, i) => assert.notEqual(value, before[i]));
  assert.deepEqual(world.colliders, hits);
});

test('Mirage Mesa paints dark tyre wear and skid scuffs on the hairpin runoff', async () => {
  const operations = [];
  paintOrder = operations;
  try {
    await buildWorld(new Scene(), 'mesa');
  } finally {
    paintOrder = undefined;
  }
  const asphalt = operations.findIndex(({ color }) => color === map.palette.asphalt);
  assert.ok(asphalt > 0);
  for (const [color, count] of [['#754832', 8], ['#593b2f', 4], ['#6c4835', 4]]) {
    assert.equal(operations.slice(asphalt + 1).filter((op) => op.color === color && op.width > 0).length, count);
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
  let race;
  try {
    race = await buildWorld(new Scene(), 'interlagos');
  } finally {
    paintOrder = undefined;
  }
  const { palette } = MAPS.find(({ id }) => id === 'interlagos');
  const shoulder = operations.findIndex(({ color }) => color === palette.shoulder);
  const asphalt = operations.findIndex(({ color }) => color === palette.asphalt);
  assert.ok(asphalt > shoulder && shoulder > 0);
  const terrain = race.group.getObjectByName('terrain-surface');
  const { width } = terrain.material.map.image;
  const span = terrain.geometry.parameters.width;
  for (const color of ['#9e7651', '#97694c', '#b3a28a', '#c2a07c']) {
    const { points } = operations.slice(0, shoulder).find((op) => op.color === color);
    assert.ok(points.length >= 2 && points.every(([x, z]) =>
      x / width * span - span / 2 >= 23 && x / width * span - span / 2 <= 51
      && z / width * span - span / 2 >= 89 && z / width * span - span / 2 <= 122), color);
  }
  const outerKerbWidth = operations.find(({ color }) => color === '#efe9d8')?.width;
  assert.ok(outerKerbWidth > 0);
  const runoff = ({ color, width }) => color === '#b9ae8e' || color === '#efe9d8'
    || (color === '#c8463c' && width === outerKerbWidth);
  assert.ok(operations.some(({ color }) => color === '#b9ae8e'));
  assert.ok(operations.some((op) => op.color === '#c8463c' && runoff(op)));
  assert.ok(operations.findLastIndex(runoff) < shoulder);
});

test('Breaker Yard paints its work zones over the asphalt and animates the dock equipment', async () => {
  const operations = [];
  paintOrder = operations;
  let race;
  try {
    race = await buildWorld(new Scene(), 'breaker');
  } finally {
    paintOrder = undefined;
  }
  const { palette } = MAPS.find(({ id }) => id === 'breaker');
  const asphalt = operations.findIndex(({ color }) => color === palette.asphalt);
  assert.ok(asphalt >= 0);
  for (const text of ['RAIL', 'STACKS', 'DRY DOCK', 'HOT', 'REEFERS', 'GATE C']) {
    assert.ok(operations.findIndex((op) => op.text === text) > asphalt, text);
  }
  const dock = buildBreakerYard(race.track, race.roadHalf, []);
  const load = dock.group.getObjectByName('breaker-swing-load');
  const hook = dock.group.getObjectByName('breaker-hull-hook');
  const carrier = dock.group.getObjectByName('breaker-service-carrier');
  const sparks = dock.group.getObjectByName('breaker-welding-sparks').geometry.attributes.position;
  const firstSpark = sparks.getX(0);
  const firstLoadX = load.position.x, firstCarrierZ = carrier.position.z;
  const yard = race.group.getObjectByName('breaker-yard');
  race.group.updateMatrixWorld(true);
  for (const dx of [-6, 6]) for (const dz of [-2.2, 2.2]) {
    const x = firstLoadX + dx, z = load.position.z + dz;
    const ray = new Raycaster(new Vector3(x, 0.4, z + 1.4), new Vector3(0, 0, -1), 0, 1.5);
    assert.ok(ray.intersectObject(yard, true).length > 0, `visible crane foot at ${x}, ${z}`);
    assert.ok(race.colliders.some((c) => Math.hypot(x - c.x, z - c.z) < c.r),
      `crane foot is solid at ${x}, ${z}`);
  }
  dock.update(0.37);
  assert.notEqual(load.position.x, firstLoadX);
  assert.notEqual(hook.rotation.z, 0);
  assert.notEqual(carrier.position.z, firstCarrierZ);
  assert.equal(race.roadAt(carrier.position.x, carrier.position.z), false);
  assert.notEqual(sparks.getX(0), firstSpark);
});

test('Breaker Yard lets cars pass beside the tapered bow but collide with the ship', async () => {
  const race = await buildWorld(new Scene(), 'breaker');
  const car = new Car();
  await car.init(race);
  const driveTowardBow = (x, z) => {
    assert.equal(race.roadAt(x, z), false);
    let impacts = 0;
    car.x = x;
    car.z = z;
    car.heading = Math.PI;
    car.vx = 0;
    car.vz = 8;
    car.onImpact = () => impacts++;
    car.update(1 / 120, { steer: 0, throttle: 0, handbrake: false }, race);
    return impacts;
  };
  assert.equal(driveTowardBow(57, -28), 0, 'clear runoff ahead of the tip');
  assert.equal(driveTowardBow(61.1, -24), 0, 'clear runoff beside the taper');
  assert.equal(driveTowardBow(57, -26), 1, 'contact with the bow tip');
});

test('Breaker Yard stops every car nose before it clips the bow support', async () => {
  const race = await buildWorld(new Scene(), 'breaker');
  const foot = new Box3(new Vector3(56.1, 0.035, -25.375), new Vector3(57.9, 0.365, -24.625));
  const nose = new Vector3(), boundary = new Vector3(), ray = new Ray();
  const frontEdges = [[0.65, 0.16, 2.34], [0.92, 0.12, 2.285], [0.91, 0.105, 2.21]];
  for (const [variant, [halfWidth, height, reach]] of frontEdges.entries()) for (const angle of [0, -15, 15, -30, 30, -45, 45, -60, 60]) {
    const yaw = angle * Math.PI / 180;
    const dx = Math.sin(yaw), dz = Math.cos(yaw);
    const back = new Vector3(-dx, 0, -dz);
    const car = new Car();
    car.variant = variant;
    await car.init(race);
    car.place(57 - dx * 5, -25 - dz * 5, Math.atan2(-dx, -dz));
    car.vx = dx * 8;
    car.vz = dz * 8;
    let impacts = 0, penetration = 0;
    car.onImpact = () => impacts++;
    for (let tick = 0; tick < 100 && !impacts; tick++) {
      car.update(1 / 120, { steer: 0, throttle: 0, handbrake: false }, race);
      car.group.updateMatrixWorld(true);
      for (let u = -20; u <= 20; u++) {
        nose.set(u * halfWidth / 20, height, -reach).applyMatrix4(car.group.matrixWorld);
        if (foot.containsPoint(nose) && ray.set(nose, back).intersectBox(foot, boundary)) {
          penetration = Math.max(penetration, nose.distanceTo(boundary));
        }
      }
    }
    assert.equal(impacts, 1, `missing bow contact: variant ${variant} at ${angle}°`);
    assert.ok(penetration < 0.005, `variant ${variant} nose enters bow support by ${penetration.toFixed(3)} m at ${angle}°`);
  }
});

test('Breaker Yard stops the spare wheel at the bow post, but not at the lower foot', async () => {
  const race = await buildWorld(new Scene(), 'breaker');
  const post = new Box3(new Vector3(56.45, 0.18, -25.34), new Vector3(57.55, 1.46, -24.66));
  const point = new Vector3();
  for (const x of [57, 57.9, 58.35]) {
    const car = new Car();
    car.variant = 2;
    await car.init(race);
    car.place(x, -30, 0);
    car.vz = 8;
    const spare = car.model.children.find(part => part.position.y === 0.90 && part.position.z === -2.32);
    assert.ok(spare, 'missing Dune Runner spare wheel');
    let impacts = 0, penetration = 0;
    car.onImpact = () => impacts++;
    for (let tick = 0; tick < 100 && !impacts; tick++) {
      car.update(1 / 120, { steer: 0, throttle: 0, handbrake: false }, race);
      car.group.updateMatrixWorld(true);
      spare.traverse(part => {
        if (!part.isMesh || part.userData.isOutline) return;
        const vertices = part.geometry.getAttribute('position');
        for (let i = 0; i < vertices.count; i++) {
          point.fromBufferAttribute(vertices, i).applyMatrix4(part.matrixWorld);
          if (post.containsPoint(point)) penetration = Math.max(penetration, point.z - post.min.z);
        }
      });
    }
    assert.equal(impacts, 1);
    assert.ok(penetration < 0.005, `spare wheel enters post by ${penetration.toFixed(3)} m at x=${x}`);
    if (x !== 57) {
      const bumperGap = -25.375 - (car.z + 2.32);
      assert.ok(bumperGap < 0.1, `bow impact with a ${bumperGap.toFixed(3)} m rear bumper gap`);
    }
  }
});

test('Breaker Yard keeps the steering wheels out of the bow support when turning in the runoff', async () => {
  const race = await buildWorld(new Scene(), 'breaker');
  const foot = new Box3(new Vector3(56.1, 0.035, -25.375), new Vector3(57.9, 0.365, -24.625));
  const car = new Car();
  car.variant = 2;
  await car.init(race);
  const yaw = 108 * Math.PI / 180;
  const dx = Math.sin(yaw), dz = Math.cos(yaw), speed = 4;
  car.place(57 - dx * 4, -26.6 - dz * 4, Math.atan2(-dx, -dz));
  car.vx = dx * speed;
  car.vz = dz * speed;
  const meshes = [];
  for (const mount of car.model.userData.frontMounts) mount.traverse(part => {
    if (part.isMesh && !part.userData.isOutline) meshes.push(part);
  });
  const point = new Vector3();
  let penetration = 0;
  for (let tick = 0; tick < 115; tick++) {
    const steer = Math.abs(car.x - 57) < 3.35 ? -1 : 0;
    const throttle = Math.max(-1, Math.min(1, (speed - Math.hypot(car.vx, car.vz)) * 0.35));
    car.update(1 / 90, { steer, throttle, handbrake: false }, race);
    car.group.updateMatrixWorld(true);
    for (const mesh of meshes) {
      const vertices = mesh.geometry.getAttribute('position');
      for (let i = 0; i < vertices.count; i++) {
        point.fromBufferAttribute(vertices, i).applyMatrix4(mesh.matrixWorld);
        if (foot.containsPoint(point)) penetration = Math.max(penetration,
          Math.min(point.x - foot.min.x, foot.max.x - point.x, point.z - foot.min.z, foot.max.z - point.z));
      }
    }
  }
  assert.ok(penetration < 0.05, `wheel enters bow support by ${penetration.toFixed(3)} m while steering`);
});

test('Breaker Yard allows every car to cut across the bow runoff', async () => {
  const race = await buildWorld(new Scene(), 'breaker');
  for (const variant of [0, 1, 2]) for (const angle of [-100, -90, 90, 100]) {
    const yaw = angle * Math.PI / 180;
    const dx = Math.sin(yaw), dz = Math.cos(yaw), side = Math.sign(dx);
    const car = new Car();
    car.variant = variant;
    await car.init(race);
    car.place(57 - dx * 5, -27.1 - dz * 5, Math.atan2(-dx, -dz));
    car.vx = dx * 8;
    car.vz = dz * 8;
    let impacts = 0;
    car.onImpact = () => impacts++;
    for (let tick = 0; tick < 195 && (car.x - 57) * side < 4 && !impacts; tick++) {
      const throttle = Math.max(-1, Math.min(1, (8 - Math.hypot(car.vx, car.vz)) * 0.35));
      car.update(1 / 120, { steer: 0, throttle, handbrake: false }, race);
    }
    assert.equal(impacts, 0, `phantom bow impact: variant ${variant} at ${angle}°`);
    assert.ok((car.x - 57) * side >= 4, `car did not clear the bow: variant ${variant} at ${angle}°`);
  }
});

test('Breaker Yard leaves the approaching corner visible during a sustained shipyard drift', async () => {
  const race = await buildWorld(new Scene(), 'breaker');
  const yard = race.group.getObjectByName('breaker-yard');
  const track = race.track.slice(0, -1), n = track.length;
  race.group.updateMatrixWorld(true);
  for (let i = 0; i < n; i += 5) {
    const p = track[i], next = track[(i + 2) % n], ahead = track[(i + 24) % n];
    const yaw = Math.atan2(p.x - next.x, p.z - next.z);
    const pitch = 50 * Math.PI / 180;
    const towardCamera = new Vector3(
      Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch),
    );
    assert.equal(new Raycaster(new Vector3(ahead.x, 0.15, ahead.z), towardCamera, 0, 50)
      .intersectObject(yard, true).length, 0, `yard blocks the look-ahead at sample ${i}`);
  }

  const car = new Car();
  car.variant = 1;
  await car.init(race);
  const nearest = () => {
    let at = 0, best = Infinity;
    for (let i = 0; i < n; i++) {
      const d2 = (track[i].x - car.x) ** 2 + (track[i].z - car.z) ** 2;
      if (d2 < best) { best = d2; at = i; }
    }
    return at;
  };
  let i = nearest(), progress = 0, impacts = 0, drift = 0, longest = 0;
  car.onImpact = () => impacts++;
  for (let tick = 0; tick < 120 * 40 && progress < n; tick++) {
    const p = track[i];
    const sweeper = i >= 440 && i <= 675;
    const pace = i >= 407 && i <= 675 ? 25 : p.x < -53 && p.z > -20 ? 22 : 15;
    const target = track[(i + (sweeper ? 25 : 13)) % n];
    const error = Math.atan2(car.x - target.x, car.z - target.z) - car.heading - (sweeper ? 0.15 : 0);
    car.update(1 / 120, {
      steer: Math.max(-1, Math.min(1, Math.atan2(Math.sin(error), Math.cos(error)) * 2.4)),
      throttle: Math.max(-1, Math.min(1, (pace - car.speed) * 0.35)),
      handbrake: sweeper,
    }, race);
    assert.ok(car.onRoad, `left asphalt at (${car.x.toFixed(2)}, ${car.z.toFixed(2)})`);
    drift = sweeper && car.drifting ? drift + 1 : 0;
    longest = Math.max(longest, drift);
    const next = nearest();
    progress += (next - i + n + n / 2) % n - n / 2;
    i = next;
  }
  assert.ok(progress >= n, 'failed to complete a lap');
  assert.equal(impacts, 0);
  assert.ok(longest >= 120 * 4.5, `drift broke after ${(longest / 120).toFixed(2)} seconds`);
  console.log(`Breaker Yard: collision-free lap, ${(longest / 120).toFixed(2)} s continuous on-road drift`);
});

test('Breaker Yard frames both the hull and the road ahead along the ship slide', async () => {
  const race = await buildWorld(new Scene(), 'breaker');
  const yard = race.group.getObjectByName('breaker-yard');
  const hull = yard.getObjectByName('breaker-hull');
  const track = race.track;
  race.group.updateMatrixWorld(true);
  const baseZoom = 1.34;
  assert.deepEqual(breakerDockCamera(360, track[360], 0, baseZoom, 390 / 844), { zoom: 0, offset: 0 });
  assert.deepEqual(breakerDockCamera(740, track[740], 0, baseZoom, 390 / 844), { zoom: 0, offset: 0 });
  const views = [16 / 9, 390 / 844, 360 / 800];
  const samples = [460, 500, 547, 592, 650];
  for (const [aspect, i] of views.flatMap((aspect) => samples.map((i) => [aspect, i]))) {
    const p = track[i], ahead = track[i + 20], next = track[i + 2];
    const yaw = Math.atan2(p.x - next.x, p.z - next.z);
    const pitch = 50 * Math.PI / 180;
    const { zoom, offset: dockOffset } = breakerDockCamera(i, p, yaw, baseZoom, aspect);
    const h = 14 * (baseZoom + zoom) / 2, w = h * aspect;
    const offset = breakerDockOffset(dockOffset, w);
    const camera = new OrthographicCamera(-w, w, h, -h, 0.1, 600);
    const focus = new Vector3(
      p.x - 6.9 * Math.sin(yaw) + offset * Math.cos(yaw), 0,
      p.z - 6.9 * Math.cos(yaw) - offset * Math.sin(yaw),
    );
    camera.position.copy(focus).add(new Vector3(
      Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch),
    ).multiplyScalar(140));
    camera.lookAt(focus);
    camera.updateMatrixWorld(true);
    const road = new Vector3(ahead.x, 0, ahead.z).project(camera);
    assert.ok(Math.abs(road.x) < 1 && Math.abs(road.y) < 1, `road ahead out of frame at ${i}`);
    const ray = new Raycaster();
    let hits = 0;
    for (let x = -0.9; x < 1; x += 0.2) for (let y = -0.9; y < 1; y += 0.2) {
      ray.setFromCamera({ x, y }, camera);
      const hit = ray.intersectObject(yard, true)[0];
      if (hit?.object.parent === hull) hits++;
    }
    assert.ok(hits >= (aspect < 1 ? 4 : 9), `only ${hits}% of hull samples visible at ${i} (aspect ${aspect})`);
    const car = new Vector3(p.x, 0, p.z).project(camera);
    assert.ok(Math.abs(car.x) <= 0.5 && Math.abs(car.y) < 0.9, `car near or beyond the edge at ${i} (aspect ${aspect})`);
  }
});

test('shared biome scenery is bounded and its solid footprints clear the racing line', async () => {
  for (const { id } of MAPS.filter(({ id }) => sceneryExists(id))) {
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
  const banners = race.group.getObjectsByProperty('name', 'gantryBanner');
  assert.equal(banners.length, 2);
  assert.ok(banners.every(banner => banner.material.side === FrontSide));
  const stationName = race.group.getObjectByName('LANTERN VALLEY');
  const stationMap = stationName.children[0].material.map;
  assert.equal(stationMap.magFilter, LinearFilter);
  assert.equal(stationMap.minFilter, LinearMipmapLinearFilter);
  assert.ok(new Vector3(0, 1, 0).applyQuaternion(stationName.quaternion).x < -0.99,
    'the station lettering is upright in the westbound chase view');
  for (const [labels, faces] of [
    [['VALLEY  03 M', 'SHELF  15 M', 'RIDGE  30 M', '54 M SUMMIT', 'WOLF CROSSING'], 2],
    [['LANTERN VALLEY', 'BLUE ICE TUNNEL', 'WOLF CUT / 1897', 'SIGNAL BOX 7', 'SLEEPING WOLF'], 1],
  ]) {
    for (const label of labels) {
      const board = race.group.getObjectByName(label);
      assert.equal(board.children.length, faces, label);
      for (const face of board.children) {
        assert.equal(face.material.side, FrontSide, label);
        assert.equal(face.material.map, board.children[0].material.map, label);
      }
      if (faces === 2) {
        const normal = face => new Vector3(0, 0, 1).applyQuaternion(face.quaternion);
        assert.ok(normal(board.children[0]).dot(normal(board.children[1])) < -0.999, label);
      }
    }
  }
  for (const name of ['last-train-catenary', 'last-train-roadside', 'last-train-rock-cuts']) {
    assert.ok(race.group.getObjectByName(name).children.some(mesh => mesh.count > 0), name);
  }

  const train = race.group.getObjectByName('last-train-locomotive');
  const headlight = race.group.getObjectByName('last-train-headlight');
  const tail = race.group.getObjectByName('last-train-coach-4');
  const zones = [[-69, -79], [19, -37], [-64, -6], [37, 45], [87, -56]];
  const nearest = ([x, z]) => race.track.reduce((a, p) =>
    Math.hypot(p.x - x, p.z - z) < Math.hypot(a.x - x, a.z - z) ? p : a);
  const elevations = zones.map(near => {
    const p = nearest(near);
    return heightAt(p.x, p.z);
  });
  for (let i = 1; i < 4; i++) assert.ok(elevations[i] - elevations[i - 1] > 9);
  assert.ok(elevations[3] - heightAt(race.start.x, race.start.z) > 45);
  assert.ok(elevations[3] - elevations[4] > 30);
  assert.equal(race.group.getObjectsByProperty('name', 'last-train-tunnel').length, 2);
  assert.ok(race.group.getObjectByName('last-train-terraces').children.length);

  const rail = buildPassRail(race.track, passTerrainHeight);
  let westSamples = 0;
  for (let s = 0; s < rail.length; s += 0.5) {
    const p = rail.at(s);
    const road = race.track.some(q => Math.hypot(q.x - p.x, q.z - p.z) < race.roadHalf + 2);
    if (!road) continue;
    if (p.x < 0) westSamples++;
    assert.ok(heightAt(p.x, p.z) - p.y > 4, `rolling stock clears the road at (${p.x}, ${p.z})`);
  }
  assert.ok(westSamples > 10, 'samples include the western switchback undercut');

  for (const braking of [false, true]) {
    const start = race.track.indexOf(nearest([race.start.x, race.start.z]));
    const end = race.track.indexOf(center);
    const n = race.track.length - 1;
    let time = 0, before = race.track[start], crossed = false, samples = 0, movingNearby = 0;
    const previous = new Vector3();
    const camera = new OrthographicCamera(-38, 38, 21.4, -21.4, 0.1, 600);
    const frustum = new Frustum(), bounds = new Box3(), projection = new Matrix4();
    const cars = [train, ...[1, 2, 3, 4].map(i => race.group.getObjectByName(`last-train-coach-${i}`))];
    let hiddenSince = null, hiddenHorn = 0, heardReturn = false;
    for (let tick = 0; tick < n; tick++) {
      const i = (start + tick) % n, p = race.track[i];
      const speed = braking && p.x > 70 && p.z < -2 && p.z > -60 ? 6 : 32;
      time += Math.hypot(p.x - before.x, p.z - before.z) / speed;
      race.update({ ...p, speed, trackIndex: i }, time);
      if (!braking && !heardReturn) {
        const a = race.track[(i + n - 5) % n], b = race.track[(i + 5) % n];
        const heading = Math.atan2(a.x - b.x, a.z - b.z);
        const vx = -Math.sin(heading) * speed, vz = -Math.cos(heading) * speed;
        const x = p.x + vx * 0.3, z = p.z + vz * 0.3, y = heightAt(x, z);
        const pitch = 39 * Math.PI / 180, horizontal = 140 * Math.cos(pitch);
        camera.position.set(x + Math.sin(heading) * horizontal, y + 140 * Math.sin(pitch), z + Math.cos(heading) * horizontal);
        camera.lookAt(x, y, z);
        camera.updateMatrixWorld();
        frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
        const visible = cars.some(car => frustum.intersectsBox(bounds.setFromObject(car)));
        const mix = trainMix(race.trainSound, { ...p, groundY: heightAt(p.x, p.z), heading, vx, vz });
        if (!visible && race.trainSound.inTunnel && mix.gain > 0.07) {
          if (hiddenSince === null) { hiddenSince = time; hiddenHorn = race.trainSound.horn; }
        } else {
          heardReturn = visible && hiddenSince !== null && time - hiddenSince >= 3 && race.trainSound.horn > hiddenHorn;
          hiddenSince = null;
        }
      }
      if (tick > 0) {
        samples++;
        if (train.position.distanceTo(previous) > 0.01 && Math.hypot(train.position.x - p.x, train.position.z - p.z) < 31) movingNearby++;
      }
      if (i === end) {
        assert.ok(Math.abs(train.position.z - RAIL_Z) < 0.5);
        assert.ok(train.position.y + 3 < heightAt(center.x, center.z), 'locomotive clears the bridge deck');
        assert.ok(train.position.x < center.x && tail.position.x > center.x,
          `the train spans the crossing${braking ? ' after braking to 6 m/s' : ' at race speed'}`);
        assert.ok(race.trainSound.underBridge);
        crossed = true;
        break;
      }
      previous.copy(train.position);
      before = p;
    }
    assert.ok(crossed);
    if (!braking) assert.ok(heardReturn, 'hear the whole train off-camera for three seconds, with a horn before its return');
    assert.ok(movingNearby / samples > 0.8, 'the locomotive moves beside the racer for most of the climb');
    assert.ok(race.trainSound.horn >= 3);
  }
  race.update(race.start, 0);
  assert.ok(Math.hypot(train.position.x - race.start.x, train.position.z - race.start.z) < 25);
  assert.ok(headlight.visible);
});

test('a train behind the tunnel mouth is muffled but audible from outside the race camera', () => {
  const car = { x: 0, groundY: 8, z: 0, heading: 0, vx: 0, vz: 0 };
  const train = { x: 70, y: 10, z: -20, vx: -17, vz: 0,
    speed: 17, distance: 140, underBridge: false, inTunnel: true, horn: 1 };
  const hidden = trainMix(train, car);
  const outside = trainMix({ ...train, inTunnel: false }, car);
  assert.ok(hidden.gain > 0.06 && hidden.gain < outside.gain);
  assert.ok(hidden.cutoff < outside.cutoff && hidden.doppler > 1 && hidden.pan > 0);
  assert.ok(trainMix({ ...train, vx: 17 }, car).doppler < 1);
  assert.equal(trainMix({ ...train, x: 150 }, car).gain, 0);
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

test('Interlagos corner scenery stays beyond runoff and existing collision footprints', async () => {
  const operations = [];
  paintOrder = operations;
  let race;
  try {
    race = await buildWorld(new Scene(), 'interlagos');
  } finally {
    paintOrder = undefined;
  }
  const character = race.group.getObjectByName('interlagos-character');
  assert.equal(trackLayouts().interlagos, '7a9611ecedc2a9fa');
  assert.deepEqual(character.children.filter((model) => model.getObjectByName('Painted corner sign'))
    .map(({ name }) => name), corners.map(([label]) => label));
  for (const [variant, [label]] of corners.entries()) {
    const { x, z } = character.getObjectByName(label).position;
    const distance = (p) => Math.hypot(p.x - x, p.z - z);
    const closest = race.track.reduce((best, p, i) => distance(p) < distance(race.track[best]) ? i : best, 0);
    const [lo, hi] = cornerRange(variant);
    assert.ok(closest >= lo && closest <= hi, `${label}: sample ${closest} outside ${lo}–${hi}`);
  }
  assert.equal(character.children.filter(({ name }) => name === 'Represa fishing boat').length, 3);
  for (const [name, minimum] of [
    ['Junção hillside', 510], ['Senna photographers', 30],
    ['Senna tribute', 10], ['Lago marshal post', 15], ['Infield food stalls', 75],
    ['Infield fan bus', 20], ['Infield fan cars', 45], ['Infield fan club', 95],
    ['Infield supporters', 95], ['Infield fence banners', 25],
  ]) assert.ok(character.getObjectByName(name)?.count >= minimum, name);
  const streetHouses = character.getObjectsByProperty('name', 'Junção street house');
  assert.ok(streetHouses.length >= 12);
  const terraces = character.getObjectsByProperty('name', 'Senna terrace');
  assert.ok(terraces.length >= 3);
  assert.ok(terraces.every(({ count }) => count >= 180));
  assert.equal(chaseMarkerSites.length, corners.length);
  for (const [x, z, style] of chaseMarkerSites.flat())
    assert.ok(character.getObjectsByProperty('name', style === 0 ? 'Senna terrace' : 'Interlagos chase marker')
      .some(({ position }) => position.x === x && position.z === z), `chase marker at ${x}, ${z}`);
  assert.ok(race.group.getObjectByName('São Paulo skyline').count >= 31);
  assert.ok(character.getObjectByName('Junção retaining wall').count >= 12);
  const chunks = race.group.getObjectByName('Interlagos furniture chunks');
  assert.ok(chunks.children.length > 1);
  assert.ok(chunks.children.every(({ geometry }) => geometry.hasAttribute('color')));
  assert.equal(race.group.getObjectByName('terrain-surface').geometry.parameters.width, 330);
  assert.ok(race.group.getObjectByName('Interlagos flowering groves').children.length > 0);
  const mainStands = race.group.getObjectsByProperty('name', 'Arquibancada crowd');
  assert.equal(mainStands.length, 4);
  assert.ok(mainStands.every(({ count }) => count >= 300));
  const matrix = new Matrix4();
  const size = new Vector3();
  const center = new Vector3();
  const vertical = new Vector3();
  const terrain = race.group.getObjectByName('terrain-surface');
  const { width } = terrain.material.map.image;
  const span = terrain.geometry.parameters.width;
  const aprons = operations.filter(({ color }) => color === '#b9ae8e').map(({ points }) =>
    points.map(([x, z]) => [(x / width - 0.5) * span, (z / width - 0.5) * span]));
  assert.ok(aprons.length > 0);
  race.group.updateMatrixWorld(true);
  for (const model of character.children) {
    const frontage = ['Junção street house', 'Senna terrace', 'Interlagos chase marker'].includes(model.name);
    for (let i = 0; i < model.count; i++) {
      model.getMatrixAt(i, matrix);
      matrix.premultiply(model.matrixWorld);
      center.setFromMatrixPosition(matrix);
      size.setFromMatrixScale(matrix);
      vertical.setFromMatrixColumn(matrix, 1);
      const radius = Math.hypot(Math.hypot(matrix.elements[0], matrix.elements[2]) + Math.hypot(vertical.x, vertical.z), size.z) / 2;
      assert.ok(race.track.every((p) =>
        Math.hypot(p.x - center.x, p.z - center.z) > race.roadHalf + (frontage ? 2 : 5.5) + radius), model.name);
      if (frontage) for (const apron of aprons) {
        let crossings = 0;
        for (const [j, [x, z]] of apron.entries()) {
          const [bx, bz] = apron[(j + 1) % apron.length];
          const dx = bx - x, dz = bz - z;
          const t = Math.max(0, Math.min(1, ((center.x - x) * dx + (center.z - z) * dz) / (dx * dx + dz * dz || 1)));
          assert.ok(Math.hypot(center.x - x - t * dx, center.z - z - t * dz) > radius + 0.39, model.name);
          if ((z > center.z) !== (bz > center.z) && x + (center.z - z) * dx / dz > center.x) crossings++;
        }
        assert.equal(crossings % 2, 0, model.name);
      }
      assert.ok(race.colliders.every((p) => Math.hypot(p.x - center.x, p.z - center.z) > p.r + radius), model.name);
    }
  }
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
