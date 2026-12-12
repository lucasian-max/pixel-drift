/* src/ghostFx.ts — the ghost car shows its powers the way the player car does.

   A record's trace carries power marks ('blink' placements, 'power'
   firings); while the replay clock sits inside one of those windows this rig
   lights the ghost up: orbiting pearls for PEARL DRIFT, pixel lightning for
   THUNDERCLAP, a dust burst for a TUNNEL blink — plus the pulsing ground
   ring, the point light and the glowing paint the player's own car gets.
   The visuals mirror src/car.ts's updateFx() deliberately: the ghost should
   read as "me, but faster", not as a different renderer's idea of a power. */

import * as THREE from 'three';
import { CAR_POWERS } from './powers';
import { buildPowerFx, DUST, writeBolts } from './wormFx';
import type { SignatureFx } from './signatureFx';

const FLASH = 0.38;   // seconds of activation burst

export class GhostFx {
  private p: (typeof CAR_POWERS)[number];
  private light: THREE.PointLight;
  private ringMat: THREE.MeshBasicMaterial;
  private ring: THREE.Mesh;
  private arrivalMat: THREE.MeshBasicMaterial;
  private arrival: THREE.Mesh;
  private orbs: THREE.Group;
  private orbMeshes: THREE.Mesh[] = [];
  private boltMat: THREE.MeshBasicMaterial;
  private bolts: THREE.Group;
  private boltSegs: THREE.Mesh[] = [];
  private boltTimer = 0;
  private glowOn = false;
  private signature: SignatureFx;
  /** the car hull (built before the rig, so it is parent.children[0]) —
      powered ghosts snap into focus instead of whispering from behind glass */
  private bodyMats: THREE.Material[] = [];
  private bodyOn = false;

  constructor(parent: THREE.Group, variant: number) {
    this.p = CAR_POWERS[variant] ?? CAR_POWERS[0];
    const hull = parent.children[0] as THREE.Group | undefined;
    if (hull) {
      hull.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of list) if (m) this.bodyMats.push(m);
      });
    }
    // the rig the player's car wears, from wormFx: ground ring, blink arrival
    // burst, point light, pixel lightning, orbiting pearls
    const fx = buildPowerFx(parent, this.p.color);
    this.signature = fx.signature;
    this.ringMat = fx.ringMat;
    this.ring = fx.ring;
    this.arrivalMat = fx.arrivalMat;
    this.arrival = fx.arrival;
    this.light = fx.light;
    this.boltMat = fx.boltMat;
    this.bolts = fx.bolts;
    this.boltSegs = fx.boltSegs;
    this.orbs = fx.orbs;
    this.orbMeshes = fx.orbMeshes;
  }

  /** `on` = the replay clock sits in a power window; `flash` = activation seconds left. */
  clear() { this.signature.clear(); }

  update(dt: number, on: boolean, flash: number) {
    this.signature.update(dt, this.p, on);
    const t = performance.now() * 0.001;
    const f = Math.max(0, Math.min(1, flash / FLASH));
    // the hull lifts from see-through to nearly solid while the power runs:
    // the burst is the point, and 40% opacity lets it hide behind the world
    const wantBody = on || f > 0;
    if (wantBody !== this.bodyOn) {
      this.bodyOn = wantBody;
      for (const m of this.bodyMats) (m as THREE.MeshLambertMaterial).opacity = wantBody ? 0.8 : 0.4;
    }
    this.light.color.setHex(this.p.color);
    this.light.intensity = (on ? 4.6 + Math.sin(t * 34) * 1.9 : 0) + 5.0 * f;
    // a blink wears straw tones, same as the player's arrival burst
    if (this.p.blink) {
      this.ringMat.color.setHex(DUST.hot);
      this.arrivalMat.color.setHex(DUST.hot);
      this.light.color.setHex(DUST.amber);
    }
    const pulse = on ? 0.52 + Math.sin(t * 16) * 0.16 : 0;
    this.ringMat.opacity = f > 0 ? Math.max(pulse, 0.95 * f) : pulse;
    this.ring.scale.setScalar(f > 0 ? 0.5 + (1 - f) * 1.5 : on ? 1.3 + Math.sin(t * 9) * 0.14 : 1);
    const burst = this.p.blink && f > 0 ? f : 0;
    this.arrival.visible = burst > 0;
    if (burst > 0) {
      this.arrivalMat.opacity = 0.95 * burst;
      this.arrival.scale.setScalar(0.15 + (1 - burst) * 2.9);
    }
    this.bolts.visible = on && !!this.p.zap;
    this.orbs.visible = on && !!this.p.orbs;
    if (this.orbs.visible) {
      for (let i = 0; i < this.orbMeshes.length; i++) {
        const a = t * 2.2 + (i / this.orbMeshes.length) * Math.PI * 2;
        const r = 1.75 + Math.sin(t * 3 + i * 2) * 0.14;
        const orb = this.orbMeshes[i];
        orb.position.set(Math.cos(a) * r, 0.86 + Math.sin(t * 4 + i) * 0.22, Math.sin(a) * r);
        orb.rotation.set(t * 1.7 + i, t * 2.1 + i, 0);
        orb.visible = true;
      }
    }
    this.setGlow(on || f > 0);
    this.boltTimer -= dt;
    if (this.bolts.visible && this.boltTimer <= 0) {
      this.boltTimer = 0.045;
      writeBolts(this.boltSegs, t);
      this.boltMat.opacity = 0.65 + Math.random() * 0.35;
      this.boltMat.color.setHex(Math.random() > 0.35 ? 0xfff08a : 0xffe14a);
    }
    if (!on && f === 0) this.bolts.visible = false;
  }

  /** Tint the ghost body so the paint glows while the power runs. */
  private setGlow(on: boolean) {
    if (on === this.glowOn) return;
    this.glowOn = on;
    const body = this.ring.parent?.getObjectByName('body') as THREE.Mesh | undefined;
    if (!body) return;
    const mats = Array.isArray(body.material) ? body.material : [body.material];
    for (const m of mats) {
      const lm = m as THREE.MeshLambertMaterial;
      if (!lm.emissive) continue;
      lm.emissive.setHex(on ? this.p.color : 0x000000);
      lm.emissiveIntensity = on ? (this.p.zap ? 0.45 : 0.30) : 0;
    }
  }
}
