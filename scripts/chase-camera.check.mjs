import test from 'node:test';
import assert from 'node:assert/strict';
import { chaseLookAhead, chaseZoomOut } from '../src/chaseCamera.ts';

const point = (x, z = 0) => ({ x, z });
const straight = [point(0), point(10), point(24)];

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

test('the wide chase profile keeps the frame wide when approaching tight corners at speed', () => {
  const corner = [point(0), point(8), point(8, 14)];
  assert.ok(chaseZoomOut(corner, 0, 24, true) > chaseZoomOut(corner, 0, 0, true));
  assert.ok(chaseZoomOut(corner, 0, 24, true) > chaseZoomOut(straight, 0, 26));
});

test('the wide chase leads into a corner and stops leading at low speed', () => {
  const corner = [point(0), point(10), point(10, 30), point(0)];
  assert.deepEqual(chaseLookAhead(corner, 0, 24), point(5, 9));
  assert.deepEqual(chaseLookAhead(corner, 0, 5), point(0));
});
