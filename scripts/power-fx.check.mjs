import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { Group, Matrix4, Vector3 } from 'three';

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && !/\.[cm]?[jt]s$/.test(specifier)) {
      try { return next(`${specifier}.ts`, context); } catch { /* normal resolver below */ }
    }
    return next(specifier, context);
  },
});
const { SignatureFx, buildTunnelPortal, updateTunnelPortal, TUNNEL_MOUTH_LIFE } = await import('../src/signatureFx.ts');
const { CAR_POWERS } = await import('../src/powers.ts');
const { LightningTrail } = await import('../src/lightningFx.ts');

test('lightning afterimage anchors to the launch point and clears on expiry, teleport and reset', () => {
  const parent = new Group();
  const fx = new LightningTrail(parent);
  const gold = parent.getObjectByName('lightningGold');
  const matrix = new Matrix4();
  const firstSegment = () => {
    parent.updateWorldMatrix(true, true);
    gold.getMatrixAt(0, matrix);
    return new Vector3().setFromMatrixPosition(matrix.premultiply(parent.matrixWorld));
  };
  fx.update(1 / 60, true);
  const launch = firstSegment();
  parent.position.set(1, 0, -2);
  parent.rotation.y = 0.4;
  fx.update(1 / 60, true);
  assert.ok(firstSegment().distanceTo(launch) < 1e-5);
  fx.update(0.5, false);
  assert.equal(fx.group.visible, false, 'no electrical debris after natural expiry');
  fx.update(1 / 60, true);
  parent.position.x = 100;
  fx.update(1 / 60, false);
  assert.equal(fx.group.visible, false, 'reset cannot bridge distant positions');
  fx.update(1 / 60, true);
  for (let i = 0; i < 200; i++) {
    parent.position.z -= 0.5;
    fx.update(1 / 60, true);
  }
  assert.equal(gold.count, 120, 'sustained power reuses its fixed pool');
  fx.clear();
  assert.equal(fx.group.visible, false);
});

test('a power wake remains in world space through turns and clears on a teleport', () => {
  const parent = new Group();
  const fx = new SignatureFx(parent);
  const wake = parent.getObjectByName('powerWake');
  const matrix = new Matrix4();
  const worldPosition = () => {
    parent.updateWorldMatrix(true, true);
    wake.getMatrixAt(0, matrix);
    return new Vector3().setFromMatrixPosition(matrix.premultiply(parent.matrixWorld));
  };
  parent.position.z = -0.4;
  fx.update(1 / 30, CAR_POWERS[0], true);
  const start = worldPosition();
  parent.position.set(0.5, 0, -1);
  parent.rotation.y = 0.6;
  fx.update(1 / 30, CAR_POWERS[0], true);
  assert.ok(worldPosition().distanceTo(start) < 0.03, 'old wake must not follow the turning car');
  parent.position.x = 100;
  fx.update(1 / 30, CAR_POWERS[0], false);
  assert.equal(wake.visible, false);
});

test('power changes and resets hide every old signature; pools stay bounded', () => {
  const parent = new Group();
  const fx = new SignatureFx(parent);
  const count = fx.group.children.length;
  for (let i = 0; i < 300; i++) {
    parent.position.z -= 0.2;
    fx.update(1 / 30, CAR_POWERS[i % 3], true);
  }
  assert.equal(fx.group.children.length, count);
  assert.equal(parent.getObjectByName('powerWake').count, 80);
  fx.clear();
  assert.ok(fx.group.children.every(child => !child.visible));
});

test('both Tunnel mouth rims and shards disappear at expiry, without moving the origin', () => {
  const portal = buildTunnelPortal();
  portal.group.position.set(12, 3.5, -9);
  updateTunnelPortal(portal, TUNNEL_MOUTH_LIFE);
  assert.equal(portal.group.visible, true);
  assert.ok(portal.rim.opacity > 0);
  updateTunnelPortal(portal, 0);
  assert.equal(portal.group.visible, false);
  assert.equal(portal.rim.opacity, 0);
  assert.equal(portal.dust.opacity, 0);
  assert.deepEqual(portal.group.position.toArray(), [12, 3.5, -9]);
});
