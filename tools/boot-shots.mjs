#!/usr/bin/env node
// Boot/switch capture: headless Chromium on :9241 against the deploy server
// (:5180, the built dist), 1280x720 @1dpr — same skeleton as tools/hill-shots.mjs.
//
// Loads the title screen, then performs real in-page circuit switches (arrow
// key / digit key, so the chequer cover fires) and measures the wall-clock time
// from keypress to the new circuit pumping frames, plus the new page's own
// navigation timings. Saves a screenshot per landed circuit.
//
//   node tools/boot-shots.mjs
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
process.chdir(ROOT);

const BASE = 'http://127.0.0.1:5180';
const PORT = 9241;
const CDP = `http://127.0.0.1:${PORT}`;
const OUT = 'shots/boot';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class Cdp {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.ws.onmessage = (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }
      if (msg.id === undefined) return;
      const p = this.pending.get(msg.id);
      if (!p) return;
      this.pending.delete(msg.id);
      msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result);
    };
  }
  ready() { return new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; }); }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }
  close() { this.ws.close(); }
}

const evaluate = async (c, expression) => {
  const r = await c.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result?.value;
};

async function until(c, expression, tries = 80, gap = 60) {
  for (let i = 0; i < tries; i++) {
    await sleep(gap);
    try { if (await evaluate(c, expression)) return true; } catch { /* context swap during load */ }
  }
  return false;
}

/** resolves once the page's own game loop pumps 5 frames after full load —
 *  i.e. the boot's sync work is done and the circuit is rendering */
const BOoted = `new Promise((res) => {
  const go = () => { let n = 0; const t = () => { if (++n >= 5) return res(true); requestAnimationFrame(t); }; requestAnimationFrame(t); };
  document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });
})`;

function killBrowser() {
  spawnSync('bash', ['-c', `pkill -f "remote-debugging-port=${PORT}"; pkill -f chrome_crashpad_handler`]);
}

async function open(url) {
  await sleep(800);
  const prof = `${ROOT}/tmp/boot-profile-${PORT}`;
  spawnSync('bash', ['-c', `rm -rf ${prof}`]);
  const env = { ...process.env };
  delete env.LD_LIBRARY_PATH;
  const child = spawn('xvfb-run', ['-a', '-s', '-screen 0 1280x720x24', 'chromium',
    '--no-sandbox', '--disable-dev-shm-usage', '--disable-extensions',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    '--disable-features=CalculateNativeWinOcclusion',
    '--ozone-platform=x11', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`,
    '--window-size=1280,720', 'about:blank'],
  { detached: true, stdio: 'ignore', env });
  child.unref();
  let pages = [];
  for (let i = 0; i < 80; i++) {
    try { pages = (await (await fetch(`${CDP}/json`)).json()).filter((t) => t.type === 'page'); if (pages.length) break; } catch {}
    await sleep(250);
  }
  if (pages.length !== 1) throw new Error(`expected one page target, got ${pages.length}`);
  const c = new Cdp(pages[0].webSocketDebuggerUrl);
  await c.ready();
  await c.send('Page.enable');
  await c.send('Runtime.enable');
  await c.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  const r = await c.send('Page.navigate', { url });
  if (r.errorText) throw new Error(`navigate failed: ${r.errorText}`);
  return c;
}

async function press(c, code, key) {
  await c.send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: key === 'ArrowRight' ? 39 : Number(key), nativeVirtualKeyCode: key === 'ArrowRight' ? 39 : Number(key) });
  await c.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: key === 'ArrowRight' ? 39 : Number(key), nativeVirtualKeyCode: key === 'ArrowRight' ? 39 : Number(key) });
}

async function run() {
  fs.mkdirSync(OUT, { recursive: true });
  killBrowser();
  // pass 1: warm every cache (bundle, sprites, fonts) so the measured switch
  // is the repeat-switch the player feels, not a cold first visit
  const warm = await open(`${BASE}/?map=coast`);
  if (!await until(warm, BOoted, 120)) throw new Error('warm boot never finished');
  const c = warm;

  const plan = [
    { key: 'ArrowRight', code: 'ArrowRight', map: 'alpine', shot: 'switch-alpine.png' },
    { key: '5', code: 'Digit5', map: 'interlagos', shot: 'switch-interlagos.png' },
  ];
  for (const step of plan) {
    // settle on the title screen, then time keypress -> new circuit pumping frames
    await sleep(1200);
    const t0 = Date.now();
    await press(c, step.code, step.key);
    let booted = false;
    let t1 = 0;
    for (let i = 0; i < 200 && !booted; i++) {
      await sleep(50);
      try {
        if (await evaluate(c, `location.search.includes('map=${step.map}') && ${BOoted}`)) { booted = true; t1 = Date.now(); }
      } catch { /* mid-navigation context swap */ }
    }
    if (!booted) throw new Error(`switch to ${step.map} never finished`);
    const nav = await evaluate(c, `JSON.stringify((() => { const n = performance.getEntriesByType('navigation')[0]; return { responseEnd: Math.round(n.responseEnd), dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) }; })())`);
    await sleep(400);
    const file = path.join(OUT, step.shot);
    const { data } = await c.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
    const bytes = fs.statSync(file).size;
    console.log(`switch coast->${step.map}: ${t1 - t0} ms wall (keypress -> 5 frames), nav ${nav}, ${file} ${bytes} bytes`);
  }
  c.close();
}

run().catch((e) => { console.error(e.message || e); killBrowser(); process.exitCode = 1; });
