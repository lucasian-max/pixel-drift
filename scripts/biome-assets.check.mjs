import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';
import { boardHitsProp, clearTracksidePosition } from '../src/trackside.ts';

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
