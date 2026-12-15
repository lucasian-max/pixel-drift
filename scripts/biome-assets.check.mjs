import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';
import { Group, MeshBasicMaterial, Object3D } from 'three';
import { boardCrowdsProp, boardHitsProp, clearBoardPosition, clearTracksidePosition } from '../src/trackside.ts';
import { animateWater } from '../src/water.ts';

test('water shader uses carved-out lake radii and follows boats in world space', () => {
  const material = new MeshBasicMaterial();
  const mask = {};
  const harbour = new Group();
  harbour.position.set(2, 0, -3);
  const boat = new Object3D();
  boat.position.set(72.2, 0, -10.4);
  boat.rotation.y = Math.PI / 2;
  harbour.add(boat);
  const update = animateWater(material, mask, 216,
    [{ x: 92, z: -22, rx: 20, rz: 54 }], true, [boat]);
  const shader = { uniforms: {}, fragmentShader: '#include <map_fragment>' };
  material.onBeforeCompile(shader);

  assert.equal(shader.uniforms.waterMask.value.image, mask);
  assert.deepEqual(shader.uniforms.waterShores.value[0].toArray(), [92, -22, 18, 52.2]);
  const [x, z, sin, cos] = shader.uniforms.waterBoats.value[0].toArray();
  assert.deepEqual([x, z, sin], [74.2, -13.4, 1]);
  assert.ok(Math.abs(cos) < 1e-10);
  assert.match(shader.fragmentShader, /waterColor\(diffuseColor\.rgb, vMapUv\)/);

  boat.position.set(75, 0.1, -8);
  boat.rotation.set(0.07, 0, -0.04);
  update(1.5);
  const [movedX, movedZ, headingX, headingZ] = shader.uniforms.waterBoats.value[0].toArray();
  assert.deepEqual([movedX, movedZ, headingX, headingZ], [77, -11, 0, 1]);
  assert.equal(shader.uniforms.waterPhase.value, Math.PI / 2);
  update(7.5);
  assert.equal(shader.uniforms.waterPhase.value, Math.PI / 2);
});

const pixels = (png) => {
  const chunks = [];
  for (let offset = 8; offset < png.length;) {
    const size = png.readUInt32BE(offset);
    if (png.toString('ascii', offset + 4, offset + 8) === 'IDAT') {
      chunks.push(png.subarray(offset + 8, offset + 8 + size));
    }
    offset += size + 12;
  }
  return inflateSync(Buffer.concat(chunks));
};

test('biome sprite sheets match the generator and their stack dimensions', () => {
  const root = mkdtempSync(join(tmpdir(), 'pixel-drift-sprites-'));
  try {
    execFileSync(process.execPath, [fileURLToPath(new URL('./gen-assets.mjs', import.meta.url))], { cwd: root });
    const sheets = {
      'rock-mesa': [28, 28, 10],
      'rock-snow': [28, 28, 10],
      toro: [20, 20, 24],
      'harbor-post': [16, 16, 16],
      'slalom-pole': [12, 12, 23],
      'snow-fence': [32, 6, 17],
    };
    for (const [name, [width, depth, layers]] of Object.entries(sheets)) {
      const file = `public/sprites/${name}.png`;
      const generated = readFileSync(join(root, file));
      const committed = readFileSync(new URL(`../${file}`, import.meta.url));
      assert.equal(committed.readUInt32BE(16), width, `${name} sheet width`);
      assert.equal(committed.readUInt32BE(20), depth * layers, `${name} sheet height`);
      assert.ok(pixels(generated).equals(pixels(committed)), `${name} must match the generator`);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('trackside placement clears a rotated board, keeping clear props in place', () => {
  const board = { x: 10, z: 20, rot: Math.PI / 2, w: 4 };
  const clear = (x, z) => !boardHitsProp(board, { x, z, r: 0.8 });
  assert.equal(clear(10, 22.5), false);
  assert.deepEqual(clearTracksidePosition(10, 20, 1, 0, clear), { x: 11, z: 20 });
  assert.deepEqual(clearTracksidePosition(10, 23, 1, 0, clear), { x: 10, z: 23 });
  assert.equal(clearTracksidePosition(10, 20, 1, 0, () => false), undefined);
});

test('a board can reach the kerb when its center is clear', () => {
  const road = { x: 0, z: 0, r: 4.75 };
  const board = { x: 0, z: 6, rot: Math.PI / 2, w: 3.9 };
  assert.ok(Math.hypot(board.x - road.x, board.z - road.z) > road.r);
  assert.equal(boardHitsProp(board, road), true);
  assert.equal(boardHitsProp({ ...board, z: 7 }, road), false);
});

test('visual clearance rejects props in front of, behind, and beside the board', () => {
  const board = { x: 0, z: 0, rot: Math.PI / 2, w: 4, base: 0, top: 2.25 };
  const lantern = { x: 1.8, z: 0, r: 1, base: 0, top: 1.8 };
  assert.equal(boardHitsProp(board, lantern), false);
  assert.equal(boardCrowdsProp(board, lantern), true);
  assert.equal(boardCrowdsProp(board, { ...lantern, x: -1.8 }), true);
  assert.equal(boardCrowdsProp(board, { ...lantern, x: 0, z: 3.6 }), true);
  assert.equal(boardCrowdsProp(board, { ...lantern, x: 4 }), false);
  assert.equal(boardCrowdsProp(board, { ...lantern, x: 4, base: 2, top: 3.8 }), true);
});

test('a board can shift diagonally when both placement axes are blocked', () => {
  const clear = (x, z) => x > 1 && z > 1;
  const placed = clearBoardPosition(0, 0, 0, clear);
  assert.ok(placed && clear(placed.x, placed.z));
  assert.ok(Math.hypot(placed.x, placed.z) <= 1.5);
});
