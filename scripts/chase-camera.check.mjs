import test from 'node:test';
import assert from 'node:assert/strict';
import { chaseZoomOut } from '../src/chaseCamera.ts';
import { tunnelViewHeight } from '../src/tunnel-aim.ts';

const point = (x, z = 0) => ({ x, z });
const straight = [point(0), point(10), point(24)];

test('the entire 80 m Tunnel aim disc fits in landscape and portrait', () => {
  const pitch = 50 * Math.PI / 180;
  for (const aspect of [16 / 9, 9 / 16]) {
    const h = tunnelViewHeight(aspect, pitch);
    assert.ok(h * aspect > 160);
    assert.ok(h > 160 * Math.sin(pitch));
  }
});

test('the chase view is wider at rest and opens gently as forward speed builds', () => {
  const parked = chaseZoomOut(straight, 0, 0);
  const cruising = chaseZoomOut(straight, 0, 17);
  const fast = chaseZoomOut(straight, 0, 26);
  assert.equal(parked, 0.22);
  assert.equal(chaseZoomOut(straight, 0, -30), parked);
  assert.ok(parked < cruising && cruising < fast);
  assert.ok(Math.abs(fast - parked - 0.07) < 1e-9);
  assert.equal(chaseZoomOut(straight, 0, 40), fast);
});

test('an upcoming corner suppresses the extra widening even before the car turns', () => {
  const corner = [point(0), point(8), point(8, 14)];
  assert.equal(chaseZoomOut(corner, 0, 26), chaseZoomOut(corner, 0, 0));
});

test('straight detection samples a fixed distance across the lap seam', () => {
  const seam = [point(8), point(21), point(21, 10), point(0), point(8)];
  assert.equal(chaseZoomOut(seam, 3, 26), chaseZoomOut(straight, 0, 26));
});
