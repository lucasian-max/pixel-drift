/* The ?dev=1 toolkit: on-screen telemetry, freeze + single-step, teleport
   along the circuit, and window.game.dump(). This build is for the dev
   pipeline (dev.drift.lucasian.tech, port 5181) where agents and the owner
   take the game apart; the player-facing build never sees any of it.

   Gating: the dev pipeline's vite serves with VITE_DRIFT_DEV=1 (see
   deploy/sprite-drift-dev.service), which lands in import.meta.env here; a
   player-facing bundle carries undefined and installDevKit returns null —
   no DOM, no keys, nothing. */

import type { Car } from './car';
import type { World } from './world';
import type { Input } from './input';
import type * as THREE from 'three';

/* The dev pipeline's vite (deploy/sprite-drift-dev.service) runs with
   VITE_DRIFT_DEV=1; vite injects it into import.meta.env in dev and inlines
   it at build time, so a player-facing bundle sees undefined here and the
   toolkit is a constant no-op. */
const DEV_PIPELINE = import.meta.env.VITE_DRIFT_DEV === '1';

export interface DevRaceView {
  mapId: string;
  mapName: string;
  lapTime: number;
  bestTime: number;
  laps: number;
  started: boolean;
  running: boolean;
  camYaw: number;
  viewHeight: number;
  chase: boolean;
  /** 0..1 forward position on the circuit */
  u: number;
  trackIndex: number;
}

export interface DevKit {
  frozen(): boolean;
  /** queued single-steps; a call drains the queue */
  takePending(): number;
  toggleFreeze(): void;
  queueStep(n: number): void;
  /** teleport to a lap fraction (0..1); negative wraps from the end */
  teleport(u: number): void;
  update(nowMs: number, drawCalls: number, triangles: number): void;
  dump(): Record<string, unknown>;
}

const JUMP = 0.05;   // [ and ] hop this fraction of the circuit
const STEP_MS_CAP = 50;   // frames slower than this pull the fps average down, not out

export function installDevKit(opts: {
  car: Car;
  world: World;
  input: Input;
  camera: THREE.OrthographicCamera;
  params: URLSearchParams;
  race: () => DevRaceView;
  onTeleport: (u: number) => void;
}): DevKit | null {
  if (!DEV_PIPELINE) return null;
  if (opts.params.get('dev') !== '1') return null;

  const { car, world, input, camera, race, onTeleport } = opts;

  let frozen = false;
  let pending = 0;
  let emaFrameMs = 0;
  let lastNowMs = 0;
  let lastPaint = 0;
  let drawCalls = 0;
  let triangles = 0;

  /* ---- panel ------------------------------------------------------------ */
  const style = document.createElement('style');
  style.textContent = `
#dev-kit { position: fixed; top: 0.5em; left: 0.5em; z-index: 7; pointer-events: none;
  font: 10px/1.55 ui-monospace, monospace; color: #f2eee1;
  background: rgba(12,14,18,0.78); border: 1px solid rgba(242,238,225,0.4);
  padding: 0.35em 0.6em; white-space: pre; }`;
  document.head.appendChild(style);
  const panel = document.createElement('div');
  panel.id = 'dev-kit';
  document.body.appendChild(panel);

  const r = (v: number, n = 1) => Math.round(v * 10 ** n) / 10 ** n;
  function paint() {
    const v = race();
    const state = frozen
      ? `FROZEN${pending > 0 ? ` +${pending} STEP` : ''}`
      : input.paused ? 'PAUSED' : v.running ? (v.started ? 'RUNNING' : 'AT LINE') : 'TITLE';
    panel.textContent =
      `DEV · ${v.mapName.toUpperCase()}\n` +
      `FPS ${r(emaFrameMs > 0 ? 1000 / emaFrameMs : 0)} · ${r(emaFrameMs)}MS\n` +
      `SPD ${r(car.speed)} · SLIP ${r(car.slip)}\n` +
      `DRW ${drawCalls} · TRI ${triangles}\n` +
      `LAP ${r(v.lapTime, 2)} · U ${r(v.u, 3)} · LAPS ${v.laps}\n` +
      `STATE ${state}\n` +
      `F10 FREEZE · F9 STEP · [ ] JUMP`;
  }
  paint();

  /* ---- keys --------------------------------------------------------------- */
  const typing = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
  };
  addEventListener('keydown', (e) => {
    if (typing(e)) return;
    if (e.code === 'F10') {
      e.preventDefault();
      frozen = !frozen;
      pending = 0;
    } else if (e.code === 'F9') {
      e.preventDefault();
      if (!frozen) frozen = true;
      pending += e.shiftKey ? 10 : 1;
    } else if (e.code === 'BracketLeft' || e.code === 'BracketRight') {
      e.preventDefault();
      const u = race().u + (e.code === 'BracketRight' ? JUMP : -JUMP);
      teleport(((u % 1) + 1) % 1);
    }
    paint();
  });

  /* ---- api ---------------------------------------------------------------- */
  function teleport(u: number) {
    const n = world.track.length;
    if (!n) return;
    onTeleport(((Math.round(u * n) % n) + n) % n / n);
  }

  return {
    frozen: () => frozen,
    takePending: () => { const p = pending; pending = 0; return p; },
    toggleFreeze: () => { frozen = !frozen; pending = 0; paint(); },
    queueStep: (n: number) => { if (!frozen) frozen = true; pending += Math.max(1, n | 0); paint(); },
    teleport,
    update: (nowMs: number, calls: number, tris: number) => {
      if (lastNowMs && nowMs > lastNowMs) {
        const d = Math.min(STEP_MS_CAP, nowMs - lastNowMs);
        emaFrameMs = emaFrameMs ? emaFrameMs * 0.9 + d * 0.1 : d;
      }
      lastNowMs = nowMs;
      drawCalls = calls;
      triangles = tris;
      if (nowMs - lastPaint > 150) { lastPaint = nowMs; paint(); }
    },
    dump: () => {
      const v = race();
      return {
        build: 'dev',
        map: {
          id: v.mapId, name: v.mapName,
          roadHalf: world.roadHalf, half: world.half,
          start: { ...world.start },
          trackPoints: world.track.length,
        },
        car: {
          x: r(car.x, 3), z: r(car.z, 3), heading: r(car.heading, 4),
          vx: r(car.vx, 3), vz: r(car.vz, 3),
          speed: r(car.speed, 3), slip: r(car.slip, 3),
          drifting: car.drifting, onRoad: car.onRoad, onKerb: car.onKerb,
          groundY: r(car.groundY, 3), trackIndex: v.trackIndex,
          variant: car.variant,
          power: {
            name: car.power.name, active: car.powerActive,
            time: r(car.powerTime, 2), cooldown: r(car.powerCd, 2),
          },
        },
        camera: {
          position: { x: r(camera.position.x, 2), y: r(camera.position.y, 2), z: r(camera.position.z, 2) },
          yaw: r(v.camYaw, 4), viewHeight: r(v.viewHeight, 2), chase: v.chase,
        },
        race: {
          running: v.running, started: v.started,
          lapTime: r(v.lapTime, 3), bestTime: r(v.bestTime, 3), laps: v.laps,
          paused: input.paused, frozen, pendingSteps: pending,
          u: r(v.u, 4),
        },
        perf: {
          fps: r(emaFrameMs > 0 ? 1000 / emaFrameMs : 0),
          frameMs: r(emaFrameMs, 2),
          drawCalls, triangles,
        },
      };
    },
  };
}
