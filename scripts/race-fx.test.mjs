import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'vite';
import * as THREE from 'three';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
let TyreTrails, RaceFx, renderedGroundAt;
try {
  ({ TyreTrails, RaceFx, renderedGroundAt } = await server.ssrLoadModule('/src/raceFx.ts'));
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
  assert.equal(renderedGroundAt({ ...surface, group, deckSurfaceAt: () => 6.02 }, pose(), -0.5, -1.5), 6.02);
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

test('sustained smoke stays bounded, clears immediately and never masks the road ahead', () => {
  // Canvas drawing is irrelevant to particle placement; WebGL is checked in UI.
  const original = globalThis.document;
  globalThis.document = { createElement: () => ({ getContext: () => ({ fillRect() {} }) }) };
  try {
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
    const fx = new RaceFx(scene, surface, 'coast');
    const smoke = scene.getObjectByName('race-smoke');
    const matrices = smoke.instanceMatrix.array;
    const alphas = smoke.geometry.attributes.fxAlpha.array;
    for (let i = 0; i < 240; i++) fx.update(1 / 60, pose(-i / 3), camera, true);
    assert.ok(alphas.some(a => a > 0.2), 'sustained drift must remain visibly smoky');
    assert.equal(smoke.count, 128);
    assert.equal(smoke.instanceMatrix.array, matrices, 'must reuse the instance allocation');
    const turned = { ...pose(-239 / 3), vz: 20 };
    fx.update(1 / 60, turned, camera, false);
    const matrix = new THREE.Matrix4();
    let checked = 0;
    for (let i = 0; i < alphas.length; i++) {
      smoke.getMatrixAt(i, matrix);
      if (matrix.elements[14] > turned.z + 1) {
        assert.equal(alphas[i], 0, 'old smoke hides the new direction after turning');
        checked++;
      }
    }
    assert.ok(checked > 0);
    fx.clear();
    assert.ok(alphas.every(a => a === 0), 'reset while paused must hide smoke immediately');
  } finally {
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  }
});

test('spark bursts require a fast drift and a rear tyre touching a kerb', () => {
  const originalDocument = globalThis.document, originalRandom = Math.random;
  globalThis.document = { createElement: () => ({ getContext: () => ({ fillRect() {} }) }) };
  Math.random = () => 0.2; // Always take the random burst, so absence proves the contact gate.
  try {
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
    const fx = new RaceFx(scene, { ...surface, kerbAt: x => x < 0 }, 'coast');
    const smoke = scene.getObjectByName('race-smoke');
    const amber = new THREE.Color(0xffc56d), color = new THREE.Color(), matrix = new THREE.Matrix4();
    const sparks = () => {
      const xs = [];
      for (let i = 0; i < smoke.count; i++) {
        smoke.getColorAt(i, color);
        if (smoke.geometry.attributes.fxAlpha.array[i] > 0 && color.toArray().every((v, j) => Math.abs(v - amber.toArray()[j]) < 1e-5)) {
          smoke.getMatrixAt(i, matrix);
          xs.push(matrix.elements[12]);
        }
      }
      return xs;
    };
    fx.update(1 / 60, { ...pose(), onKerb: true }, camera, true);
    assert.ok(sparks().length > 1, 'kerb contact should make a visible burst');
    assert.ok(sparks().every(x => x < 0), 'the non-contacting rear tyre sparked');
    for (const car of [pose(), { ...pose(), x: 3, onKerb: true },
      { ...pose(), onKerb: true, speed: 12 }, { ...pose(), onKerb: true, drifting: false }]) {
      fx.clear();
      fx.update(1 / 60, car, camera, true);
      assert.equal(sparks().length, 0, 'sparks escaped the kerb/fast-drift gate');
    }
    fx.clear();
    fx.update(1 / 60, { ...pose(), onKerb: true }, camera, false);
    assert.equal(sparks().length, 0, 'disabled effects still emitted sparks');
    assert.equal(smoke.count, 128, 'bursts must reuse the bounded particle pool');
  } finally {
    Math.random = originalRandom;
    if (originalDocument === undefined) delete globalThis.document;
    else globalThis.document = originalDocument;
  }
});
