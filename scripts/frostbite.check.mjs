import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { Matrix4, Scene } from 'three';
import { layoutId } from '../src/layout-id.mjs';

registerHooks({
  resolve(specifier, context, next) {
    return next(specifier.startsWith('.') && !/\.[cm]?[jt]s$/.test(specifier)
      ? `${specifier}.ts` : specifier, context);
  },
});

const noop = () => {};
const paint = new Proxy({
  createRadialGradient: () => ({ addColorStop: noop }),
  measureText: () => ({ width: 0 }),
}, { get: (target, key) => target[key] ?? noop });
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

const { buildWorld } = await import('../src/world.ts');
const race = await buildWorld(new Scene(), 'alpine');

test('Frostbite preserves the shipped layout and colliders', () => {
  assert.equal(layoutId(race.roadHalf, race.start, race.track.map(({ x, z }) => [x, z])), '34b42c9dda0744a6');
  assert.equal(createHash('sha256').update(JSON.stringify(race.colliders)).digest('hex'),
    '04d530705681226a8ec31ea3ac957557b7e246043713795abfb8b5c215df84f6');
});

test('Frostbite dresses all six sectors outside the road and runoff', () => {
  const details = race.group.getObjectByName('frostbite-sectors');
  assert.ok(details);
  assert.deepEqual(details.children.map((sector) => sector.name),
    ['Icefall Switchbacks', 'Avalanche Shed', 'South Sweeper', 'Blue Run', 'Lodge Hairpin', 'Lake Straight']);
  let count = 0;
  for (const sector of details.children) {
    assert.ok(sector.children.length >= 4, sector.name);
    for (const prop of sector.children) {
      const { x, z } = prop.position;
      const gap = Math.min(...race.track.map((p) => Math.hypot(x - p.x, z - p.z))) - race.roadHalf;
      assert.ok(gap - prop.userData.radius >= 2.4 && gap <= 12, `${sector.name}: ${prop.name}`);
      count++;
    }
  }
  assert.equal(count, 34);
  for (const name of ['THE BIG ONE', 'DERBY BAIT', 'WEIGH IN']) {
    const prop = details.getObjectByName(name);
    assert.ok(prop);
    const gap = Math.min(...race.track.map(({ x, z }) => Math.hypot(x - prop.position.x, z - prop.position.z))) - race.roadHalf;
    assert.ok(gap >= 7 && gap <= 9, name);
  }
});

test('Frostbite derby hut signs are centered and sit in front of the eaves', () => {
  for (const name of ['DERBY BAIT', 'WEIGH IN']) {
    const hut = race.group.getObjectByName(name);
    const sign = hut.children.find((child) => child.material?.map?.isCanvasTexture);
    assert.ok(sign, name);
    assert.equal(sign.position.x, 0, name);
    assert.ok(sign.position.z > 1.07 && sign.position.z < 1.2, name);
  }
});

test('Frostbite lift, steam, skier and flag move during world updates', async () => {
  const lift = race.group.getObjectByName('frostbite-lift-chairs');
  assert.ok(lift);
  assert.ok(race.group.getObjectByName('frostbite-patrol'));
  const [chair] = lift.children;
  const skier = race.group.getObjectByName('BLUE RUN').children.find((o) => o.isGroup);
  const flag = race.group.getObjectByName('WIND GAP').children.find((o) => o.isGroup).children.at(-1);
  const steam = race.group.getObjectByName('APRES SKI').children.find((o) => o.isPoints).geometry.attributes.position;
  const fish = race.group.getObjectByName('frostbite-derby-catch');
  assert.ok(fish);
  const first = new Matrix4(), next = new Matrix4();
  const firstSkier = skier.position.clone(), firstFlag = flag.position.clone(), firstSteam = steam.getY(0);
  const firstFish = fish.position.y;
  chair.getMatrixAt(0, first);
  await new Promise((resolve) => setTimeout(resolve, 20));
  race.update(race.start);
  chair.getMatrixAt(0, next);
  assert.notEqual(first.elements[14], next.elements[14]);
  assert.notDeepEqual(skier.position, firstSkier);
  assert.notDeepEqual(flag.position, firstFlag);
  assert.notEqual(steam.getY(0), firstSteam);
  assert.notEqual(fish.position.y, firstFish);
});
