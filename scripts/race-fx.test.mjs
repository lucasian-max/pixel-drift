import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'vite';
import * as THREE from 'three';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
let TyreTrails, renderedGroundAt;
try {
  ({ TyreTrails, renderedGroundAt } = await server.ssrLoadModule('/src/raceFx.ts'));
} finally { await server.close(); }

const pose = (z = 0) => ({ x: 0, z, heading: 0, groundY: 2, trackIndex: 0, speed: 20,
  slip: 6, drifting: true, onRoad: true, onKerb: false, vx: 0, vz: -20 });
const surface = { roadAt: () => true, groundAt: () => 2 };
const visibleVertices = trails => [...trails.mesh.geometry.attributes.fxAlpha.array].filter(a => a > 0).length;

test('hill decals sample the rendered triangle, not a buried smooth-height value', () => {
  const geo = new THREE.PlaneGeometry(4, 4, 2, 2);
  // First cell's a,b,d,c heights are 0,0,1,0. A bilinear or smooth
  // approximation would miss the diagonal joining b to d.
  geo.attributes.position.setZ(1, 1);
  const ground = new THREE.Mesh(geo);
  ground.name = 'terrain-surface';
  const group = new THREE.Group(); group.add(ground);
  assert.ok(Math.abs(renderedGroundAt({ ...surface, group, groundAt: () => 0 }, pose(), -0.5, -1.5) - 0.75) < 1e-6);
  assert.ok(Math.abs(renderedGroundAt({ ...surface, group, groundAt: () => 0 }, pose(), -0.5, -0.5) - 0.25) < 1e-6);
  // Flat ground must not replace the correct bridge deck with height zero.
  ground.geometry = new THREE.PlaneGeometry(4, 4);
  assert.equal(renderedGroundAt({ ...surface, group }, pose(), 0, 0), 2);
});

test('tyre ribbons follow both rear wheels and elevated road surfaces', () => {
  const trails = new TyreTrails(surface);
  trails.update(1 / 60, pose());
  trails.update(1 / 60, pose(-0.5));
  assert.equal(visibleVertices(trails), 12);
  const xyz = trails.mesh.geometry.attributes.position.array;
  assert.ok(Math.abs(xyz[0] + 1.01) < 1e-5, 'left tyre outer edge');
  assert.ok(Math.abs(xyz[18] - 0.79) < 1e-5, 'right tyre inner edge');
  for (let i = 1; i < 36; i += 3) assert.ok(Math.abs(xyz[i] - 2.022) < 1e-5, 'trail fell under bridge');
});

test('Tunnel, a non-drifting gap and a reset never connect distant ribbons', () => {
  const trails = new TyreTrails(surface);
  trails.update(0, pose());
  trails.update(0, pose(-20));
  assert.equal(visibleVertices(trails), 0, 'Tunnel drew a line across the map');
  trails.update(0, { ...pose(-20.5), drifting: false });
  trails.update(0, pose(-21));
  assert.equal(visibleVertices(trails), 0, 'coasting gap was joined');
  trails.update(0, pose(-21.5));
  assert.equal(visibleVertices(trails), 12);
  trails.clear();
  assert.equal(visibleVertices(trails), 0);
  trails.update(0, pose(50));
  assert.equal(visibleVertices(trails), 0);
  trails.update(0, null); // the aim frame must break even a short Tunnel placement
  trails.update(0, pose(48));
  assert.equal(visibleVertices(trails), 0, 'short Tunnel placement was joined');
});

test('every ribbon corner follows a cross-slope instead of burying one edge', () => {
  const groundAt = (x, z) => 2 + x * 0.6 + z * 0.1;
  const trails = new TyreTrails({ ...surface, groundAt });
  trails.update(0, pose());
  trails.update(0, pose(-0.5));
  assert.equal(visibleVertices(trails), 12);
  const xyz = trails.mesh.geometry.attributes.position.array;
  for (let i = 0; i < 36; i += 3) {
    assert.ok(Math.abs(xyz[i + 1] - groundAt(xyz[i], xyz[i + 2]) - 0.022) < 1e-5);
  }
});

test('off-road tyres do not paint asphalt marks; old marks fade completely', () => {
  const trails = new TyreTrails({ ...surface, roadAt: x => x < 0 });
  trails.update(0, { ...pose(), onRoad: false });
  trails.update(0, { ...pose(-0.5), onRoad: false });
  assert.equal(visibleVertices(trails), 6, 'only the left tyre is on the road');
  trails.update(15, null);
  assert.equal(visibleVertices(trails), 0);
});

test('long drifts reuse a fixed geometry allocation', () => {
  const trails = new TyreTrails(surface);
  const positions = trails.mesh.geometry.attributes.position.array;
  for (let i = 0; i < 1800; i++) trails.update(1 / 60, pose(-i * 0.5));
  assert.equal(trails.mesh.geometry.attributes.position.array, positions);
  assert.equal(positions.length, 1536 * 18);
  assert.equal(visibleVertices(trails), 1536 * 6);
  assert.ok(positions.every(Number.isFinite));
});
