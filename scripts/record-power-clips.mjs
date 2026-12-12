/** Refresh the garage's real gameplay videos after editing cars or powers.
 * Start Vite first, then: node scripts/record-power-clips.mjs [0|1|2]
 * Uses the existing Chrome CDP endpoint and ffmpeg; no browser/test dependency.
 * Only the capture tab's clock is stepped; gameplay and effects are unmodified.
 */
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const root = fileURLToPath(new URL('../', import.meta.url));
const cdp = process.env.CHROME_CDP ?? 'http://localhost:29229';
const base = process.env.GAME_URL ?? 'http://127.0.0.1:5180';
const clips = [
  { variant: 0, map: 'sakura', name: 'pearl-drift-defined', frames: 225 },
  { variant: 1, map: 'alpine', name: 'thunderclap-defined', frames: 180 },
  { variant: 2, map: 'mesa', name: 'tunnel-defined', frames: 180 },
].filter(c => process.argv[2] === undefined || c.variant === Number(process.argv[2]));

async function connect(url) {
  const socket = new WebSocket(url);
  await new Promise((ok, fail) => {
    socket.addEventListener('open', ok, { once: true });
    socket.addEventListener('error', fail, { once: true });
  });
  let id = 0;
  const pending = new Map();
  socket.addEventListener('message', e => {
    const msg = JSON.parse(e.data);
    const job = pending.get(msg.id);
    if (!job) return;
    pending.delete(msg.id);
    if (msg.error) job.reject(new Error(JSON.stringify(msg.error)));
    else job.resolve(msg.result);
  });
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  return {
    call, close: () => socket.close(),
    async evaluate(expression) {
      const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
      return r.result.value;
    },
  };
}

for (const clip of clips) {
  const frames = await mkdtemp(join(tmpdir(), 'drift-power-'));
  const tab = await (await fetch(`${cdp}/json/new?about:blank`, { method: 'PUT' })).json();
  const browser = await connect(tab.webSocketDebuggerUrl);
  try {
    await browser.call('Page.enable');
    await browser.call('Emulation.setDeviceMetricsOverride', {
      width: 768, height: 288, deviceScaleFactor: 1, mobile: false,
    });
    await browser.call('Page.addScriptToEvaluateOnNewDocument', { source: `
      window.__captureTime = 0;
      window.__captureCallbacks = [];
      window.requestAnimationFrame = cb => window.__captureCallbacks.push(cb);
      window.cancelAnimationFrame = () => {};
      Object.defineProperty(performance, 'now', { value: () => window.__captureTime });
      window.__captureStep = () => {
        window.__captureTime += 1000 / 30;
        const callbacks = window.__captureCallbacks.splice(0);
        callbacks.forEach(cb => cb(window.__captureTime));
      };
    ` });
    await browser.call('Page.navigate', { url: `${base}/?demo=1&ghost=0&map=${clip.map}&car=${clip.variant}` });
    // Page.navigate can return before Chrome replaces about:blank's context.
    const deadline = Date.now() + 120000;
    while (true) {
      try {
        if (await browser.evaluate(`Boolean(window.game?.renderer)`)) break;
      } catch (error) {
        if (!/navigated or closed|context was destroyed|Cannot find context/i.test(error.message)) throw error;
      }
      if (Date.now() > deadline) throw new Error('Game did not boot');
      await delay(100);
    }
    await browser.evaluate(`(() => {
      const { renderer, car, world } = game;
      const track = world.track, n = track.length;
      // Begin on a clear straight, not in a gantry or halfway into a hairpin.
      let start = 0, best = -1;
      for (let i = 0; i < n; i += 10) {
        let arc = 0, j = i, clear = true;
        while (arc < 120) {
          const a = track[j % n], b = track[++j % n];
          arc += Math.hypot(b.x - a.x, b.z - a.z);
          if (Math.hypot(b.x - world.start.x, b.z - world.start.z) < 14) clear = false;
          // Frostbite's timber shed crosses the road and hides the subject.
          if (car.variant === 1 && Math.hypot(b.x - 35, b.z - 34) < 24) clear = false;
        }
        if (!clear) continue;
        const a = track[i], b = track[j % n];
        const score = Math.hypot(b.x - a.x, b.z - a.z) / arc;
        if (score > best) { best = score; start = i; }
      }
      const a = track[start], b = track[(start + 2) % n];
      const heading = Math.atan2(-(b.x - a.x), -(b.z - a.z));
      car.place(a.x, a.z, heading);
      car.trackIndex = start;
      car.vx = -Math.sin(heading) * 8; car.vz = -Math.cos(heading) * 8;
      let near = start;
      window.__clipFrame = -60;
      // Drive with ordinary controls, tracking the road at a filming pace.
      const update = car.update.bind(car);
      car.update = (dt, _controls, world) => {
        let distance = Infinity, closest = near;
        for (let k = -8; k <= 30; k++) {
          const i = (near + k + n) % n, p = track[i];
          const d = Math.hypot(car.x - p.x, car.z - p.z);
          if (d < distance) { distance = d; closest = i; }
        }
        near = closest;
        let arc = 0, j = near;
        while (arc < 5 + Math.abs(car.speed) * 0.28) {
          const a = track[j % n], b = track[++j % n];
          arc += Math.hypot(b.x - a.x, b.z - a.z);
        }
        const p = track[j % n];
        const want = Math.atan2(-(p.x - car.x), -(p.z - car.z));
        const error = Math.atan2(Math.sin(want - car.heading), Math.cos(want - car.heading));
        const slide = car.variant === 0 && __clipFrame >= 28 && __clipFrame < 37;
        update(dt, {
          throttle: Math.abs(error) > 0.45 ? 0.25 : 0.65,
          steer: Math.max(-1, Math.min(1, error * 1.3 + (slide ? 0.3 : 0))),
          handbrake: slide,
        }, world);
      };
      // A closer crop of the normal race camera, not the synthetic demo road.
      const render = renderer.render.bind(renderer);
      renderer.render = (scene, camera) => {
        const zoom = car.aiming ? 1.5 : 0.58;
        camera.left *= zoom; camera.right *= zoom;
        camera.top *= zoom; camera.bottom *= zoom;
        // Keep the subject centred even when speed-based look-ahead grows.
        const centre = car.group.position.clone();
        centre.y += 0.4;
        if (car.aiming && window.__clipTarget) {
          centre.x = (car.x + window.__clipTarget.x) / 2;
          centre.z = (car.z + window.__clipTarget.z) / 2;
        }
        const direction = camera.getWorldDirection(centre.clone());
        camera.position.copy(centre).addScaledVector(direction, -100);
        camera.lookAt(centre);
        camera.updateProjectionMatrix();
        render(scene, camera);
      };
      for (let i = 0; i < 60; i++) __captureStep();
    })()`);
    for (let frame = 0; frame < clip.frames; frame++) {
      const data = await browser.evaluate(`(() => {
        window.__clipFrame = ${frame};
        const { car, world, camera } = game;
        if (${frame} === 20) car.activatePower(world);
        if (car.aiming) {
          if (!window.__clipTarget) {
            const n = world.track.length;
            window.__clipTarget = world.track[(car.trackIndex + 1) % n];
            for (let i = 1; i < Math.min(n, 200); i++) {
              const p = world.track[(car.trackIndex + i) % n];
              window.__clipTarget = p;
              if (Math.hypot(p.x - car.x, p.z - car.z) >= 18) break;
            }
          }
          const p = window.__clipTarget;
          const ndc = car.group.position.clone().set(p.x, 0, p.z).project(camera);
          document.querySelector('#game').dispatchEvent(new PointerEvent('pointermove', {
            clientX: (ndc.x + 1) * innerWidth / 2, clientY: (1 - ndc.y) * innerHeight / 2,
            bubbles: true,
          }));
          if (${frame} === 72) car.confirmAim(world, p.x, p.z);
        }
        __captureStep();
        return document.querySelector('#game').toDataURL('image/png').split(',')[1];
      })()`);
      await writeFile(join(frames, `${String(frame).padStart(4, '0')}.png`), Buffer.from(data, 'base64'));
    }
    const output = resolve(root, 'public/clips', `${clip.name}.webm`);
    const encode = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y',
      '-framerate', '30', '-i', join(frames, '%04d.png'), '-an', '-c:v', 'libvpx-vp9',
      '-crf', '30', '-b:v', '0', '-row-mt', '1', '-pix_fmt', 'yuv420p', output], { stdio: 'inherit' });
    if (encode.status !== 0) throw new Error('ffmpeg video encoding failed');
    // H.264 covers browsers without VP9/WebM decoding support.
    const mp4 = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y',
      '-i', output, '-an', '-c:v', 'libx264', '-crf', '23', '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart', output.replace('.webm', '.mp4')], { stdio: 'inherit' });
    if (mp4.status !== 0) throw new Error('ffmpeg MP4 encoding failed');
    const poster = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y',
      '-i', join(frames, '0060.png'), '-frames:v', '1', '-q:v', '3', output.replace('.webm', '.jpg')],
    { stdio: 'inherit' });
    if (poster.status !== 0) throw new Error('ffmpeg poster encoding failed');
    console.log(`Recorded ${clip.name}: ${clip.frames / 30}s, 768×288 at 30fps`);
  } finally {
    browser.close();
    await fetch(`${cdp}/json/close/${tab.id}`);
    await rm(frames, { recursive: true, force: true });
  }
}
