import * as THREE from 'three';
// https-only: a clean single-scheme site is what web filters and review
// processes expect; the plain-http copy serves nothing they can use
if (location.protocol === 'http:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
  location.replace(`https://${location.host}${location.pathname}${location.search}${location.hash}`);
}

import { buildWorld, MAPS } from './world';
import { LAST_TRAIN_ID } from './lastTrain';
import { createWormAimRing } from './wormFx';
import { Music, trackForMap } from './music';
import { Car } from './car';
import { RaceFx, renderedGroundAt } from './raceFx';
import { CAR_NAMES } from './carModel';
import { carStatRows } from './carStats';
import { CAR_POWERS, powerColour } from './powers';
import { Input } from './input';
import { PixelUI } from './pixelui';
import { loadSheet, shadowPatch } from './stack';
import { Sound } from './sound';
import { account, apiFetch, clientLayouts, request } from './account';
import { localBestKey, localBestKeys, readLocalBest } from './localBest';
import { Net, gridPoint } from './net';
import { isRoomCode, makeRoomCode, readRoomInvite, roomInviteUrl } from './roomCode';
import type { LapTracePoint } from './account';
import { appendLapTracePoint, appendTunnelBlink, recordLapSample } from './lapTrace';
import { MAX_LAP_TIME_MS } from './lap-limits.mjs';
import { GhostReplay } from './ghost';
import { traceDriftCombo, driftBonusMs } from './drift';
import { Recorder } from './recorder';
import { installDevKit } from './devkit';
import { assetPath } from './assets';
import { createGamePixBridge, inviteRoomCode, type GamePixSdk } from './gamepix';
import { chaseZoomOut } from './chaseCamera';
import { breakerDockCamera, breakerDockOffset } from './breakerYard';
import { startTelemetry, trackEvent } from './telemetry';

const gamePixBuild = import.meta.env.MODE === 'gamepix';
const sdk = gamePixBuild ? (window as Window & { GamePix?: GamePixSdk }).GamePix : undefined;
const gamePix = sdk ? createGamePixBridge(sdk) : undefined;

const gameCanvas = document.getElementById('game') as HTMLCanvasElement;
const uiCanvas = document.getElementById('ui') as HTMLCanvasElement;
const bootError = document.getElementById('boot-error') as HTMLDivElement;
const onlineDialog = document.querySelector<HTMLDialogElement>('#online')!;

const BASE_HEIGHT = 360;
const MIN_CANVAS_W = 360;

/* ---- login / signup overlay (DOM; pixel-styled, CSS injected from TS) -----
   Flat dark panel, cream Silkscreen text. While hidden it is display:none,
   so it is out of the accessibility tree, holds no focus and steals no keys. */

/* Cloudflare Turnstile: an invisible-until-needed human check rendered into
 * the signup form. The site key is public by design (it identifies the
 * widget, it does not verify anything); the secret lives server-side. */
const TURNSTILE_SITEKEY = '0x4AAAAAAGWSXQab4CExjYpd';
interface TurnstileApi {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  getResponse: (id?: string) => string | undefined;
  reset: (id?: string) => void;
}
declare global {
  interface Window { turnstile?: TurnstileApi; }
}

const loginForm = (() => {
  const style = document.createElement('style');
  style.textContent = `
#login-overlay { position: fixed; inset: 0; z-index: 6; display: none;
  place-items: center; background: rgba(12,14,18,0.55);
  font-family: Silkscreen, ui-monospace, monospace; color: #f2eee1; }
#login-overlay.open { display: grid; }
#login-overlay form { width: 26em; min-width: 21rem; max-width: calc(100vw - 2em);
  padding: 1em 1em 1.1em; background: #14161a;
  border: 2px solid #f2eee1; box-shadow: 4px 4px 0 rgba(8,10,12,0.8); }
#login-overlay h2 { margin: 0 0 0.75em; font-size: 1em; font-weight: 700;
  letter-spacing: 0.3em; color: #e0513f; }
#login-overlay label { display: block; margin: 0.9em 0 0.3em; color: rgba(242,238,225,0.55); }
#login-overlay input { width: 100%; padding: 0.55em; font: inherit; color: #f2eee1;
  background: #0e1013; border: 2px solid rgba(242,238,225,0.35); caret-color: #e0513f; }
#login-overlay input:focus { outline: none; border-color: #f2eee1; }
#login-overlay button:focus-visible { outline: 2px solid #e0513f; outline-offset: 2px; }
/* an empty error line is no line: nothing reserved, nothing shifted */
#login-error { margin: 0.7em 0 0; color: #e0513f; }
#login-error:empty { display: none; }
/* the human check lives in a frame of its own: the Cloudflare iframe arrives
   light-grey and widget-sized, so the container gives it the panel's own ink,
   its own pixel border and the width the widget needs */
#login-turnstile { margin: 0.8em 0 0; }
#login-turnstile:empty { margin: 0; }
#login-turnstile > div, .login-check-fail { display: flex; align-items: center;
  justify-content: center; gap: 0.6em; padding: 0.45em;
  background: #0e1013; border: 2px solid rgba(242,238,225,0.35); }
.login-check-fail { flex-wrap: wrap; color: rgba(242,238,225,0.65); font-size: 0.72em;
  letter-spacing: 0.1em; }
.login-check-fail button { font: inherit; font-size: 1em; padding: 0.4em 0.8em;
  cursor: pointer; color: #f2eee1; background: #1c2026;
  border: 2px solid rgba(242,238,225,0.55); white-space: nowrap; }
.login-check-fail button:hover { border-color: #f2eee1; }
/* three buttons on one grid: equal cells, one line each. CREATE ACCOUNT used
   to wrap inside its own box while its neighbours sat on one line, which read
   as three differently-sized buttons rather than one row */
.login-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5em; margin-top: 0.9em; }
.login-row button { font: inherit; font-size: 0.92em; padding: 0.6em 0.2em;
  cursor: pointer; border: 2px solid #f2eee1; white-space: nowrap; }
#login-go { background: #e0513f; color: #f2eee1; }
#login-new { background: #f2eee1; color: #14161a; }
/* cancel is the whole second row: a quiet way out, not a third competing chip */
#login-cancel { grid-column: 1 / -1; background: #14161a;
  border-color: rgba(242,238,225,0.55); color: rgba(242,238,225,0.8); }`;
  document.head.appendChild(style);

  const overlay = document.createElement('div');
  overlay.id = 'login-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'false');
  overlay.setAttribute('aria-labelledby', 'login-title');
  overlay.innerHTML = `
    <form novalidate>
      <h2 id="login-title">SIGN IN</h2>
      <label for="login-user">USERNAME</label>
      <input id="login-user" autocomplete="username" spellcheck="false" maxlength="16" />
      <label for="login-pass">PASSWORD</label>
      <input id="login-pass" type="password" autocomplete="current-password" />
      <p id="login-error" aria-live="polite"></p>
      ${gamePixBuild ? '<p>New player? Create an account on the Pixel Drift website first, then sign in here.</p>' : '<div id="login-turnstile"></div>'}
      <div class="login-row">
        <button type="submit" id="login-go">SIGN IN</button>
        ${gamePixBuild ? '' : '<button type="button" id="login-new">CREATE ACCOUNT</button>'}
        <button type="button" id="login-cancel">CANCEL</button>
      </div>
    </form>`;
  document.body.appendChild(overlay);

  const form = overlay.querySelector('form')!;
  const userEl = overlay.querySelector<HTMLInputElement>('#login-user')!;
  const passEl = overlay.querySelector<HTMLInputElement>('#login-pass')!;
  const errEl = overlay.querySelector<HTMLElement>('#login-error')!;
  const turnstileEl = overlay.querySelector<HTMLElement>('#login-turnstile')!;
  const newBtn = overlay.querySelector<HTMLButtonElement>('#login-new');
  const cancelBtn = overlay.querySelector<HTMLButtonElement>('#login-cancel')!;
  const allBtns = Array.from(overlay.querySelectorAll<HTMLButtonElement>('button'));

  /* Turnstile: loaded on first open, rendered once. Tokens are one-use, so a
     failed signup resets the widget to mint a fresh one for the retry.
     A strict network can also leave the widget spinning forever, so the box is
     on a 20-second clock: no token by then and it says so, in plain words, with
     the chip that asks again. An infinite "Verifying…" explained nothing. */
  const CHECK_TIMEOUT = 20_000;
  let widgetId: string | null = null;
  let checkTimer = 0;
  let checkFailed = false;

  const clearCheckTimer = () => {
    if (checkTimer) { clearTimeout(checkTimer); checkTimer = 0; }
  };

  /** the widget's own options, so the first render and every retry agree */
  const widgetOpts = () => ({
    sitekey: TURNSTILE_SITEKEY, theme: 'dark',
    callback: () => clearCheckTimer(),
    'error-callback': () => showCheckFailed(),
    'timeout-callback': () => showCheckFailed(),
  });

  /** the check gave up: the same box now holds the words and the way back */
  function showCheckFailed() {
    if (checkFailed) return;
    checkFailed = true;
    clearCheckTimer();
    widgetId = null;
    const box = document.createElement('div');
    box.className = 'login-check-fail';
    const msg = document.createElement('span');
    msg.textContent = 'HUMAN CHECK DID NOT LOAD';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.id = 'login-retry';
    retry.textContent = 'RETRY';
    retry.addEventListener('click', () => {
      checkFailed = false;
      turnstileEl.replaceChildren();
      loadTurnstile(true);
      armCheck();
    });
    box.append(msg, retry);
    turnstileEl.replaceChildren(box);
  }

  /** start the clock: the widget has CHECK_TIMEOUT to hand over a token */
  function armCheck() {
    clearCheckTimer();
    checkTimer = window.setTimeout(() => {
      checkTimer = 0;
      if (!overlay.classList.contains('open')) return;
      if (!turnstileToken()) showCheckFailed();
    }, CHECK_TIMEOUT);
  }

  function loadTurnstile(force = false) {
    if (window.turnstile) {
      if (!widgetId) widgetId = window.turnstile.render(turnstileEl, widgetOpts());
      return;
    }
    const older = document.querySelector('script[data-turnstile]');
    if (older) {
      if (!force) return;
      older.remove();        // a blocked first load gets one more chance
    }
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.defer = true;
    s.setAttribute('data-turnstile', '');
    s.addEventListener('load', () => {
      if (window.turnstile && !widgetId && !checkFailed) {
        widgetId = window.turnstile.render(turnstileEl, widgetOpts());
      }
    });
    document.head.appendChild(s);
  }
  function turnstileToken(): string | undefined {
    return window.turnstile && widgetId !== null
      ? window.turnstile.getResponse(widgetId) || undefined
      : undefined;
  }
  function resetTurnstile() {
    if (window.turnstile && widgetId !== null) {
      window.turnstile.reset(widgetId);
      armCheck();
    }
  }

  /* match the HUD grid: 8px Silkscreen at the canvas upscale factor */
  const rescale = () => {
    overlay.style.fontSize = `${Math.max(8, (8 * innerHeight) / 360)}px`;
  };
  addEventListener('resize', rescale);

  /* the game listens on window — keep the form's keys and clicks to itself */
  /* the game listens on window — keep the form's keys and clicks to itself.
     While open, anything not aimed at the form is stopped at capture so the
     game never sees it (covers focus escaping the overlay); Escape closes. */
  addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('open')) return;
    if (overlay.contains(e.target as Node)) return;
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
  }, { capture: true });
  overlay.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
  });
  overlay.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (e.target === overlay) close();   // backdrop click cancels
  });

  let working = false;
  async function submit(mode: 'login' | 'signup') {
    if (working) return;
    errEl.textContent = '';
    if (mode === 'signup') {
      const t = turnstileToken();
      if (!t) {
        errEl.textContent = checkFailed
          ? 'human check did not load — press RETRY'
          : 'human check still running — one moment';
        return;
      }
      working = true;
      for (const b of allBtns) b.disabled = true;
      const r = await account.signup(userEl.value.trim().toLowerCase(), passEl.value, t);
      working = false;
      for (const b of allBtns) b.disabled = false;
      if (r.ok) { close(); passEl.value = ''; return; }
      errEl.textContent = r.error ?? 'something went wrong';
      resetTurnstile();   // the token was spent: mint a fresh one for the retry
      return;
    }
    working = true;
    for (const b of allBtns) b.disabled = true;
    const r = await account.login(userEl.value.trim().toLowerCase(), passEl.value);
    working = false;
    for (const b of allBtns) b.disabled = false;
    if (r.ok) { close(); passEl.value = ''; return; }
    errEl.textContent = r.error ?? 'something went wrong';
  }

  function open() {
    errEl.textContent = '';
    overlay.classList.add('open');
    rescale();
    /* a check that already gave up asks again on the next open: the player
       never has to know a timeout happened, only that it worked this time */
    const retry = checkFailed;
    checkFailed = false;
    if (retry) turnstileEl.replaceChildren();
    if (!gamePixBuild) {
      loadTurnstile(retry);
      armCheck();
    }
    /* defer: the opening click's default focus action would otherwise win */
    setTimeout(() => userEl.focus(), 0);
  }
  function close() {
    overlay.classList.remove('open');   // display:none -> no focus, no keys
    errEl.textContent = '';
    clearCheckTimer();
    (document.activeElement as HTMLElement | null)?.blur?.();
  }

  form.addEventListener('submit', (e) => { e.preventDefault(); void submit('login'); });
  newBtn?.addEventListener('click', () => void submit('signup'));
  cancelBtn.addEventListener('click', close);

  return { open, isOpen: () => overlay.classList.contains('open') };
})();


async function boot() {
  performance.mark('drift:boot');
  gamePix?.loading(0);
  let applyPlatformPause = (_paused: boolean) => {};
  gamePix?.onPauseChange((paused) => applyPlatformPause(paused));
  let gamePixReady = false;
  let switchingCircuit = false;
  let circuitCovered = false;
  let pendingHistoryCircuit: string | undefined;
  /* the shadow sheet is needed only after the world exists, but its fetch and
     decode are free to happen while the world builds */
  const shadowReady = loadSheet('/sprites/shadow.png');
  const params = new URLSearchParams(location.search);
  /* gated features: public on the server, or always on for an admin session */
  const devOn = (name: string) =>
    account.features?.[name] === true || account.user?.role === 'admin';
  let roomParam = (params.get('room') ?? '').toUpperCase();
  let joiningInvite = gamePixBuild && params.has('gpInvite');
  let badInvite = false;
  const net = new Net();
  let mySlot = 0;
  /* arrived from a circuit switch: the boot curtain is up. Drop the marker so a
     refresh lands clean, and keep the flag for the reveal below the fold */
  const covered = params.has('cover');
  const hostCar = roomParam ? params.get('hostCar') : null;
  if (covered || hostCar !== null) {
    const clean = new URL(location.href);
    clean.searchParams.delete('cover');
    clean.searchParams.delete('hostCar');
    history.replaceState(null, '', clean);
  }
  /* the curtain must never outlive the boot: a thrown build, a hang in the
     dressing bake, a half-saved live reload — the chequers come down and the
     failure is shown, not hidden behind the flag */
  const curtainDown = (why: string) => {
    uiCanvas.getContext('2d')?.clearRect(0, 0, uiCanvas.width, uiCanvas.height);
    bootError.textContent = `${why} — REFRESH`;
    bootError.style.display = 'block';
  };
  const initialBoard = fitBoards();
  gameCanvas.width = initialBoard.w;
  gameCanvas.height = initialBoard.h;
  let curtainTimer = -1;
  if (covered) {
    PixelUI.checkerField(uiCanvas);
    curtainTimer = window.setTimeout(() => curtainDown('THE CIRCUIT DID NOT COME UP'), 15000);
  }
  const renderer = new THREE.WebGLRenderer({ canvas: gameCanvas, antialias: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  const parallelShaders = renderer.extensions.has('KHR_parallel_shader_compile');
  performance.mark('drift:webgl');

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#4e7a45');
  scene.add(new THREE.AmbientLight(0xffffff, 2.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-0.6, 1.2, -0.35);
  scene.add(sun);

  const wantedMap = params.get('map');
  let mapId = MAPS.some((m) => m.id === wantedMap) ? wantedMap! : 'coast';
  let railPass = mapId === LAST_TRAIN_ID;
  const sessionReady = account.refresh(mapId);   // session + this map's leaderboard
  let world = await buildWorld(scene, mapId);
  performance.mark('drift:world');
  gamePix?.loading(75);
  scene.background = new THREE.Color(world.sky);
  let mapIndex = Math.max(0, MAPS.findIndex((m) => m.id === mapId));
  const overview = params.has('overview');
  // the gantry banner would fight the title lockup on the start screen;
  // it is shown again the moment a run begins
  const setGantryBanner = (on: boolean) => {
    world.group.traverse((o) => { if (o.name === 'gantryBanner') o.visible = on; });
  };
  setGantryBanner(false);
  // ?car=N stays for previews and probes; otherwise the player's DEFAULT CAR
  // from SETTINGS is what they start on (PEARL GT until they pick one).
  let defaultCar = 0;
  try {
    const savedCar = Number(localStorage.getItem('pixel-drift:car'));
    if (Number.isInteger(savedCar) && savedCar >= 0 && savedCar < CAR_NAMES.length) defaultCar = savedCar;
  } catch { /* private mode */ }
  const entryCar = Number(hostCar ?? params.get('car') ?? defaultCar);
  const car = await new Car().init(world);
  if (Number.isFinite(entryCar) && entryCar !== car.variant) car.setVariant(entryCar);
  scene.add(car.group);
  const aimUI = createWormAimRing(CAR_POWERS.find((p) => p.blink)?.blink ?? 22);
  scene.add(aimUI.group);
  const aimRay = new THREE.Raycaster();
  const aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const aimNdc = new THREE.Vector2();
  const aimPoint = new THREE.Vector3();
  const circuitAimSurfaces = () => railPass
    ? ['terrain-surface', 'last-train-bridge-deck'].flatMap(name => world.group.getObjectByName(name) ?? [])
    : [];
  let aimSurfaces = circuitAimSurfaces();
  const aimGroundAt = (x: number, z: number) => renderedGroundAt(world, car, x, z);
  const aimAt = (cx: number, cy: number) => {
    const r = gameCanvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    aimNdc.set(((cx - r.left) / r.width) * 2 - 1, -(((cy - r.top) / r.height) * 2 - 1));
    aimRay.setFromCamera(aimNdc, camera);
    const hit = aimSurfaces.length ? aimRay.intersectObjects(aimSurfaces, false)[0] : undefined;
    if (hit) aimPoint.copy(hit.point);
    else aimRay.ray.intersectPlane(aimPlane, aimPoint);
  };
  /** the aimed point, clamped to the power's blink radius around the car */
  const clampedAim = () => {
    const r = car.power.blink ?? 22;
    const dx = aimPoint.x - car.x, dz = aimPoint.z - car.z;
    const d = Math.hypot(dx, dz);
    if (d <= r || d === 0) return { x: aimPoint.x, z: aimPoint.z };
    return { x: car.x + (dx / d) * r, z: car.z + (dz / d) * r };
  };
  const recordingMap = () => ({
    id: mapId,
    name: MAPS[mapIndex]?.name ?? mapId,
    roadHalf: world.roadHalf,
    start: world.start,
    track: world.track,
  });
  const recorder = new Recorder(recordingMap(), {
    fps: params.get('rec') === '120' ? 120 : 60,
    fetch: gamePixBuild ? apiFetch : undefined,
    layouts: clientLayouts,
  });
  recorder.onEpisode = (ep) => {
    // every saved episode goes up, labelled complete/partial; guest laps stay local
    if (account.user && ep.player !== 'guest') {
      void recorder.uploadEpisode(ep).catch(() => { /* retry later */ });
    }
  };
  void sessionReady.then(() => {
    if (account.user) void recorder.uploadPending().catch(() => { /* offline */ });
  });

  const driver = params.has('demo') ? 'autopilot' : 'human';
  const lapInfo = () => ({
    carName: CAR_NAMES[car.variant] ?? `CAR ${car.variant + 1}`,
    variant: car.variant,
    power: car.power.name,
    driver,
    player: account.user?.username ?? 'guest',
    input: input.device,
  }) as const;

  const shadowTex = await shadowReady;
  const carShadow = shadowPatch(shadowTex, [{ x: 0, z: 0, rot: 0, scale: 1 }], 2.7);
  (carShadow.material as THREE.MeshBasicMaterial).opacity = 0.64;
  scene.add(carShadow);
  const raceFx = new RaceFx(scene, world, mapId);

  /* ---- ghost car ----------------------------------------------------------
     The map's best lap replayed as a see-through body, paced by the running
     lap clock. Gated: visible while the server makes the feature public or
     for an admin session. ?ghost=0 is the owner's kill switch, ?ghost=1
     forces it on for visual probes. */
  const ghostParam = params.get('ghost');
  const ghostAllowed = () => ghostParam !== '0' && (ghostParam === '1' || (devOn('ghost') && playerGhost));
  const ghost = new GhostReplay(scene);
  const shadowDummy = new THREE.Object3D();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 600);
  let pitch = THREE.MathUtils.degToRad(railPass ? 39 : 50);
  const CAM_DIST = 140;
  let roadViewHeight = railPass ? 30 : 14;
  let viewHeight = overview ? 96 : roadViewHeight;
  let viewTween: { from: number; to: number; t: number } | null = null;
  const tweenView = (to: number) => { viewTween = { from: viewHeight, to, t: 0 }; };
  let speedZoom = 1;
  let camYaw = 0;
  /* chase lock: on, the camera keeps settling behind the car. Armed on every
     begin(); Q/E or a drag is manual orbit and switches it off; T re-locks. */
  let chase = false;
  const focus = new THREE.Vector3(car.x, 0, car.z);
  const desired = new THREE.Vector3();

  /* the garage's studio shot is centred in the space above its info band, not
     in the whole board: the band's top edge arrives from the band itself, in
     canvas pixels. `inStudio` mirrors `garage` for the camera, which has to be
     able to run its first layout before the garage state is declared below */
  let garageBandTop = 0;
  let inStudio = false;
  function layout() {
    const aspect = uiCanvas.width / Math.max(1, uiCanvas.height);
    const h = viewHeight * speedZoom;
    /* shifting top and bottom together slides the frame down by that much in
       camera space, so the drop is negative to lift the car clear of the band */
    const drop = inStudio && garageBandTop > 0
      ? -(uiCanvas.height / 2 - garageBandTop * 0.58) * (h / Math.max(1, uiCanvas.height))
      : 0;
    camera.left = (-h * aspect) / 2;
    camera.right = (h * aspect) / 2;
    camera.top = h / 2 + drop;
    camera.bottom = -h / 2 + drop;
    camera.updateProjectionMatrix();
  }
  /* ---- integer-scale letterbox ------------------------------------------
     One canvas pixel has to land on a whole number of device pixels. At the
     old fractional 2.133x (1024x768) and 1.667x (800x600) every 1 px stroke
     alternated 2 px and 3 px, and the gantry's PIXEL DRIFT wordmark grew a
     stray line through the middle of every letter. So the board keeps a
     ~360-line canvas and the CSS scale snaps to the largest whole multiple of
     device pixels that fits, with the remainder left as page background:
     1280x720 still draws 640x360 at exactly 2x, 1024x768 becomes 512x384 at
     2x, 800x600 becomes 400x300 at 2x. MIN_CANVAS_W stops a tall window from
     trading all of its width away for scale — 720x1280 lands on 360x640 at 2x
     rather than 180x320 at 4x. */
  function boardScale() {
    const dpr = devicePixelRatio || 1;
    const devW = Math.max(1, Math.round(innerWidth * dpr));
    const devH = Math.max(1, Math.round(innerHeight * dpr));
    let s = Math.max(1, Math.round(devH / BASE_HEIGHT));
    while (s > 1 && devW / s < MIN_CANVAS_W) s--;
    return {
      s, dpr,
      w: Math.max(1, Math.floor(devW / s)),
      h: Math.max(1, Math.floor(devH / s)),
    };
  }
  /* the world and the HUD are the same board at the same whole multiple of it:
     both canvases are resized and placed here, never one without the other */
  function fitBoards() {
    const { s, dpr, w, h } = boardScale();
    const cw = (w * s) / dpr, ch = (h * s) / dpr;
    const left = Math.floor((innerWidth - cw) / 2), top = Math.floor((innerHeight - ch) / 2);
    if (uiCanvas.width !== w) uiCanvas.width = w;
    if (uiCanvas.height !== h) uiCanvas.height = h;
    for (const cv of [gameCanvas, uiCanvas]) {
      cv.style.width = `${cw}px`;
      cv.style.height = `${ch}px`;
      cv.style.left = `${left}px`;
      cv.style.top = `${top}px`;
    }
    return { w, h };
  }
  function resize() {
    const { w, h } = fitBoards();
    if (gameCanvas.width !== w || gameCanvas.height !== h) renderer.setSize(w, h, false);
    layout();
  }
  addEventListener('resize', () => {
    resize();
    ui.resize();
    if (circuitCovered) PixelUI.checkerField(uiCanvas);
  });
  resize();
  const ui = new PixelUI(uiCanvas, world.minimapPath, world.start);
  /* the constructor's resize cleared the boot curtain: repaint the field at its
     new size and arm the reveal — the first frame opens the chequers off the
     finished world */
  if (covered) { PixelUI.checkerField(uiCanvas); ui.startCovered(); window.clearTimeout(curtainTimer); }
  const sound = new Sound();   // two voices: the engine and the powers
  /* the music rides its own bus, past the master: SOUND off leaves the songs
     playing, MUSIC off leaves the car talking, and it shares the same gesture
     unlock — nothing plays until the first key or click */
  const music = new Music({ context: () => sound.context, destination: () => sound.musicBus });
  /* every map brings its own music — the vibe of the place it is — and the
     menu's house track covers a map that names none */
  const mapTrack = () => trackForMap(mapId)?.id ?? 'chibi-ninja';
  startTelemetry(() => mapId);
  const wakeAudio = () => {
    sound.wake();
    /* the music only lives inside a race: leaving the map is silence, so the
       keys unlock the context but only a running race starts the song */
    if (running && !music.playing) void music.play(mapTrack());
  };
  window.addEventListener('pointerdown', wakeAudio);
  window.addEventListener('keydown', wakeAudio);
  car.onImpact = (s: number) => {
    sound.impact(s);
    recorder.noteEvent('impact', { strength: s, x: car.x, z: car.z });
  };
  let running = false;
  let laps = 0;
  let countdownUntil = 0;
  let finished = false;
  let acc = 0;   // fixed-step carry; declared before begin so skip can clear it
  const begin = (fromRoom = false) => {
    if (switchingCircuit || running || net.roomError || (!fromRoom && roomParam && !net.connected)) return;
    // never carry a queued F/C/V/X/R press or a stored boost into a new run
    input.forget('ShiftLeft', 'ShiftRight', 'KeyF', 'KeyC', 'KeyV', 'KeyX', 'KeyR');
    input.consumeReset();
    input.paused = false;
    car.powerTime = 0;
    car.powerCd = 0;
    car.powerCharge = 0;
    car.vx = car.vz = 0;
    car.speed = 0;
    car.steerAngle = 0;
    acc = 0;
    running = true;
    trackEvent('race_start', mapId);
    gamePix?.start();
    /* the default view rides behind the car: start the lock already behind it, otherwise
       a look left over from the title or the studio angle swings in over the first second */
    chase = true;
    camYaw = car.heading;
    setGantryBanner(true);
    adminPanel = false;
    recorder.beginLap({ ...lapInfo(), launch: true });
    sound.start();
    /* the race brings the music with it: the map's own track, from silence */
    if (!music.playing) void music.play(mapTrack());
    if (roomParam && !fromRoom) {
      countdownUntil = performance.now() + 3600;
      net.startRace();
    }
  };

  const joinRoom = (code: string, { map = mapId, invite = false, hostCar }: {
    map?: string; invite?: boolean; hostCar?: number;
  } = {}) => {
    trackEvent('room_join', map);
    const url = new URL(location.href);
    url.searchParams.set('room', code.toUpperCase());
    url.searchParams.set('map', map);
    if (hostCar !== undefined) url.searchParams.set('hostCar', String(hostCar));
    if (gamePixBuild) {
      if (invite) url.searchParams.set('gpInvite', '1');
      else url.searchParams.delete('gpInvite');
    }
    location.href = url.toString();
  };
  const leaveRoom = () => {
    gamePix?.leaveRoom();
    net.disconnect();
    const url = new URL(location.href);
    url.searchParams.delete('room');
    url.searchParams.delete('gpInvite');
    location.href = url.toString();
  };
  let inviteFeedback: 'copied' | 'manual' | undefined;
  let inviteFeedbackUntil = 0;
  const copyInvite = async () => {
    const url = roomInviteUrl(new URL(location.href), roomParam, net.map);
    try {
      await navigator.clipboard.writeText(url.toString());
      inviteFeedback = 'copied';
    } catch {
      inviteFeedback = 'manual';
    }
    inviteFeedbackUntil = performance.now() / 1000 + 5;
  };
  const joinForm = onlineDialog.querySelector('form')!;
  const inviteInput = joinForm.querySelector('input')!;
  const joinStatus = joinForm.querySelector<HTMLElement>('.join-status')!;
  const joinSubmit = joinForm.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const onlineTrack = onlineDialog.querySelector('#online-track')!;
  let joinAttempt = 0;
  const showOnline = () => {
    joinAttempt++;
    joinSubmit.disabled = false;
    inviteInput.readOnly = false;
    joinStatus.textContent = '';
    joinForm.reset();
    onlineTrack.textContent = MAPS[mapIndex]?.name ?? mapId;
    onlineDialog.showModal();
  };
  onlineDialog.addEventListener('keydown', (e) => e.stopPropagation());
  onlineDialog.querySelector('#online-cancel')!.addEventListener('click', () => onlineDialog.close());
  onlineDialog.querySelector('#create-room')!.addEventListener('click', () => {
    onlineDialog.close();
    joinRoom(makeRoomCode(), { hostCar: car.variant });
  });
  joinForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (joinSubmit.disabled) return;
    const code = readRoomInvite(inviteInput.value, location.origin);
    if (!code) {
      joinStatus.textContent = 'Enter a valid 4-character code or an invite link from this site.';
      inviteInput.focus();
      return;
    }
    const attempt = ++joinAttempt;
    joinSubmit.disabled = true;
    inviteInput.readOnly = true;
    joinStatus.textContent = 'Finding room…';
    const result = await request<{ map: string; players: number; cap: number }>(`/api/rooms?room=${code}`, 'GET');
    if (!onlineDialog.open || attempt !== joinAttempt) return;
    const room = result.body;
    if (result.ok && room && MAPS.some((m) => m.id === room.map)) {
      if (room.players < room.cap) { joinRoom(code, { map: room.map }); return; }
      joinStatus.textContent = 'Room is full. Ask your friend for another invite.';
    } else {
      joinStatus.textContent = result.status === 404
        ? 'Room not found. Check the code or ask your friend to host.'
        : 'Could not reach the room. Try again.';
    }
    joinSubmit.disabled = false;
    inviteInput.readOnly = false;
    inviteInput.focus();
  });
  /* the chequer curtain closes over the circuit being left, and the navigation
     happens under it: the next page boots behind the same chequers and reveals
     from them, so a switch is cover → load → reveal, never load → cover →
     reveal */
  const reloadCircuit = (id: string) => {
    const url = new URL(location.href);
    url.searchParams.set('map', id);
    url.searchParams.set('cover', '1');
    ui.cover(() => { location.href = url.toString(); });
  };
  const goToCircuit = (id: string, fromHistory = false) => {
    if (id === mapId || switchingCircuit) return;
    if (roomParam || gamePixBuild || params.has('dev') || params.has('fast') || params.has('skip') || params.has('demo')) {
      reloadCircuit(id);
      return;
    }
    switchingCircuit = true;
    bootError.style.display = 'none';
    ui.cover(() => {
      circuitCovered = true;
      void switchCircuit(id, fromHistory);
    });
  };
  addEventListener('popstate', () => {
    const url = new URL(location.href);
    const id = url.searchParams.get('map');
    const target = MAPS.find((map) => map.id === id)?.id ?? 'coast';
    if (switchingCircuit) pendingHistoryCircuit = target;
    else goToCircuit(target, true);
  });
  /* one circuit pick for cards, arrows and digits; rooms wait for the server
     to announce the new circuit before moving any racer */
  const pickCircuit = (i: number) => {
    const m = MAPS[Math.max(0, Math.min(MAPS.length - 1, i))];
    if (!m) return;
    if (roomParam) { net.switchMap(m.id); return; }   // the room answers, no-ops and all
    if (m.id === mapId) return;
    goToCircuit(m.id);
  };
  const gotoMap = (delta: number) => pickCircuit((mapIndex + delta + MAPS.length) % MAPS.length);

  const cycleCar = (delta: number) => {
    car.setVariant(car.variant + delta);
  };

  let garage = false;
  let powerInfo = false;
  let settings = false;
  /* the full-board modal: one circuit per page so names never truncate, with
     tabs (or A/D) flipping pages and the wheel scrolling the page's rows.
     Data is fetched fresh on open; a stale copy is fine until it lands, and
     while the first answer is out the modal shows the loading dots. */
  let fullBoardOpen = false;
  let fullBoardData: Record<string, { rank: number; username: string; ms: number }[]> | null = null;
  let fullBoardLoading = false;
  let fullScroll = 0;
  let fullPage = mapIndex;
  const fullBoardMaps = () => MAPS.map((m) => ({
    id: m.id,
    name: m.name,
    rows: fullBoardData?.[m.id] ?? [],
  }));
  const scrollFullBoard = (delta: number) => {
    fullScroll = Math.max(0, Math.min(fullScroll + delta, ui.fullBoardScrollLimit(fullBoardMaps(), fullPage)));
  };
  const loadFullBoard = () => {
    fullBoardData = null;
    fullBoardLoading = true;
    void account.fetchAllBoards().then((b) => {
      fullBoardLoading = false;
      if (b) fullBoardData = b;     // null is the offline state, not empty data
    });
  };
  const openFullBoard = () => {
    if (fullBoardOpen) { fullBoardOpen = false; return; }
    if (settings) settings = false;
    if (powerInfo) powerInfo = false;
    fullBoardOpen = true;
    fullScroll = 0;
    fullPage = mapIndex;
    loadFullBoard();
  };
  /* the player's ghost preference: on until they switch it off in SETTINGS,
     remembered for the next visit. The ?ghost URL param outranks it. */
  const GHOST_KEY = 'sprite-drift:ghost';
  let playerGhost = true;
  try { playerGhost = localStorage.getItem(GHOST_KEY) !== '0'; } catch { /* private mode */ }
  /* same for the title's leaderboard panel: on until a player wants a clean title */
  const BOARD_KEY = 'pixel-drift:board';
  let boardOn = true;
  try { boardOn = localStorage.getItem(BOARD_KEY) !== '0'; } catch { /* private mode */ }
  /* lifetime numbers, one bump per completed lap: laps, lap clocks summed into
     time-on-track, and laps per car for the favourite. The key is versioned:
     everything counted before the circuit gate (fcd5601) is suspect — those
     backwards-WORMHOLE laps were never real — so @2 starts everyone clean. */
  const STATS_KEY = 'pixel-drift:stats@2';
  try { localStorage.removeItem('pixel-drift:stats'); } catch { /* private mode */ }
  let statsLaps = 0;
  let statsMs = 0;
  const carLaps: Record<string, number> = {};
  try {
    const raw = JSON.parse(localStorage.getItem(STATS_KEY) ?? 'null') as
      { laps?: number; ms?: number; cars?: Record<string, number> } | null;
    statsLaps = Number(raw?.laps) || 0;
    statsMs = Number(raw?.ms) || 0;
    for (const [k, v] of Object.entries(raw?.cars ?? {})) carLaps[k] = Number(v) || 0;
  } catch { /* private mode */ }
  /* honest lap floors: track metres (server/track-data.json) at the validator's
     top speed of 72 u/s, minus the same 0.85 mercy as the circuit gate. Any
     stored best below them predates the gate and is ignored on load */
  const LAP_FLOOR: Record<string, number> = {
    coast: 5070, alpine: 5000, sakura: 5490, mesa: 4740, interlagos: 11650, [LAST_TRAIN_ID]: 9050,
    breaker: 5110,
  };
  const localBest = (map: string) => {
    try {
      return readLocalBest(localStorage, map, clientLayouts[map], LAP_FLOOR[map] ?? 0);
    } catch { /* private mode */ }
    return 0;
  };
  let adminPanel = false;
  let adminConfirmUntil = 0;
  let adminUploadMsg = '';
  let adminUploadUntil = 0;
  let garagePad: THREE.Mesh | null = null;
  let studioGroup: THREE.Group | null = null;
  const garageHome = { x: car.x, z: car.z, heading: car.heading };
  const STUDIO = { x: 0, z: 260 };

  const setGarage = (on: boolean) => {
    if (on === garage) return;
    garage = on;
    inStudio = on;
    powerInfo = false;
    raceFx.clear();
    car.tilt.rotation.z = 0;
    car.model.rotation.x = 0;
    if (on) {
      garageHome.x = car.x;
      garageHome.z = car.z;
      garageHome.heading = car.heading;
      // a clean studio, far outside the circuit, so the car reads on its own
      scene.background = new THREE.Color('#f4efe6');
      car.x = STUDIO.x;
      car.z = STUDIO.z;
      car.heading = world.start.heading;
      car.vx = car.vz = 0;
      car.speed = 0;
      car.steerAngle = 0;
      car.powerTime = 0;
      car.powerCd = 0;
      car.powerCharge = 0;
      car.pitch = 0;
      car.groundY = 0.24;
      car.tilt.rotation.x = 0;
      car.trackIndex = 0;
      input.forget('ShiftLeft', 'ShiftRight', 'KeyF', 'KeyC', 'KeyV', 'KeyX', 'KeyR');
      input.consumeReset();
      car.group.position.set(car.x, 0.24, car.z);
      car.group.rotation.y = car.heading;
      focus.set(car.x, 0, car.z);

      studioGroup = new THREE.Group();
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(22, 64),
        new THREE.MeshBasicMaterial({ color: 0xf7f2e9, toneMapped: false }),
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(car.x, 0, car.z);
      studioGroup.add(floor);
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(4.6, 0.05, 4, 96),
        new THREE.MeshBasicMaterial({ color: 0xdfd6c5, toneMapped: false }),
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.set(car.x, 0.02, car.z);
      studioGroup.add(rim);
      scene.add(studioGroup);

      garagePad = new THREE.Mesh(
        new THREE.CylinderGeometry(3.2, 3.4, 0.24, 24),
        new THREE.MeshBasicMaterial({ color: 0x2b2d33, toneMapped: false }),
      );
      garagePad.position.set(car.x, 0.12, car.z);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.9, 0.06, 4, 32),
        new THREE.MeshBasicMaterial({ color: 0xf2eee1, toneMapped: false }),
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.25;
      garagePad.add(ring);
      scene.add(garagePad);
      tweenView(7.4);
      camYaw = 0.6;
      acc = 0;
      layout();
    } else {
      if (garagePad) {
        garagePad.traverse((o) => {
          const m = o as THREE.Mesh;
          m.geometry?.dispose();
          const mat = m.material as THREE.Material | THREE.Material[] | undefined;
          if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
          else mat?.dispose();
        });
        scene.remove(garagePad);
        garagePad = null;
      }
      scene.background = new THREE.Color(world.sky);
      if (studioGroup) {
        studioGroup.traverse((o) => {
          const m = o as THREE.Mesh;
          m.geometry?.dispose();
          const mat = m.material as THREE.Material | THREE.Material[] | undefined;
          if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
          else mat?.dispose();
        });
        scene.remove(studioGroup);
        studioGroup = null;
      }
      car.x = garageHome.x;
      car.z = garageHome.z;
      car.heading = garageHome.heading;
      car.vx = car.vz = 0;
      car.speed = 0;
      car.steerAngle = 0;
      car.powerTime = 0;
      car.powerCd = 0;
      car.powerCharge = 0;
      car.pitch = 0;
      car.groundY = 0;
      car.tilt.rotation.x = 0;
      car.trackIndex = 0;
      input.forget('ShiftLeft', 'ShiftRight', 'KeyF', 'KeyC', 'KeyV', 'KeyX', 'KeyR');
      input.consumeReset();
      car.group.position.set(car.x, 0, car.z);
      car.group.rotation.y = car.heading;
      focus.set(car.x, 0, car.z);
      camYaw = car.heading;   // leave the studio angle: back to behind the car
      acc = 0;
      tweenView(roadViewHeight);
      layout();
    }
  };

  /* ---- one action table -------------------------------------------------
     Every chip the UI draws answers to a row here, keyed by the id it pushed
     into ui.buttons. This was a chain of `else if`s, which is how a chip
     once shipped drawn, hoverable and inert: the chain had no
     case for it and nothing ever checked. A table can be checked, so
     ui.setActionTest hands the table's own test to the UI and a dev build
     throws on the first chip that draws with nothing behind it.
     Parametric ids carry `prefix`: pick-map-3 is the card for map 3. */
  interface Action { key: string; prefix?: boolean; run: (id: string) => void }
  const ACTIONS: Action[] = [
    // PLAY is the only chip that starts a race
    { key: 'solo', run: () => { begin(); fullBoardOpen = false; } },
    // the title's corner menu is the UI's own state: nothing here to switch
    { key: 'menu', run: () => ui.toggleMenu() },
    { key: 'online', run: showOnline },
    { key: 'pick-map-', prefix: true, run: (id) => {
      const i = Math.min(MAPS.length - 1, Math.max(0, Number(id.slice(9)) || 0));
      if (i !== mapIndex) pickCircuit(i);
    } },
    { key: 'prev-car', run: () => cycleCar(-1) },
    { key: 'copy-invite', run: () => void copyInvite() },
    { key: 'leave-room', run: leaveRoom },
    { key: 'next-car', run: () => cycleCar(1) },
    { key: 'power-info', run: () => { powerInfo = !powerInfo; if (powerInfo) fullBoardOpen = false; } },
    { key: 'board-all', run: () => openFullBoard() },
    { key: 'fullboard-close', run: () => { fullBoardOpen = false; } },
    // the panels' way out of OFFLINE: forget the sticky verdict, ask again
    { key: 'retry', run: () => {
      account.rearm();
      void account.refresh(mapId);
      if (fullBoardOpen) loadFullBoard();
    } },
    { key: 'fb-map-', prefix: true, run: (id) => {
      fullPage = Math.min(MAPS.length - 1, Math.max(0, Number(id.slice(7)) || 0));
      fullScroll = 0;
    } },
    { key: 'settings', run: () => {
      settings = !settings;
      ui.settingsKeys = false;   // a fresh open is the main page, not the keys page
      if (settings) { powerInfo = false; fullBoardOpen = false; }
    } },
    // the settings modal's second page: the keybindings reference
    { key: 'setting-keys', run: () => { ui.settingsKeys = !ui.settingsKeys; } },
    { key: 'setting-sound', run: () => sound.toggleMute() },
    // the music's own switch, beside the sound's: same row pattern, two buses
    { key: 'setting-music', run: () => music.toggle() },
    { key: 'setting-ghost', run: () => {
      playerGhost = !playerGhost;
      ghost.resetEffects();
      try { localStorage.setItem(GHOST_KEY, playerGhost ? '1' : '0'); } catch { /* private mode */ }
    } },
    { key: 'setting-board', run: () => {
      boardOn = !boardOn;
      try { localStorage.setItem(BOARD_KEY, boardOn ? '1' : '0'); } catch { /* private mode */ }
    } },
    // point at the next real car and take it out for a spin on the spot
    { key: 'setting-car', run: () => {
      defaultCar = (defaultCar + 1) % CAR_NAMES.length;
      car.setVariant(defaultCar);
      try { localStorage.setItem('pixel-drift:car', String(defaultCar)); } catch { /* private mode */ }
    } },
    // wipes local bests for each map's current layout
    { key: 'setting-reset', run: () => {
      try {
        for (const map of MAPS) {
          for (const key of localBestKeys(map.id, clientLayouts[map.id])) localStorage.removeItem(key);
        }
      } catch { /* private mode */ }
      bestTime = 0;
      note('BESTS CLEARED');
    } },
    { key: 'garage', run: () => setGarage(true) },
    { key: 'garage-back', run: () => setGarage(false) },
    { key: 'login', run: () => loginForm.open() },
    { key: 'logout', run: () => void account.logout() },
    { key: 'admin', run: () => {
      adminPanel = true;
      adminConfirmUntil = 0;
      void account.refresh(mapId);
    } },
    { key: 'admin-close', run: () => {
      adminPanel = false;
      adminConfirmUntil = 0;
    } },
    { key: 'admin-dashboard', run: () => window.open('/dashboard.html', '_blank', 'noopener') },
    { key: 'admin-upload', run: () => {
      const started = performance.now() / 1000;
      adminUploadMsg = 'UPLOADING…';
      adminUploadUntil = started + 20;
      void recorder.upload()
        .then((r) => {
          adminUploadMsg = `SENT ${r.episodes} EPISODES`;
          adminUploadUntil = performance.now() / 1000 + 5;
        })
        .catch(() => {
          adminUploadMsg = 'UPLOAD FAILED';
          adminUploadUntil = performance.now() / 1000 + 5;
        });
    } },
    { key: 'admin-clear', run: () => {
      const now = performance.now() / 1000;
      if (now < adminConfirmUntil) {
        adminConfirmUntil = 0;
        void account.adminClearMap(mapId).then((r) => {
          if (!r.ok) warn(r.error ?? 'CLEAR FAILED');
        });
      } else {
        adminConfirmUntil = now + 3;
      }
    } },
    { key: 'admin-del-', prefix: true, run: (id) => {
      const i = Number(id.slice('admin-del-'.length));
      const name = account.times[i]?.username;
      if (name) {
        void account.adminDeleteTime(mapId, name).then((r) => {
          if (!r.ok) warn(r.error ?? 'DELETE FAILED');
        });
      }
    } },
  ];
  const answers = (id: string) => ACTIONS.some((a) => (a.prefix ? id.startsWith(a.key) : id === a.key));
  ui.onAction = (id) => {
    const hit = ACTIONS.find((a) => (a.prefix ? id.startsWith(a.key) : id === a.key));
    hit?.run(id);
  };
  /* dev builds: a chip that draws but answers to nothing throws where it draws */
  if (import.meta.env.DEV) ui.setActionTest(answers);

  const input = new Input();
  applyPlatformPause = (paused) => {
    input.clear();
    sound.setPlatformMuted(paused);
  };
  if (gamePix) {
    applyPlatformPause(gamePix.paused);
    for (const event of ['keydown', 'pointerdown', 'pointerup', 'pointermove', 'click', 'wheel']) {
      addEventListener(event, (e) => {
        if (gamePixReady && !gamePix.paused) return;
        e.preventDefault();
        e.stopImmediatePropagation();
      }, { capture: true, passive: false });
    }
  }
  if (!gamePix && (params.has('skip') || params.has('demo'))) begin();

  // keep the title board fresh (and recover from a transient API restart)
  const refreshBoard = () => {
    if (!running && !loginForm.isOpen()) void account.refresh(mapId);
  };
  addEventListener('focus', refreshBoard);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshBoard();
  });

  let invitePointer: number | undefined;
  addEventListener('pointerdown', (e) => {
    if (switchingCircuit || loginForm.isOpen() || onlineDialog.open) return;
    const hit = ui.hit(e.clientX, e.clientY);
    if (!hit) return;
    if (running) {                 // mid-race the only wired chip is the menu
      if (hit === 'menu') backToTitle();
      return;
    }
    if (fullBoardOpen && e.pointerType === 'touch' && (hit === 'fullboard-close' || hit.startsWith('fb-map-'))) return;
    if (hit === 'copy-invite' && e.pointerType !== 'mouse') {
      if (e.isPrimary) invitePointer = e.pointerId;
      return;
    }
    if (hit === 'online') e.preventDefault();
    ui.onAction?.(hit);   // only the PLAY button starts a race
  });
  addEventListener('pointerup', (e) => {
    if (e.pointerId !== invitePointer) return;
    invitePointer = undefined;
    if (!running && !loginForm.isOpen() && !onlineDialog.open && ui.hit(e.clientX, e.clientY) === 'copy-invite') {
      ui.onAction?.('copy-invite');
    }
  });
  addEventListener('pointercancel', (e) => {
    if (e.pointerId === invitePointer) invitePointer = undefined;
  });
  addEventListener('keydown', (e) => {
    if (switchingCircuit) return;
    if (loginForm.isOpen() || onlineDialog.open) return;
    /* session keys are single-shot: key auto-repeat would storm them */
    const fresh = !e.repeat;
    /* pause is handled here rather than in Input so a held key cannot toggle it on
       every repeat and the wrap is checked before the state flips: Esc closes the
       wrap, P pauses it, and a pause already on outranks the wrap either way */
    if (fresh && (e.code === 'Escape' || e.code === 'KeyP')) {
      if (e.code === 'Escape' && car.aiming && !input.paused) { car.cancelAim(); return; }
      if (running || input.paused) {
        input.paused = !input.paused;
        /* the pause panel is the one place the music steps back: a duck,
           not a stop, so the title's company keeps playing under it */
        if (input.paused) music.duck(); else music.unduck();
        return;
      }
    }
    /* the pause panel's own two keys: R re-arms the run on the start line and M
       leaves it, the same paths the race keys already use. Nothing else reaches
       the race while it is held — a paused game that still answers keys is not
       paused */
    if (input.paused) {
      if (fresh && e.code === 'KeyR') { restartRun(); return; }
      if (fresh && e.code === 'KeyM') { backToTitle(); return; }
      return;
    }
    if (car.aiming && fresh) {
      if (e.code === 'Enter') { placeWormhole(); return; }
      return;   // while the wrap is open, other session keys wait
    }
    if (fresh && e.code === 'KeyJ' && !running && !roomParam && !garage && !fullBoardOpen && !settings && !powerInfo) {
      e.preventDefault();
      showOnline();
      return;
    }
    if (fresh && e.code === 'KeyM') { backToTitle(); return; }
    if (fresh && e.code === 'KeyC' && !started && !input.paused) { switchCarAtLine(); return; }
    if (fresh && e.code === 'KeyT' && running && !garage && !input.paused) {
      // T is the camera switch both ways: free the view, or lock it back behind
      // the car on the spot (a re-lock that swings in over a second reads broken)
      chase = !chase;
      if (chase) camYaw = car.heading;
      return;
    }
    if (!running && garage) {
      if (e.code === 'Enter') { setGarage(false); return; }
      if (e.code === 'ArrowUp') { cycleCar(1); return; }
      if (e.code === 'ArrowDown') { cycleCar(-1); return; }
      return;
    }
    /* Shift starts the race the same way it fires every power: the theme key
       is the one key the whole game answers to */
    if (!running && (e.code === 'Space' || e.code === 'Enter' || e.code === 'ShiftLeft' || e.code === 'ShiftRight')) { begin(); return; }
    if (!running) {
      if (e.code === 'ArrowLeft') { gotoMap(-1); return; }
      if (e.code === 'ArrowRight') { gotoMap(1); return; }
      // number keys jump straight to a circuit, matching the on-screen tabs
      if (e.code.startsWith('Digit')) {
        const n = Number(e.code.slice(5));
        if (n >= 1 && n <= MAPS.length) { pickCircuit(n - 1); return; }
      }
      if (e.code === 'ArrowUp') { cycleCar(1); return; }
      if (e.code === 'ArrowDown') { cycleCar(-1); return; }
    }
  });

  /** confirm an aimed TUNNEL placement and stamp the lap trace */
  const placeWormhole = () => {
    if (!car.aiming) return;
    const a = clampedAim();
    const departure: LapTracePoint = {
      x: +car.x.toFixed(2), z: +car.z.toFixed(2), h: +car.heading.toFixed(2), s: +car.slip.toFixed(2),
      t: Math.round(lapTime * 1000),
    };
    if (car.confirmAim(world, a.x, a.z)) {
      net.markBlink();
      sound.powerLand();   // the snap, once the placement is committed
      recorder.markPower();
      recorder.noteEvent('power');
      appendTunnelBlink(lapTrace, departure, {
        x: +car.x.toFixed(2), z: +car.z.toFixed(2), h: +car.heading.toFixed(2), s: +car.slip.toFixed(2),
        t: departure.t,
      });
    }
  };

  // drag to orbit (or click to place while the wrap is open)
  let dragging = false, lastX = 0;
  gameCanvas.addEventListener('pointerdown', (e) => {
    if (fullBoardOpen) return;
    if (car.aiming) {
      if (ui.hit(e.clientX, e.clientY) === 'menu') { car.cancelAim(); backToTitle(); return; }
      aimAt(e.clientX, e.clientY);
      placeWormhole();
      e.stopPropagation();
      return;
    }
    dragging = true; lastX = e.clientX;
    gameCanvas.setPointerCapture(e.pointerId);
  });
  gameCanvas.addEventListener('pointerup', () => { dragging = false; });
  gameCanvas.addEventListener('pointermove', (e) => {
    if (car.aiming) { aimAt(e.clientX, e.clientY); return; }
    if (!dragging) return;
    chase = false;   // a drag is manual orbit
    camYaw -= (e.clientX - lastX) * 0.008;
    lastX = e.clientX;
  });
  const boardTapSlop = 8;
  let boardTouch: { id: number; x: number; startY: number; y: number; moved: boolean } | undefined;
  gameCanvas.addEventListener('touchstart', (e) => {
    if (!fullBoardOpen || loginForm.isOpen() || onlineDialog.open || e.touches.length !== 1) {
      boardTouch = undefined;
      return;
    }
    const touch = e.touches[0];
    boardTouch = { id: touch.identifier, x: touch.clientX, startY: touch.clientY, y: touch.clientY, moved: false };
  }, { passive: true });
  gameCanvas.addEventListener('touchmove', (e) => {
    if (!fullBoardOpen || !boardTouch || e.touches.length !== 1) return;
    const touch = e.touches[0];
    if (touch.identifier !== boardTouch.id) return;
    if (!boardTouch.moved && Math.hypot(touch.clientX - boardTouch.x, touch.clientY - boardTouch.startY) < boardTapSlop) return;
    boardTouch.moved = true;
    e.preventDefault();
    const step = 16;
    const rows = Math.trunc((boardTouch.y - touch.clientY) / step);
    if (rows) {
      scrollFullBoard(rows);
      boardTouch.y -= rows * step;
    }
  }, { passive: false });
  gameCanvas.addEventListener('touchend', (e) => {
    const start = boardTouch;
    boardTouch = undefined;
    if (!start || start.moved || !fullBoardOpen || loginForm.isOpen() || onlineDialog.open) return;
    const touch = e.changedTouches[0];
    if (!touch || touch.identifier !== start.id ||
        Math.hypot(touch.clientX - start.x, touch.clientY - start.startY) >= boardTapSlop) return;
    const hit = ui.hit(start.x, start.startY);
    if ((hit === 'fullboard-close' || hit?.startsWith('fb-map-')) && hit === ui.hit(touch.clientX, touch.clientY)) {
      ui.onAction?.(hit);
    }
  });
  gameCanvas.addEventListener('touchcancel', () => { boardTouch = undefined; });
  let track = world.track;
  let nearest = 0, progress = 0, lapTime = 0, started = false;
  let prevU = 0;
  let bestKey = localBestKey(mapId, clientLayouts[mapId]);
  let bestTime = localBest(mapId);

  /* ---- lap trace -----------------------------------------------------------
     Samples are kept for the on-screen replay and the local trace API; the
     server validates the trace (server/anticheat.mjs) before the board takes
     the lap. */
  let lapTrace: LapTracePoint[] = [];
  let lastTrace: LapTracePoint[] = [];
  let warning = '';
  let warningUntil = 0;
  let notice = '';
  let noticeUntil = 0;
  const warn = (text: string, sec = 2.8) => {
    warning = text;
    warningUntil = performance.now() / 1000 + sec;
  };
  const note = (text: string, sec = 2.6) => {
    notice = text;
    noticeUntil = performance.now() / 1000 + sec;
  };
  let lapBar: { ms: number; pb: boolean; delta: number | null; driftMs: number } | null = null;
  let lapBarUntil = 0;
  const showLapBar = (lap: NonNullable<typeof lapBar>) => {
    lapBar = lap;
    lapBarUntil = performance.now() / 1000 + 4;
  };
  // laps that never reached the board (offline, redeploy, expired session)
  // are kept client-side and sent again here
  const flushLaps = () => {
    void account.flushPending().then((late) => {
      if (late > 0) note(`${late} LAP${late === 1 ? '' : 'S'} SAVED LATE`);
    });
  };
  const resetTrace = () => {
    lapTrace = [];
  };

  let startIdx = 0;
  const nearestIndex = (x: number, z: number) => {
    let best = 0, bd = Infinity;
    for (let i = 0; i < track.length; i++) {
      const d = (track[i].x - x) ** 2 + (track[i].z - z) ** 2;
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  };
  /** Local search keeps a figure-eight from flipping to the other lobe. */
  const nearestIndexNear = (x: number, z: number, guess: number) => {
    const n = track.length;
    let best = guess, bd = Infinity;
    for (let k = -60; k <= 60; k++) {
      const i = ((guess + k) % n + n) % n;
      const d = (track[i].x - x) ** 2 + (track[i].z - z) ** 2;
      if (d < bd) { bd = d; best = i; }
    }
    return bd > 30 * 30 ? nearestIndex(x, z) : best;
  };
  startIdx = nearestIndex(world.start.x, world.start.z);
  nearest = startIdx;
  prevU = ((nearestIndex(car.x, car.z) - startIdx + track.length) % track.length) / track.length;

  const resetRaceLocal = () => {
    car.reset(world);
    if (roomParam) {
      const p = gridPoint(world.start, mySlot);
      car.place(p.x, p.z, world.start.heading, railPass ? world.groundAt?.(p.x, p.z, world.start.heading) : 0);
      lapBar = null;
    }
    finished = false;
    countdownUntil = 0;
    world.clearSkid();
    raceFx.clear();
    progress = 0;
    lapTime = 0;
    started = false;
    laps = 0;
    resetTrace();
    warning = '';
    warningUntil = 0;
    notice = '';
    noticeUntil = 0;
    nearest = nearestIndex(car.x, car.z);
    prevU = ((nearest - startIdx + track.length) % track.length) / track.length;
  };

  async function switchCircuit(id: string, fromHistory: boolean) {
    let next;
    try {
      next = await buildWorld(scene, id);
      if (parallelShaders) await renderer.compileAsync(next.group, camera, scene);
    } catch (error) {
      next?.dispose();
      console.error(error);
      if (fromHistory && pendingHistoryCircuit === undefined) history.replaceState(null, '', circuitUrl(mapId));
      bootError.textContent = 'COULD NOT LOAD CIRCUIT — TRY AGAIN';
      bootError.style.display = 'block';
      finishCircuitSwitch();
      return;
    }
    if (garage) setGarage(false);
    if (running) backToTitle();
    const previous = world;
    world = next;
    mapId = id;
    railPass = mapId === LAST_TRAIN_ID;
    aimSurfaces = circuitAimSurfaces();
    pitch = THREE.MathUtils.degToRad(railPass ? 39 : 50);
    roadViewHeight = railPass ? 30 : 14;
    mapIndex = MAPS.findIndex((map) => map.id === id);
    track = world.track;
    raceFx.setCircuit(world, mapId);
    startIdx = nearestIndex(world.start.x, world.start.z);
    resetRaceLocal();
    setGantryBanner(false);
    scene.background = new THREE.Color(world.sky);
    // Keep the outgoing materials alive until the next world has acquired their programs.
    previous.group.visible = false;
    retiredWorld = previous;
    bestKey = localBestKey(mapId, clientLayouts[mapId]);
    bestTime = localBest(mapId);
    recorder.setMap(recordingMap());
    lastTrace = [];
    lapBar = null;
    ghost.resetEffects();
    adminPanel = settings = powerInfo = fullBoardOpen = false;
    boardTouch = undefined;
    fullPage = mapIndex;
    input.clear();
    acc = 0;
    chase = false;
    camYaw = 0;
    viewTween = null;
    viewHeight = overview ? 96 : roadViewHeight;
    focus.set(car.x, 0, car.z);
    layout();
    ui.setCircuit(world.minimapPath, world.start);
    if (!fromHistory && pendingHistoryCircuit === undefined) history.pushState(null, '', circuitUrl(mapId));
    void account.refresh(mapId);
    finishCircuitSwitch();
  }

  function finishCircuitSwitch() {
    ui.startCovered();
    circuitCovered = switchingCircuit = false;
    const pending = pendingHistoryCircuit;
    pendingHistoryCircuit = undefined;
    if (pending !== undefined) goToCircuit(pending, true);
  }

  function circuitUrl(id: string) {
    const url = new URL(location.href);
    url.searchParams.set('map', id);
    return url;
  }

  net.onWelcome = (slot) => {
    if (net.map !== mapId) {
      const url = new URL(location.href);
      url.searchParams.set('map', net.map);
      if (joiningInvite) net.disconnect();
      location.replace(url.toString());
      return;
    }
    if (joiningInvite) {
      joiningInvite = false;
      const url = new URL(location.href);
      url.searchParams.delete('gpInvite');
      history.replaceState(null, '', url);
    }
    mySlot = slot;
    if (garage) setGarage(false);
    resetRaceLocal();
    finished = net.finished;
    if (finished && !running) begin(true);
  };
  net.onFinish = () => { finished = true; warning = ''; };
  net.onLapAccepted = (lap) => showLapBar({ ...lap, driftMs: 0 });
  /* the room moved its circuit: every racer rebuilds on it. The URL follows, so
     the rejoin takes the room's new circuit instead of the one being left. */
  net.onMap = (map) => { if (map !== mapId) goToCircuit(map); };
  net.onRematch = () => resetRaceLocal();
  net.onStart = (ms) => {
    if (garage) setGarage(false);
    if (!running) begin(true);
    input.paused = false;
    resetRaceLocal();
    countdownUntil = performance.now() + Math.max(0, ms);
  };
  if (gamePix) net.onRoomChange = () => {
    if (net.connected) gamePix.updateRoom(net.room, net.count < net.cap && (!net.racing || net.finished));
  };
  net.onDisconnect = () => {
    gamePix?.leaveRoom();
    lapBar = null;
    finished = false;
    countdownUntil = 0;
  };
  const connectRoom = () => {
    if (isRoomCode(roomParam)) net.connect(roomParam, scene, world.start, mapId, joiningInvite);
  };
  if (!gamePix) connectRoom();
  addEventListener('pagehide', () => {
    gamePix?.leaveRoom();
    net.disconnect();
  });

  /* C before the lap timer starts: swap cars without leaving the map. The
     open launch episode is closed and reopened so a recording never labels
     one car as another. */
  const switchCarAtLine = () => {
    if (running && !started) {
      recorder.noteEvent('car', { x: car.x, z: car.z });
      recorder.endLap(0, false);
    }
    cycleCar(1);
    if (running && !started) recorder.beginLap({ ...lapInfo(), launch: true });
  };

  /* R on the pause panel: the reset the race key runs, then straight back to the
     lights — the car goes to the start line, the lap clock and the lap count
     zero, and the pause lifts, because restarting is a thing you do to drive */
  const restartRun = () => {
    net.resetRace();
    recorder.noteEvent('reset');
    recorder.endLap(0, false);
    resetRaceLocal();
    recorder.beginLap({ ...lapInfo(), launch: true });
    input.consumeReset();   // the key that fired this must not fire again
    input.forget('ShiftLeft', 'ShiftRight', 'KeyF', 'KeyR');
    input.paused = false;
    acc = 0;
  };

  /* M at any time: abandon the run mid-lap or not and go back to the title. */
  const backToTitle = () => {
    if (garage) setGarage(false);
    if (!running && !started) return;   // already parked on the title
    if (!net.finished) net.resetRace(gamePixBuild);
    recorder.noteEvent('menu');
    recorder.endLap(0, false);           // the lap in progress is a partial
    resetRaceLocal();
    running = false;
    setGantryBanner(false);             // the title lockup owns the gantry again
    adminPanel = false;
    input.paused = false;
    input.look = 0;                     // a held look key would drag the title view
    chase = false;
    acc = 0;
    input.forget('ShiftLeft', 'ShiftRight', 'KeyF', 'KeyC', 'KeyV', 'KeyX', 'KeyR');
    /* leaving the map is silence: the song went with the race, so it stops
       here and does not come back until the next one begins */
    music.stop();
    tweenView(overview ? 96 : roadViewHeight);
    void account.refresh(mapId);        // fresh board, like boot
  };

  const autopilot = () => {
    const n = track.length;
    const ahead = 40 + Math.round(Math.abs(car.speed) * 2.2);
    const target = track[(nearest + ahead) % n];
    const dx = target.x - car.x, dz = target.z - car.z;
    const want = Math.atan2(-dx, -dz);
    let err = want - car.heading;
    err = Math.atan2(Math.sin(err), Math.cos(err));
    const sharp = Math.abs(err) > 0.55;
    return {
      steer: THREE.MathUtils.clamp(err * 2.4, -1, 1),
      throttle: sharp ? 0.55 : 1,
      handbrake: Math.abs(err) > 0.85 && Math.abs(car.speed) > 14,
    };
  };

  // dev hook: fast-forward the autopilot so screenshots show a real driving state
  const fast = Number(params.get('fast') || 0);
  if (fast > 0) {
    let ft = 0;
    for (let i = 0; i < fast * 120; i++) {
      nearest = nearestIndex(car.x, car.z);
      car.update(1 / 120, params.has('demo') ? autopilot() : { throttle: 1, steer: 0, handbrake: false }, world);
      const at = nearestIndex(car.x, car.z);
      let d = at - nearest;
      if (d > track.length / 2) d -= track.length;
      if (d < -track.length / 2) d += track.length;
      progress += d / track.length;
      nearest = at;
      ft += 1 / 120;
      if (progress >= 1) {
        progress -= 1;
        laps++;
        console.log(`SIM lap ${laps}: ${ft.toFixed(2)}s best ${Math.min(bestTime || 1e9, ft).toFixed(2)}`);
        ft = 0;
      }
    }
    lapTime = ft;
  }
  let last = performance.now() / 1000;
  let retiredWorld: typeof world | undefined;
  const STEP = 1 / 120;

  /* ---- ?dev=1 toolkit ------------------------------------------------------
     Inert unless this bundle came from the dev pipeline's vite (DRIFT_DEV=1,
     port 5181): installDevKit checks the baked gate and the URL param and
     returns null for every player-facing build, leaving the hooks below
     no-ops. */
  const teleportDev = (u: number) => {
    const n = track.length;
    // u is the lap fraction dump() reports: 0 is the start line, measured
    // from startIdx, not the track array's own indexing
    const idx = ((startIdx + Math.round(u * n)) % n + n) % n;
    const a = track[idx], b = track[(idx + 1) % n];
    if (!a || !b) return;
    const heading = Math.atan2(-(b.x - a.x), -(b.z - a.z));
    car.place(a.x, a.z, heading, world.groundAt ? world.groundAt(a.x, a.z, heading, idx) : 0);
    car.trackIndex = idx;
    nearest = idx;   // the progress accumulator restarts here: no free dIdx jump
    prevU = ((idx - startIdx + n) % n) / n;
    progress = 0;
    resetTrace();
    acc = 0;
  };
  const devkit = installDevKit({
    car, world, input, camera, params,
    race: () => ({
      mapId,
      mapName: MAPS[mapIndex]?.name ?? mapId,
      lapTime, bestTime, laps, started, running,
      camYaw, viewHeight, chase,
      u: ((car.trackIndex - startIdx + track.length) % track.length) / track.length,
      trackIndex: car.trackIndex,
    }),
    onTeleport: teleportDev,
  });

  const frame = () => {
    requestAnimationFrame(frame);
    if (circuitCovered) return;
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, now - last);
    last = now;
    if (gamePix?.paused) return;
    /* dev freeze: the sim stands still while the render keeps running, and a
       queued step lets exactly that many 1/120 ticks through */
    const devFrozen = devkit?.frozen() ?? false;
    const devPending = devFrozen ? (devkit?.takePending() ?? 0) : 0;

    const countdown = Math.max(0, (countdownUntil - performance.now()) / 1000);
    const raceHeld = countdown > 0 || finished;
    const controls = !running || raceHeld ? { throttle: 0, steer: 0, handbrake: false }
      : params.has('demo') ? autopilot() : input.read();
    /* chase lock: settle camYaw behind the car (car forward is
       (-sin h, -cos h), so the camera yaw matches the heading), shortest way
       round; Q/E takes over as manual look and drops the lock */
    if (chase && input.look !== 0) chase = false;
    const raceChase = chase && running && !garage && !overview;
    if (raceChase) {
      let d = car.heading - camYaw;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      // soft when parked, tighter the faster the car goes
      const rate = 1.7 + 3.1 * Math.min(1, Math.abs(car.speed) / 24);
      camYaw += d * (1 - Math.exp(-dt * rate));
    }
    camYaw += input.look * dt * 1.8;
    if (input.zoom !== 0) {
      if (fullBoardOpen) {
        scrollFullBoard(Math.round(input.zoom / 0.0015) * 2);
      } else {
        viewTween = null;   // the wheel wins over the garage transition
        viewHeight = THREE.MathUtils.clamp(viewHeight * (1 + input.zoom), 13, 40);
        layout();
      }
      input.zoom = 0;
    }
    if (viewTween) {
      viewTween.t = Math.min(1, viewTween.t + dt / 0.45);
      const k = 1 - Math.pow(1 - viewTween.t, 3);
      viewHeight = viewTween.from + (viewTween.to - viewTween.from) * k;
      layout();
      if (viewTween.t >= 1) viewTween = null;
    }

    if (!input.paused && (!devFrozen || devPending > 0)) {
      if (garage) {
        car.group.rotation.y += dt * 0.65;
        car.group.position.set(car.x, 0.24, car.z);
      } else if (raceHeld) {
        acc = 0;
        input.forget('ShiftLeft', 'ShiftRight', 'KeyF');
        if (input.consumeReset()) restartRun();
      } else if (car.aiming) {
        /* the wrap is open: the sim freezes while the aim disc tracks the pointer */
        input.forget('ShiftLeft', 'ShiftRight', 'KeyF', 'KeyV', 'KeyX', 'KeyR');
        aimUI.place(car.x, car.z, car.heading, railPass ? aimGroundAt(car.x, car.z) : undefined);
        aimUI.marker(aimPoint.x, aimPoint.z, aimPoint.y, railPass ? aimGroundAt : undefined);
        aimUI.show(true);
      } else {
        aimUI.show(false);
        acc += dt;
        let steps = 0;
        const stepCap = devFrozen ? devPending : 6;
        /* a room's opponents are bodies, not ghosts: the local car is pushed out
           of every remote car after each step, against the same smoothed pose
           the minimap draws. One list a frame, so the push cannot lag a packet. */
        const bodies = roomParam ? net.remoteBodies() : [];
        while (acc >= STEP && steps++ < stepCap) {
          car.update(STEP, controls, world);
          if (bodies.length) car.separate(bodies);
          acc -= STEP;
          const ti = car.trackIndex;
          const tp = track[ti] ?? track[0];
          recorder.tick(STEP, car, controls, {
            progress: ((ti - startIdx + track.length) % track.length) / track.length,
            trackDist: Math.hypot(car.x - tp.x, car.z - tp.z),
            timed: started && !devFrozen,
          });
        }
        if (devFrozen) acc = 0;   // a stepped frame leaves no remainder behind
        if ((input.consumeKey('ShiftLeft') || input.consumeKey('ShiftRight') || input.consumeKey('KeyF')) && running) {
          const fired = car.activatePower(world);
          if (fired) sound.power(car.power.name);   // every power has a voice
          if (fired && !car.power.aim) {
            recorder.markPower();
            recorder.noteEvent('power');
            const t = Math.round(lapTime * 1000);
            if (started && t <= MAX_LAP_TIME_MS) {
              // WORMHOLE lands the car instantly: mark the placement frame so
              // the server can tell an aimed placement from a forged teleport
              const mark = car.power.blink ? 'blink' : 'power';
              appendLapTracePoint(lapTrace, { x: +car.x.toFixed(2), z: +car.z.toFixed(2), h: +car.heading.toFixed(2), s: +car.slip.toFixed(2), t, e: mark });
            }
          }
        }
        if (input.consumeKey('KeyV')) {
          // silent by design: nothing on screen mentions the recorder
          recorder.setEnabled(!recorder.on);
        }
        if (input.consumeKey('KeyL') && !running && !garage) openFullBoard();
        if (fullBoardOpen && !running) {
          // A/D flip the full board's pages while it's up on the title screen
          if (input.consumeKey('KeyA')) { fullPage = (fullPage - 1 + MAPS.length) % MAPS.length; fullScroll = 0; }
          if (input.consumeKey('KeyD')) { fullPage = (fullPage + 1) % MAPS.length; fullScroll = 0; }
        }
        if (input.consumeKey('KeyX')) {
          void recorder.download()
            .then((n) => console.log(`runs exported: ${n} laps`))
            .catch(() => console.warn('run export failed'));
        }
        if (input.consumeReset()) {
          net.resetRace();
          recorder.noteEvent('reset');
          recorder.endLap(0, false);
          resetRaceLocal();
          recorder.beginLap({ ...lapInfo(), launch: true });
        }
      }
    }

    if (!account.user || account.user.role !== 'admin') adminPanel = false;
    const idx = nearestIndexNear(car.x, car.z, nearest);
    const np = track[idx];
    const trackDist = Math.hypot(car.x - np.x, car.z - np.z);
    car.onKerb = car.onRoad && trackDist > world.roadHalf - 1.0;
    const u = ((idx - startIdx + track.length) % track.length) / track.length;
    // signed forward travel along the circuit: a legit lap accrues ~1.0 by
    // the time it crosses the line; a WORMHOLE aimed backwards past the line
    // takes out what it wants to hand back, and the 0.85 below refuses it
    let dIdx = idx - nearest;
    if (dIdx > track.length / 2) dIdx -= track.length;
    if (dIdx < -(track.length / 2)) dIdx += track.length;
    // an index jump whose shortest way round exceeds the search window
    // (nearestIndexNear's +-60) is a discontinuity: the wrap would only guess
    // its sign, and a backwards cut across the circuit would book as forward
    // travel. Continuous motion keeps the signed bookkeeping; a discontinuity
    // books nothing and can never complete a lap on its own frame
    const continuous = Math.abs(dIdx) <= 60;
    if (continuous) progress += dIdx / track.length;
    // a lap is one full forward circuit: the server always rejected a
    // backwards-placement "lap", and now the client does not hand it a PB,
    // the lap bar or the lifetime stats either
    const crossed = continuous && started && prevU > 0.8 && u < 0.2 && progress > 0.85;
    prevU = u;
    nearest = idx;
    car.trackIndex = idx;
    if (!started && running && !raceHeld && (roomParam ? Math.abs(car.speed) > 1 : Math.hypot(car.x - world.start.x, car.z - world.start.z) > 5)) {
      started = true;
      resetTrace();
      lapTrace.push({ x: car.x, z: car.z, t: 0, h: car.heading, s: +car.slip.toFixed(2) });
    }
    if (started && !raceHeld && !car.aiming && !input.paused && !devFrozen) {
      lapTime += dt;
      recorder.beginLap(lapInfo());
    }

    // samples the replay trace; the server validates it on submit
    if (started && !raceHeld && !input.paused && !devFrozen) {
      recordLapSample(lapTrace, Math.round(lapTime * 1000), car.x, car.z, car.heading, car.slip);
    }

    if (crossed && !finished && countdown <= 0 && running) {
      const ms = Math.round(lapTime * 1000);
      appendLapTracePoint(lapTrace, { x: car.x, z: car.z, t: ms, h: car.heading, s: +car.slip.toFixed(2) });
      lastTrace = lapTrace.slice();
      /* the drift combo at the line, replayed from the same samples the server
         checks: the slide buys time off the lap clock, and the lap bar, the
         local best and the board all agree because every side runs the same
         rule on the same trace */
      const bonusMs = driftBonusMs(traceDriftCombo(lapTrace, CAR_POWERS[car.variant]));
      const lapMs = Math.max(0, ms - bonusMs);
      const lapSec = lapMs / 1000;
      if (!roomParam) showLapBar({
        ms: lapMs,
        pb: bestTime === 0 || lapSec < bestTime,
        delta: bestTime > 0 ? Math.round((lapSec - bestTime) * 1000) : null,
        driftMs: bonusMs,
      });
      if (!roomParam && (bestTime === 0 || lapSec < bestTime)) {
        bestTime = lapSec;
        try { localStorage.setItem(bestKey, String(bestTime)); } catch { /* private mode */ }
      }
      const trace = lapTrace.slice();
      const info = lapInfo();
      // the lap's input activity rides along for the server's bot gate: a lap
      // driven with no steering at all is not a human lap
      const proof = recorder.lapProof();
      // `ms` posts raw — the anticheat judges the clock the trace kept; the
      // server replays the combo and discounts the same bonus itself
      if (!roomParam) void account.submitLap(ms, trace, mapId, { car: info.carName, variant: info.variant, proof, driftBonusMs: bonusMs }).then((r) => {
        if (!account.user) warn('SIGN IN TO SAVE LAPS', 2.2);
        else if (!r.ok) warn(r.error ?? 'LAP NOT SAVED');
        else if (r.rank) note(`LAP SAVED · RANK ${r.rank}`);
        else if (r.improved) note('LAP SAVED');
        else note('LAP SAVED · BEST KEPT');
        if (r.ok) flushLaps();   // an older lap may still be waiting
      });
      net.sendLap(ms, laps + 1, true);
      laps++;
      console.log(`lap ${laps} ${(ms / 1000).toFixed(2)}s`);
      lapTime = 0;
      progress -= 1;
      resetTrace();
      recorder.endLap(ms, true);
      recorder.beginLap(lapInfo());
      // lifetime stats: one lap, its clock, one tick for the car that drove it
      statsLaps++; statsMs += ms;
      const carName = CAR_NAMES[car.variant] ?? 'PEARL GT';
      carLaps[carName] = (carLaps[carName] ?? 0) + 1;
      try { localStorage.setItem(STATS_KEY, JSON.stringify({ laps: statsLaps, ms: statsMs, cars: carLaps })); }
      catch { /* private mode */ }
    }
    net.update(dt, {
      x: car.x, z: car.z, heading: car.heading, speed: car.speed, u, lap: laps,
      variant: car.variant, groundY: car.groundY,
    });
    world.update(running && !overview && !garage ? car : undefined,
      railPass ? (running ? lapTime : (now % 52) + 9) : undefined);

    if (!input.paused && !devFrozen) {
      // Break the tyre ribbon while aiming, including placements shorter than 4m.
      raceFx.update(car.aiming ? 0 : dt, car, camera, running && !overview && !garage && !raceHeld && !car.aiming);
    }

    const chaseZoom = raceChase ? chaseZoomOut(track, idx, car.onRoad ? car.speed : 0) : 0;
    const baseZoom = 1 + Math.min(0.14, Math.abs(car.speed) * 0.0048) + chaseZoom;
    const dockFrame = raceChase && mapId === 'breaker'
      ? breakerDockCamera(idx, car, camYaw, baseZoom, uiCanvas.width / Math.max(1, uiCanvas.height)) : undefined;
    const wantZoom = baseZoom + (dockFrame?.zoom ?? 0);
    speedZoom += (wantZoom - speedZoom) * (1 - Math.exp(-dt * 2.5));
    layout();
    const dockOffset = breakerDockOffset(dockFrame?.offset ?? 0, camera.right);

    const cameraGround = railPass && !garage
      ? renderedGroundAt(world, car, car.x + car.vx * 0.3, car.z + car.vz * 0.3)
      : car.groundY;
    desired.set(
      overview ? 0 : car.x + car.vx * 0.3 + Math.cos(camYaw) * dockOffset,
      overview ? 0 : cameraGround * (railPass ? 1 : 0.7),
      overview ? 0 : car.z + car.vz * 0.3 - Math.sin(camYaw) * dockOffset,
    );
    focus.lerp(desired, 1 - Math.exp(-dt * 7));
    const cx = Math.sin(camYaw) * Math.cos(pitch) * CAM_DIST;
    const cz = Math.cos(camYaw) * Math.cos(pitch) * CAM_DIST;
    camera.position.set(focus.x + cx, Math.sin(pitch) * CAM_DIST + (railPass && !overview && !garage ? focus.y : 0), focus.z + cz);
    camera.lookAt(focus.x, focus.y, focus.z);

    shadowDummy.position.set(car.x + 0.1, car.groundY + 0.016, car.z + 0.12);
    shadowDummy.rotation.set(0, car.heading, 0);
    shadowDummy.scale.set(1, 1, 1.65);
    shadowDummy.updateMatrix();
    carShadow.setMatrixAt(0, shadowDummy.matrix);
    carShadow.instanceMatrix.needsUpdate = true;

    /* the ghost rides the same lap clock: no clock, no ghost */
    const ghostLap = !roomParam && account.map === mapId ? account.ghost : null;
    const ghostShown = !!ghostLap && ghostAllowed()
      && running && started && !input.paused && !garage && !car.aiming;
    /* lines recorded before traces carried headings still need a true nose:
       the circuit's tangent where the ghost sits, never a hairpin chord */
    const ghostTangent = (x: number, z: number): number | null => {
      const i = nearestIndexNear(x, z, nearest);
      const a = track[i], b = track[(i + 1) % track.length];
      if (!a || !b) return null;
      return Math.atan2(-(b.x - a.x), -(b.z - a.z));
    };
    ghost.update(ghostShown ? ghostLap : null, lapTime * 1000, dt, ghostTangent, world.groundAt);

    renderer.render(scene, camera);
    retiredWorld?.dispose();
    retiredWorld = undefined;
    devkit?.update(now * 1000, renderer.info.render.calls, renderer.info.render.triangles);
    ui.draw({
      car, lapTime: started ? lapTime : 0, bestTime, started: running,
      paused: input.paused, laps: net.connected ? net.myLap : laps,
      altitude: railPass ? Math.round(car.groundY) : undefined,
      room: roomParam || undefined, racers: net.count, roomCap: net.cap,
      roomPeers: roomParam && !running ? net.peerNames() : undefined,
      roomError: roomParam && !isRoomCode(roomParam) ? 'INVALID ROOM CODE' : net.full ? 'ROOM IS FULL'
        : net.reconnecting ? 'CONNECTION LOST · RETRYING' : undefined,
      inviteFeedback: now < inviteFeedbackUntil ? inviteFeedback : undefined,
      connected: net.connected, roomFull: net.full,
      roomStatus: net.roomError || (badInvite ? 'BAD INVITE' : undefined),
      gamePixRoom: !!gamePix,
      place: net.place, toast: net.notice && now < net.noticeUntil ? net.notice : undefined,
      remoteCars: roomParam ? net.remoteBodies() : undefined,
      countdown, finished, results: net.finalStandings,
      lapsToFinish: net.lapsToFinish, winner: net.winner?.name,
      atLine: running && !started,
      camLocked: chase,
      aiming: car.aiming,
      maps: MAPS.map((m) => ({ id: m.id, name: m.name })),
      carNames: CAR_NAMES,
      carStatRows: carStatRows(car.variant),
      power: {
        name: car.power.name,
        active: car.powerActive,
        ready: car.powerReady,
        cd: car.powerCd,
        time: car.powerTime,
        duration: car.power.duration,
        cooldown: car.power.cooldown,
        color: powerColour(car.variant),
        charge: car.power.exitBoost ? Math.min(1, car.powerCharge / 40) : undefined,
      },
      warning: warning && now < warningUntil ? warning : undefined,
      notice: notice && now < noticeUntil ? notice : undefined,
      lapBar: devOn('lapbar') && lapBar && now < lapBarUntil && started
        ? { ...lapBar, a: Math.max(0, Math.min(1, (lapBarUntil - now) / 0.5)) }
        : undefined,
      /* the live PB chip's two numbers: how far round the lap the car is, and —
         for the beat after the line — the gap the lap bar carries, so the chip
         can settle on the final number whether or not that bar's gate is on */
      lapProgress: started ? progress : 0,
      lapDelta: lapBar && now < lapBarUntil ? lapBar.delta : undefined,
      offTrack: started && trackDist > world.roadHalf + 1.2,
      mapIndex,
      mapName: MAPS[mapIndex]?.name,
      account,
      adminPanel: adminPanel && account.user?.role === 'admin',
      adminDashboard: !gamePixBuild,
      adminConfirm: now / 1000 < adminConfirmUntil,
      adminUpload: now / 1000 < adminUploadUntil ? adminUploadMsg : undefined,
      garage,
      settings,
      settingsRows: [
        { name: 'sound', label: 'SOUND', on: !sound.muted },
        { name: 'music', label: 'MUSIC', on: music.enabled },
        { name: 'ghost', label: 'GHOST CAR', on: ghostAllowed() },
        { name: 'board', label: 'LEADERBOARD', on: boardOn },
        { name: 'car', label: 'DEFAULT CAR', on: true, value: CAR_NAMES[defaultCar] ?? 'PEARL GT' },
      ],
      stats: (() => {
        // the board is the source of truth: a signed-in player's bests are
        // the anticheat-validated times off their account, not whatever the
        // browser still has in local storage. Signed out (or a map they
        // never submitted): fall back to the local lap records.
        const maps = MAPS.map((m) => {
          const server = account.bests?.[m.id];
          const local = localBest(m.id);
          return { map: m.id.toUpperCase(), best: server != null ? server / 1000 : local };
        });
        const bests = maps.filter((m) => m.best > 0).map((m) => m.best);
        const fav = Object.entries(carLaps).sort((a, b) => b[1] - a[1])[0];
        return {
          maps,
          pbAvg: bests.length ? bests.reduce((a, b) => a + b) / bests.length : 0,
          laps: statsLaps,
          driveMs: statsMs,
          favCar: fav?.[0] ?? '—',
        };
      })(),
      board: boardOn,
      fullBoard: fullBoardOpen ? {
        maps: fullBoardMaps(),
        scroll: fullScroll,
        page: fullPage,
        offline: account.offline,
        loading: fullBoardLoading,
        me: (account.user?.username ?? '').toUpperCase(),
      } : undefined,
      powerInfo,
      powerBlurb: car.power.blurb,
      powerEffect: car.power.effect,
      powerDuration: car.power.duration,
      powerCooldown: car.power.cooldown,
    }, now);
    garageBandTop = ui.garageBandTop;
    /* off the map the car is silent too: no idle murmur under the title, the
       same silent treatment a pause gets */
    sound.update(car, controls.throttle, input.paused || devFrozen || !running, world.trainSound);
  };
  if (gamePix) {
    await gamePix.loaded();
    const applyInvite = (invite: unknown, atStartup = false) => {
      const code = inviteRoomCode(invite);
      if (!code) { badInvite = true; return; }
      badInvite = false;
      if (!atStartup) {
        if (code !== roomParam || net.roomError) joinRoom(code, { invite: true });
        return;
      }
      roomParam = code;
      joiningInvite = true;
      const url = new URL(location.href);
      url.searchParams.set('room', code);
      url.searchParams.set('gpInvite', '1');
      url.searchParams.set('gpHandled', '1');
      history.replaceState(null, '', url);
    };
    if (!joiningInvite && !params.has('gpHandled') && gamePix.invite != null) applyInvite(gamePix.invite, true);
    gamePix.onInvite((invite) => applyInvite(invite));
    connectRoom();
    gamePixReady = true;
    if (params.has('skip') || params.has('demo')) begin();
  }
  document.getElementById('gamepix-loading')?.remove();
  performance.mark('drift:scene');
  if (parallelShaders) await renderer.compileAsync(scene, camera);
  performance.mark('drift:compiled');
  frame();
  performance.mark('drift:first-frame');
  void sessionReady.then(() => {
    if (account.user) flushLaps();
  });

  (window as unknown as { game: unknown }).game = {
    car, get world() { return world; }, camera, renderer, scene, net, account, recorder, ui, sound, music,
    get finished() { return finished; },
    get countdown() { return Math.max(0, (countdownUntil - performance.now()) / 1000); },
    get laps() { return laps; },
    get lapTime() { return lapTime; },
    get started() { return started; },
    get running() { return running; },
    get chase() { return chase; },
    get trace() { return lapTrace; },
    get lastTrace() { return lastTrace; },
    get warning() { return warning; },
    get ghost() { return ghost.model; },
    get ghostOn() { return ghostAllowed(); },
  };
  /* dev toolkit (?dev=1): the same gate that built the panel guards these —
     a player-facing build never gets the methods */
  if (devkit) {
    const g = (window as unknown as { game: Record<string, unknown> }).game;
    g.dump = () => devkit.dump();
    g.freeze = () => devkit.toggleFreeze();
    g.step = (n = 1) => devkit.queueStep(n);
    g.teleport = (u: number) => devkit.teleport(u);
    g.frozen = () => devkit.frozen();
  }
}

boot().catch((e) => {
  document.getElementById('gamepix-loading')?.remove();
  console.error(e);
  /* a failed boot under the curtain: the chequers come down with it, so the
     error is read, not buried behind a flag that never opens */
  uiCanvas.getContext('2d')?.clearRect(0, 0, uiCanvas.width, uiCanvas.height);
  bootError.textContent = e instanceof Error ? (e.stack ?? String(e)) : String(e);
  bootError.style.display = 'block';
});
