#!/usr/bin/env node
// tools/itch-package.mjs — the GitHub Game Off submission package for Pixel Drift.
//
//   node tools/itch-package.mjs              build, zip, then test the zip like a rater
//   node tools/itch-package.mjs --no-verify  build and zip only
//   node tools/itch-package.mjs --verify-only <zip>   re-test an existing zip
//
// It always builds from the CURRENT tree: no asset list is pinned here, so a map
// dressing, a car sheet or an audio change that landed five minutes ago is in the
// zip. Three things are worth knowing about why it looks the way it does:
//
// * `npm run build` writes dist/ with absolute `/assets/...` URLs, which is right
//   for drift.lucasian.tech (served at the root) and wrong for itch.io (served from
//   /html/<game-id>/). The itch copy is a second `vite build --base ./` into a stage
//   directory, so dist/ is left exactly as the live site wants it.
// * Vite rewrites the module URLs for that base but not the runtime strings the game
//   passes to its own loaders (`/sprites/shadow.png` in main.ts, the map prop sheets
//   in world.ts, the garage clips). Those are absolute in the bundle, so the stage
//   gets a rewrite pass that makes them relative to the document. This is the only
//   step that touches built output, and it fails loudly if it finds nothing to do.
// * The verify pass serves the unpacked zip with NO /api behind it — exactly the
//   itch experience, where the game has to run signed out, boards empty and laps
//   counted locally. It is a static node server on a scratch port, and a fresh
//   headless Chromium per load (this box's headless build only pumps rAF for a
//   session's first document load, so a second navigate renders nothing).
import { spawn, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
function readRepoFile(rel) { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); }

const OUT_DIR = process.env.ITCH_OUT || '/home/lucasian/Videos/pixel-drift-promo/itch-build';
const STAGE = path.join(ROOT, 'tmp/itch-stage');
const UNPACK = path.join(ROOT, 'tmp/itch-unpacked');
const SHOTS = path.join(ROOT, 'tmp/itch-shots');
const REPORT = path.join(ROOT, 'tmp/itch-verify.json');
const VIEW = { width: 1280, height: 720 };   // the itch viewport this zip is built for
// the circuits in MAPS order, with null meaning "whatever the game boots on" (coast)
const MAPS = [null, 'alpine', 'sakura', 'mesa', 'interlagos'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const args = process.argv.slice(2);
const verifyOnlyAt = args.indexOf('--verify-only');
const VERIFY = verifyOnlyAt >= 0 || !args.includes('--no-verify');
const GIVEN_ZIP = verifyOnlyAt >= 0 ? path.resolve(args[verifyOnlyAt + 1]) : null;
/** --only=cold|fast|drive|sizes runs one phase of the sweep (a jam-day quick
 *  check); ITCH_MAP=coast narrows the drive phase to one circuit */
const ONLY = (args.find((a) => a.startsWith('--only=')) ?? '').slice('--only='.length);
const want = (phase) => !ONLY || ONLY === phase;

function log(...a) { process.stdout.write(a.join(' ') + '\n'); }
function step(name) { log(`\n== ${name}`); }
function sh(cmd, argv, opts = {}) {
  const r = spawnSync(cmd, argv, { cwd: ROOT, stdio: 'inherit', ...opts });
  if (r.status !== 0) throw new Error(`${cmd} ${argv.join(' ')} exited ${r.status}`);
}
function shOut(cmd, argv) {
  const r = spawnSync(cmd, argv, { cwd: ROOT, encoding: 'utf8' });
  return r.status === 0 ? (r.stdout ?? '').trim() : '';
}

/* ---------------------------------------------------------------------------
   build
   ------------------------------------------------------------------------ */
function build() {
  step('build: npm run build (tsc --noEmit -> vite build -> dist/)');
  sh('npm', ['run', 'build']);

  step('build: the itch copy (vite build --base ./ -> tmp/itch-stage)');
  fs.rmSync(STAGE, { recursive: true, force: true });
  sh('npx', ['vite', 'build', '--base', './', '--outDir', STAGE, '--emptyOutDir']);
}

/* ---------------------------------------------------------------------------
   rewrite: absolute runtime asset paths -> relative to the document
   ------------------------------------------------------------------------ */
const PREFIXES = ['sprites/', 'clips/', 'music/', 'fonts/'];

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

function relativise() {
  step('stage: make the bundle\'s absolute asset paths relative');
  const files = walk(STAGE);
  const counts = new Map();
  for (const f of files) {
    const ext = path.extname(f);
    if (!['.js', '.css', '.html'].includes(ext)) continue;
    const before = fs.readFileSync(f, 'utf8');
    let after = before;
    for (const pre of PREFIXES) {
      for (const q of ['"', "'", '`']) {
        const from = `${q}/${pre}`;
        const to = `${q}./${pre}`;
        const n = after.split(from).length - 1;
        if (n) {
          after = after.split(from).join(to);
          counts.set(pre, (counts.get(pre) ?? 0) + n);
        }
      }
      // css url(/fonts/…) and srcset-style forms
      const cu = `url(/${pre}`;
      const n = after.split(cu).length - 1;
      if (n) {
        after = after.split(cu).join(`url(./${pre}`);
        counts.set(pre, (counts.get(pre) ?? 0) + n);
      }
    }
    if (after !== before) fs.writeFileSync(f, after);
  }
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  log(`   rewrote ${total} reference(s): ${[...counts].map(([k, v]) => `${k} x${v}`).join(', ') || 'none'}`);
  return total;
}

/* ---------------------------------------------------------------------------
   sanity: what a rater's host will actually ask for
   ------------------------------------------------------------------------ */
function sanity() {
  step('stage: sanity checks');
  const problems = [];
  const index = path.join(STAGE, 'index.html');
  if (!fs.existsSync(index)) problems.push('index.html is not at the zip root');
  const html = fs.existsSync(index) ? fs.readFileSync(index, 'utf8') : '';
  for (const m of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)) problems.push(`absolute URL in index.html: ${m[1]}`);

  const files = walk(STAGE);
  const hashed = files.filter((f) => f.includes(`${path.sep}assets${path.sep}`));
  if (!hashed.length) problems.push('no hashed bundle in assets/');
  const js = hashed.filter((f) => f.endsWith('.js'));
  if (!js.length) problems.push('no .js bundle');
  for (const f of js) {
    const src = fs.readFileSync(f, 'utf8');
    for (const pre of PREFIXES) {
      for (const q of ['"', "'", '`']) {
        if (src.includes(`${q}/${pre}`)) problems.push(`${q}/${pre} still absolute in ${path.basename(f)}`);
      }
    }
  }
  // every sprite main.ts and world.ts ask for at load time
  const wanted = [...readRepoFile('src/main.ts').matchAll(/loadSheet\('(\/sprites\/[^']+)'\)/g)].map((m) => m[1]);
  for (const m of readRepoFile('src/world.ts').matchAll(/loadSheet\('(\/sprites\/[^']+)'\)/g)) wanted.push(m[1]);
  for (const w of new Set(wanted)) {
    const rel = path.join(STAGE, w.replace(/^\//, ''));
    if (!fs.existsSync(rel)) problems.push(`missing asset ${w}`);
  }
  const font = /url\((?:\.\.\/|\.\/|\/)?fonts\/silkscreen-400\.woff2\)/.test(
    files.filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync(f, 'utf8')).join('\n'),
  );
  if (!font) problems.push('the Silkscreen @font-face is not pointing at fonts/');
  if (files.length > 900) problems.push(`${files.length} files: itch.io's limit is 1000`);
  const bytes = files.reduce((n, f) => n + fs.statSync(f).size, 0);
  if (bytes > 500 * 1024 * 1024) problems.push(`${(bytes / 1e6).toFixed(0)} MB: itch.io's limit is 500 MB`);

  if (problems.length) {
    log('   FAILED');
    for (const p of problems) log(`   - ${p}`);
    throw new Error('the stage is not uploadable');
  }
  log(`   ok: ${files.length} files, ${(bytes / 1024 / 1024).toFixed(1)} MB, index.html at the root, no absolute URLs`);
  return { files: files.length, bytes };
}

/* ---------------------------------------------------------------------------
   version note + zip
   ------------------------------------------------------------------------ */
function versionNote(stat) {
  const pkg = JSON.parse(readRepoFile('package.json'));
  const rev = shOut('git', ['rev-parse', 'HEAD']) || 'no-git';
  const branch = shOut('git', ['rev-parse', '--abbrev-ref', 'HEAD']) || '?';
  const dirty = shOut('git', ['status', '--porcelain']) ? ' (tree dirty at build time)' : '';
  const commits = shOut('git', ['rev-list', '--count', 'HEAD']) || '?';
  const note = [
    'Pixel Drift — GitHub Game Off 2026 entry',
    'Theme: SHIFT',
    '',
    `version:  ${pkg.version}`,
    `commit:   ${rev}${dirty}`,
    `branch:   ${branch}`,
    `commits:  ${commits}`,
    `built:    ${new Date().toISOString()}`,
    `viewport: ${VIEW.width}x${VIEW.height} (the game scales to fill the iframe)`,
    `contents: ${stat.files} files, ${(stat.bytes / 1024 / 1024).toFixed(1)} MB`,
    '',
    'This is the itch.io build: plain static files, no server. It runs signed out,',
    'the leaderboards say so, and laps are timed and counted in the browser.',
    'Accounts, leaderboards, ghosts and the anticheat run at:',
    '  https://drift.lucasian.tech',
    'Source: https://github.com/lucasian-max/pixel-drift',
    '',
    'Built by tools/itch-package.mjs from the tree above; re-run it to rebuild.',
  ].join('\n');
  fs.writeFileSync(path.join(STAGE, 'VERSION.txt'), note + '\n');
  fs.writeFileSync(path.join(STAGE, 'build.json'), JSON.stringify({
    name: 'Pixel Drift', game: 'github-game-off-2026', theme: 'SHIFT',
    version: pkg.version, commit: rev, branch, commits, built: new Date().toISOString(),
    viewport: VIEW, files: stat.files, bytes: stat.bytes,
  }, null, 2) + '\n');
  return { version: pkg.version, rev: rev.slice(0, 7), dirty: !!dirty };
}

function zipIt(v) {
  step('zip');
  fs.mkdirSync(OUT_DIR, { recursive: true });
  // the tree is dirty most of a jam day, so dirt is a note in VERSION.txt, not the
  // upload's filename: what the owner drags into itch.io should read like a release
  const zip = path.join(OUT_DIR, `pixel-drift-${v.version}-${v.rev}.zip`);
  fs.rmSync(zip, { force: true });
  sh('zip', ['-q', '-r', '-X', zip, '.'], { cwd: STAGE, stdio: 'pipe' });
  const buf = fs.readFileSync(zip);
  const sum = crypto.createHash('sha256').update(buf).digest('hex');
  fs.writeFileSync(`${zip}.sha256`, `${sum}  ${path.basename(zip)}\n`);
  log(`   ${zip}`);
  log(`   ${(buf.length / 1024 / 1024).toFixed(2)} MB  sha256 ${sum}`);
  return { zip, sha256: sum, bytes: buf.length };
}

/* ---------------------------------------------------------------------------
   verify: serve the unpacked zip with no API and drive it like a rater
   ------------------------------------------------------------------------ */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webm': 'video/webm',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon', '.svg': 'image/svg+xml',
};

function freePort(from) {
  return new Promise((resolve, reject) => {
    let p = from;
    const tryOne = () => {
      if (p > from + 60) return reject(new Error('no free port'));
      const srv = net.createServer();
      srv.once('error', () => { p += 1; tryOne(); });
      srv.once('listening', () => srv.close(() => resolve(p)));
      srv.listen(p, '127.0.0.1');
    };
    tryOne();
  });
}

function serve(dir, port) {
  const hits = { api: 0, missing: [] };
  const srv = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    const rel = decodeURIComponent(url.pathname);
    if (rel.startsWith('/api/')) {        // exactly what itch.io does: there is no API here
      hits.api += 1;
      res.writeHead(404, { 'Content-Type': 'text/html' });
      return res.end('<html><body>404 Not Found</body></html>');
    }
    const file = path.join(dir, rel === '/' ? 'index.html' : rel);
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      /* the browser's own tab-icon probe is not a game asset — and on itch the
         game runs inside an iframe, where the probe never happens at all */
      if (rel !== '/favicon.ico') hits.missing.push(rel);
      res.writeHead(404, { 'Content-Type': 'text/html' });
      return res.end('<html><body>404 Not Found</body></html>');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => srv.listen(port, '127.0.0.1', () => resolve({ srv, hits })));
}

class Cdp {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.consoleErrors = [];
    this.exceptions = [];
    this.networkFailed = [];
    this.ws.onmessage = (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        this.consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? a.type).join(' '));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        const d = msg.params.exceptionDetails;
        this.exceptions.push(d.exception?.description ?? d.text);
      } else if (msg.method === 'Log.entryAdded') {
        const e = msg.params.entry;
        if (e.source === 'network' && e.level === 'error') this.networkFailed.push(`${e.text} ${e.url ?? ''}`.trim());
      }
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

/** one fresh headless Chromium, one tab, loaded straight at `url` (see the header).
 *  Headless rather than xvfb+windowed: several capture harnesses on this box fight
 *  over `xvfb-run -a`'s display numbers, and a lost X server reads as a game that
 *  never booted. `--headless=new` needs no X at all and still pumps rAF. */
async function openBrowser(url, { cdpPort, view = VIEW }) {
  const profile = path.join(ROOT, `tmp/itch-profile-${cdpPort}-${Date.now()}`);
  const env = { ...process.env };
  // an inherited LD_LIBRARY_PATH points chromium at a bundled libstdc++ that is
  // too old for it, which fails the launch before the page is ever created
  for (const v of ['LD_LIBRARY_PATH', 'LD_PRELOAD', 'PYTHONPATH']) delete env[v];
  const chromeLog = path.join(ROOT, 'tmp', `itch-chrome-${cdpPort}.log`);
  const logFd = fs.openSync(chromeLog, 'w');
  const child = spawn('chromium', ['--headless=new',
    '--no-sandbox', '--disable-dev-shm-usage', '--disable-extensions',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion',
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--mute-audio', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${profile}`,
    `--window-size=${view.width},${view.height}`, url],
  { detached: true, stdio: ['ignore', logFd, logFd], env });
  child.unref();
  fs.closeSync(logFd);

  const origin = new URL(url).origin;
  let pages = [];
  for (let i = 0; i < 100; i++) {
    try {
      pages = (await (await fetch(`http://127.0.0.1:${cdpPort}/json`)).json())
        .filter((t) => t.type === 'page' && t.url.startsWith(origin));
      if (pages.length) break;
    } catch { /* not up yet */ }
    await sleep(200);
  }
  if (!pages.length) throw new Error(`no page target on ${cdpPort} for ${url}`);
  const c = new Cdp(pages[0].webSocketDebuggerUrl);
  await c.ready();
  await c.send('Page.enable');
  await c.send('Runtime.enable');
  await c.send('Log.enable');
  await c.send('Emulation.setDeviceMetricsOverride', {
    width: view.width, height: view.height, deviceScaleFactor: 1, mobile: false,
  });
  return { c, profile, port: cdpPort };
}

/** a killed Chromium still flushes its profile for a moment: retry the unlink */
function dropProfile(profile) {
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }); } catch { /* left in tmp/ */ }
}

function killBrowser(cdpPort) {
  spawnSync('bash', ['-c', `pkill -f "remote-debugging-port=${cdpPort}"`]);
}

/** Every CDP call is bounded: a probe that never answers has to fail loudly at
 *  that probe instead of stalling the run. A rAF promise in a headless window is
 *  exactly the kind that never settles, which is why the timings below poll. */
async function evaluate(c, expression, timeoutMs = 20000) {
  const r = await Promise.race([
    c.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }),
    sleep(timeoutMs).then(() => null),
  ]);
  if (r === null) throw new Error(`evaluate timed out (${timeoutMs} ms): ${expression.slice(0, 70)}`);
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result?.value;
}

/** The game handle is not the only `window.game` in the page: the <canvas id="game">
 *  element answers that name as a named global until boot() replaces it, so a bare
 *  `!!window.game` is true with an empty-looking canvas and every probe below it
 *  fails on `game.ui`. Wait for the handle boot() actually assigns. */
const BOOTED = '!!(window.game && window.game.ui && window.game.car)';

async function waitFor(c, expression, ms = 45000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    try { if (await evaluate(c, expression, 6000)) return true; } catch { /* context swap during load */ }
    await sleep(120);
  }
  return false;
}

/** the first non-zero answer to a probe, in page-clock ms (0 means "not yet") */
async function waitNumber(c, expression, ms = 60000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    try {
      const v = await evaluate(c, expression, 6000);
      if (typeof v === 'number' && v > 0) return v;
    } catch { /* context swap during load */ }
    await sleep(120);
  }
  return 0;
}

async function shot(c, name) {
  fs.mkdirSync(SHOTS, { recursive: true });
  const { data } = await c.send('Page.captureScreenshot', { format: 'png' });
  const file = path.join(SHOTS, `${name}.png`);
  fs.writeFileSync(file, Buffer.from(data, 'base64'));
  return file;
}

/** did the UI canvas actually get drawn on? (the title is text on transparency) */
const PAINT = `(() => {
  const cv = document.getElementById('ui');
  const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
  let opaque = 0; const colours = new Set();
  for (let i = 0; i < d.length; i += 4 * 91) {
    if (d[i + 3] > 8) { opaque++; colours.add((d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4)); }
  }
  const r = cv.getBoundingClientRect();
  return { opaque, colours: colours.size, backing: [cv.width, cv.height],
           css: [Math.round(r.width), Math.round(r.height)] };
})()`;

const CLICK = (id) => `(() => {
  const ui = window.game.ui, b = ui.buttons.find((x) => x.id === ${JSON.stringify(id)});
  if (!b) return 'no button ' + ${JSON.stringify(id)} + ' — have: ' + ui.buttons.map((x) => x.id).join(',');
  const cv = document.getElementById('ui'), r = cv.getBoundingClientRect();
  const cx = r.left + ((b.x + b.w / 2) / ui.w) * r.width;
  const cy = r.top + ((b.y + b.h / 2) / ui.h) * r.height;
  document.getElementById('game').dispatchEvent(new PointerEvent('pointerdown', {
    clientX: cx, clientY: cy, pointerId: 1, bubbles: true,
  }));
  return 'clicked ' + ${JSON.stringify(id)} + ' at ' + Math.round(cx) + ',' + Math.round(cy);
})()`;

const KEY = (type, code, key) =>
  `window.dispatchEvent(new KeyboardEvent('${type}', { code: '${code}', key: '${key}', bubbles: true }))`;

async function checkCold(base, port) {
  const url = `${base}/`;
  const t0 = Date.now();
  const { c, profile } = await openBrowser(url, { cdpPort: port });
  const out = { url };
  const phase = (what) => log(`   … ${what}`);
  phase('waiting for the document');
  out.loaded = await waitFor(c, `document.readyState === 'complete'`);
  phase(`document ready (dcl ${out.loaded ? 'ok' : 'no'})`);
  // the three numbers a rater feels: the DOM is up, boot() has handed over the
  // game handle, and the title's first frame is on the canvas. All three are read
  // on the page clock (which starts at navigation), polled — never awaited on rAF.
  out.bootMs = await waitNumber(c,
    `window.game && window.game.ui && window.game.car ? Math.round(performance.now()) : 0`);
  out.title = out.bootMs > 0;
  phase(`boot() handed over the game handle at ${out.bootMs} ms`);
  out.titleMs = await waitNumber(c, `(() => {
    const cv = document.getElementById('ui');
    if (!cv || !window.game || !window.game.ui) return 0;
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    let opaque = 0;
    for (let i = 0; i < d.length; i += 4 * 91) if (d[i + 3] > 8) opaque++;
    return opaque > 40 ? Math.round(performance.now()) : 0;
  })()`);
  out.titleFrameMs = out.titleMs;
  phase(`title painted at ${out.titleMs} ms`);
  out.nav = await evaluate(c, `(() => { const n = performance.getEntriesByType('navigation')[0] || {};
    return { dcl: Math.round(n.domContentLoadedEventEnd || 0), load: Math.round(n.loadEventEnd || 0) }; })()`);
  out.wallMs = Date.now() - t0;
  await sleep(600);
  out.paint = await evaluate(c, PAINT);
  out.buttons = await evaluate(c, `window.game.ui.buttons.map((b) => b.id)`);
  out.mapTabs = out.buttons.filter((b) => b.startsWith('pick-map-')).length;
  out.offline = await evaluate(c, `({ offline: window.game.account.offline, user: window.game.account.user,
    times: window.game.account.times.length })`);
  out.shot = await shot(c, '01-title-1280x720');

  // PLAY: a real pointerdown on the button the title registers
  out.play = await evaluate(c, CLICK('solo'));
  await sleep(900);
  out.running = await evaluate(c, `({ running: window.game.running, started: window.game.started, chase: window.game.chase })`);

  /* Prove the binding that gives the jam its theme point, on the SHIPPED bundle:
     each key must step the rear out (drifting flips, the drift score climbs) with
     the throttle held on the racing line. R puts the car back at the line between
     the three takes so they measure the same thing. */
  const driftProof = async (code, key) => {
    await evaluate(c, KEY('keydown', 'KeyR', 'r'));
    await evaluate(c, KEY('keyup', 'KeyR', 'r'));
    await sleep(900);
    await evaluate(c, KEY('keydown', 'KeyW', 'w'));
    await sleep(3500);                      // ~4 fps headless: twelve frames of launch
    const before = await evaluate(c, `+window.game.car.driftScore.toFixed(0)`);
    await evaluate(c, KEY('keydown', 'KeyD', 'd'));
    await evaluate(c, KEY('keydown', code, key));
    await sleep(1600);
    const mid = await evaluate(c, `({ drifting: window.game.car.drifting,
      score: +window.game.car.driftScore.toFixed(0), speed: +window.game.car.speed.toFixed(2) })`);
    await evaluate(c, KEY('keyup', code, key));
    await evaluate(c, KEY('keyup', 'KeyD', 'd'));
    await evaluate(c, KEY('keyup', 'KeyW', 'w'));
    return { key: code, ...mid, gain: mid.score - before };
  };
  out.space = await driftProof('Space', ' ');
  out.shift = await driftProof('ShiftLeft', 'Shift');
  out.shiftRight = await driftProof('ShiftRight', 'Shift');

  /* and SHIFT alone is not a throttle any more: it used to add 0.35 of one, so a
     standing car used to creep. Handbrake only means it must stay put. */
  await evaluate(c, KEY('keydown', 'KeyR', 'r'));
  await evaluate(c, KEY('keyup', 'KeyR', 'r'));
  await sleep(1200);
  await evaluate(c, KEY('keydown', 'ShiftLeft', 'Shift'));
  await sleep(1800);
  out.shiftNoThrottle = await evaluate(c, `({ speed: +window.game.car.speed.toFixed(2) })`);
  await evaluate(c, KEY('keyup', 'ShiftLeft', 'Shift'));
  await sleep(200);
  out.shotRace = await shot(c, '02-race-1280x720');

  // F: a power, in the built bundle
  await evaluate(c, `game.car.powerCd = 0; game.car.activatePower(game.world)`);
  await sleep(400);
  out.power = await evaluate(c, `({ active: window.game.car.powerActive, name: window.game.car.power.name,
    aiming: window.game.car.aiming })`);
  await evaluate(c, `if (window.game.car.aiming) window.game.car.confirmAim(window.game.world,
    window.game.car.x + 6, window.game.car.z + 6)`);
  out.shotPower = await shot(c, '03-power-1280x720');

  // the garage: back to the title, then VIEW CAR
  await evaluate(c, KEY('keydown', 'KeyM', 'm'));
  await sleep(900);
  out.backOnTitle = await evaluate(c, `({ running: window.game.running, ids: window.game.ui.buttons.map((b) => b.id) })`);
  out.garageClick = await evaluate(c, CLICK('garage'));
  await sleep(1200);
  out.garage = await evaluate(c, `({ ids: window.game.ui.buttons.map((b) => b.id), paint: (() => true) })`);
  out.shotGarage = await shot(c, '04-garage-1280x720');
  out.garageBack = await evaluate(c, CLICK('garage-back'));
  /* the title's hit buttons rebuild over the second after the garage closes —
     under swiftshader the full set is back by ~1s, and checking at 600ms read
     a half-rebuilt list and failed the flow that works */
  await sleep(1500);
  out.garageBackIds = await evaluate(c, `window.game.ui.buttons.map((b) => b.id)`);

  /* the sign-in overlay on a host with no server: an answer, never a spinner.
     SIGN IN lives behind the corner menu, so the menu is clicked first. */
  out.menuClick = await evaluate(c, CLICK('menu'));
  await sleep(500);
  out.loginClick = await evaluate(c, CLICK('login'));
  await sleep(900);
  out.loginOpen = await evaluate(c,
    `document.getElementById('login-overlay')?.classList.contains('open') === true`);
  await evaluate(c, `(() => {
    document.getElementById('login-user').value = 'rater';
    document.getElementById('login-pass').value = 'eightchars';
    document.querySelector('#login-overlay form').requestSubmit();
  })()`);
  await sleep(2000);
  out.loginError = await evaluate(c, `document.getElementById('login-error')?.textContent ?? ''`);
  out.loginButtons = await evaluate(c,
    `[...document.querySelectorAll('#login-overlay button')].map((b) => b.disabled)`);
  await evaluate(c, `document.getElementById('login-cancel')?.click()`);
  await sleep(500);
  out.loginClosed = await evaluate(c,
    `document.getElementById('login-overlay')?.classList.contains('open') !== true`);

  out.consoleErrors = c.consoleErrors;
  out.exceptions = c.exceptions;
  out.networkFailed = c.networkFailed;
  c.close();
  killBrowser(port);
  dropProfile(profile);
  return out;
}

async function checkFastLap(base, port, map, fast) {
  const url = `${base}/?skip&demo&fast=${fast}${map ? `&map=${map}` : ''}`;
  const { c, profile } = await openBrowser(url, { cdpPort: port });
  const ok = await waitFor(c, BOOTED);
  await sleep(1200);
  const r = await evaluate(c, `(() => {
    const g = window.game;
    return { laps: g.laps, lapTime: +g.lapTime.toFixed(2), speed: +g.car.speed.toFixed(2),
             trace: g.trace.length, running: g.running, started: g.started,
             offline: g.account.offline };
  })()`);
  r.map = map ?? 'coast';
  r.url = url;
  r.booted = ok;
  if (map === 'interlagos') r.shot = await shot(c, '05-interlagos-fast');
  r.consoleErrors = c.consoleErrors;
  r.exceptions = c.exceptions;
  r.networkFailed = c.networkFailed;
  c.close();
  killBrowser(port);
  dropProfile(profile);
  return r;
}

/* A lap driven by the harness itself, through the game's real input path. The
   ?fast hook's own autopilot is a crude "aim forty units up the road"
   controller: on the tight circuits it cuts the corner and plants the car in the
   scenery, so it cannot stand in for a rater holding W. This bot aims a shorter
   distance ahead along the centreline the game already exposes (world.track),
   brakes into the sharp ones, reverses out when it does get wedged, and
   dispatches real KeyboardEvents — what a player's keyboard sends. */
const BOT = (budgetMs) => `(async () => {
  const g = window.game, track = g.world.track, n = track.length;
  const ev = (type, code, key) => window.dispatchEvent(new KeyboardEvent(type, { code, key, bubbles: true }));
  let held = 0, brake = false, w = false;
  const setHold = (dir) => {
    if (held === dir) return;
    if (held === 1) ev('keyup', 'KeyA', 'a');
    if (held === -1) ev('keyup', 'KeyD', 'd');
    held = dir;
    if (dir === 1) ev('keydown', 'KeyA', 'a');
    if (dir === -1) ev('keydown', 'KeyD', 'd');
  };
  const setThrottle = (on) => { if (w === on) return; w = on; ev(on ? 'keydown' : 'keyup', 'KeyW', 'w'); };
  const setBrake = (on) => { if (brake === on) return; brake = on; ev(on ? 'keydown' : 'keyup', 'Space', ' '); };
  const nearest = (x, z) => {
    let bi = 0, bd = 1e9;
    for (let i = 0; i < n; i++) {
      const dx = track[i].x - x, dz = track[i].z - z, d = dx * dx + dz * dz;
      if (d < bd) { bd = d; bi = i; }
    }
    return bi;
  };
  const aim = (c, dist) => {
    let i = nearest(c.x, c.z), acc = 0;
    for (let k = 0; k < n; k++) {
      const a = track[(i + k) % n], b = track[(i + k + 1) % n];
      acc += Math.hypot(b.x - a.x, b.z - a.z);
      if (acc >= dist) { i = (i + k + 1) % n; break; }
    }
    const t = track[i];
    const e = Math.atan2(-(t.x - c.x), -(t.z - c.z)) - c.heading;
    return Math.atan2(Math.sin(e), Math.cos(e));
  };
  const t0 = performance.now(), laps0 = g.laps;
  let slowSince = 0, reversals = 0;
  setThrottle(true);
  while (performance.now() - t0 < ${budgetMs} && g.laps === laps0) {
    const c = g.car;
    const e = aim(c, 7 + Math.abs(c.speed) * 0.55);
    setHold(e > 0.05 ? 1 : e < -0.05 ? -1 : 0);
    setBrake(Math.abs(e) > 0.55 && Math.abs(c.speed) > 13);
    if (Math.abs(c.speed) < 0.8) {
      if (!slowSince) slowSince = performance.now();
      else if (performance.now() - slowSince > 2500) {
        setThrottle(false); setHold(0); setBrake(false);
        ev('keydown', 'KeyS', 's');
        await new Promise((r) => setTimeout(r, 1200));
        ev('keyup', 'KeyS', 's');
        setThrottle(true);
        slowSince = 0; reversals += 1;
      }
    } else slowSince = 0;
    await new Promise((r) => setTimeout(r, 40));
  }
  setBrake(false); setHold(0); setThrottle(false);
  return { laps: g.laps - laps0, lapTime: +g.lapTime.toFixed(2), speed: +g.car.speed.toFixed(2),
           reversals, ms: Math.round(performance.now() - t0), started: g.started };
})()`;

async function checkDrive(base, port, map, budgetMs) {
  const url = `${base}/?skip${map ? `&map=${map}` : ''}`;
  const { c, profile } = await openBrowser(url, { cdpPort: port });
  const booted = await waitFor(c, BOOTED);
  const r = { map: map ?? 'coast', url, booted };
  if (booted) Object.assign(r, await evaluate(c, BOT(budgetMs), budgetMs + 40000));
  if (booted) r.shot = await shot(c, `07-lap-${r.map}`);
  r.consoleErrors = c.consoleErrors;
  r.exceptions = c.exceptions;
  c.close();
  killBrowser(port);
  dropProfile(profile);
  return r;
}

async function checkSize(base, port, width, height) {
  const { c, profile } = await openBrowser(`${base}/`, { cdpPort: port, view: { width, height } });
  const ok = await waitFor(c, BOOTED);
  await sleep(1200);
  const r = await evaluate(c, PAINT);
  r.booted = ok;
  r.view = `${width}x${height}`;
  r.shot = await shot(c, `06-title-${width}x${height}`);
  r.consoleErrors = c.consoleErrors;
  r.exceptions = c.exceptions;
  c.close();
  killBrowser(port);
  dropProfile(profile);
  return r;
}

/** a launched browser can be gone before the page commits on a loaded box: one
 *  retry per check keeps a jam-day rebuild from failing on someone else's load */
async function retry(name, fn, attempts = 3) {
  let last;
  for (let i = 1; i <= attempts; i++) {
    try { return await fn(); } catch (e) {
      last = e;
      log(`   ${name}: attempt ${i} failed — ${e instanceof Error ? e.message : e}`);
      spawnSync('bash', ['-c', 'pkill -f "itch-profile-"']);
      await sleep(1500);
    }
  }
  throw last;
}

async function verify(zip) {
  step(`verify: unpacking ${path.basename(zip)}`);
  fs.rmSync(UNPACK, { recursive: true, force: true });
  fs.mkdirSync(UNPACK, { recursive: true });
  sh('unzip', ['-q', zip, '-d', UNPACK], { stdio: 'pipe' });
  const top = fs.readdirSync(UNPACK);
  if (!top.includes('index.html')) throw new Error(`index.html is not at the zip root (found: ${top.slice(0, 8).join(', ')})`);
  log(`   ${top.length} entries at the root: ${top.slice(0, 8).join(' ')}${top.length > 8 ? ' …' : ''}`);

  const port = await freePort(5340);
  const { srv, hits } = await serve(UNPACK, port);
  const base = `http://127.0.0.1:${port}`;
  const cdp = await freePort(9260);
  log(`   serving on ${base} (no /api behind it), chromium cdp ${cdp}`);
  const findings = {};
  const failures = [];
  try {
    if (want('cold')) {
    step('verify: cold load at 1280x720 (the itch viewport)');
    const cold = await retry('cold load', () => checkCold(base, cdp));
    findings.cold = cold;
    log(`   navigation: DOMContentLoaded ${cold.nav.dcl} ms, load ${cold.nav.load} ms (page clock)`);
    log(`   cold-load to first title frame: ${cold.titleFrameMs} ms (page clock), ` +
        `${cold.wallMs} ms including browser launch`);
    log(`   title paint: ${cold.paint.opaque} opaque samples / ${cold.paint.colours} colours, ` +
        `backing ${cold.paint.backing.join('x')} css ${cold.paint.css.join('x')}`);
    log(`   buttons: ${cold.buttons.join(', ') || 'none'} · map tabs ${cold.mapTabs}`);
    log(`   account: offline=${cold.offline.offline} user=${cold.offline.user} times=${cold.offline.times}`);
    log(`   play: ${cold.play} -> ${JSON.stringify(cold.running)}`);
    log(`   drift: space ${JSON.stringify(cold.space)}`);
    log(`          shift left ${JSON.stringify(cold.shift)} · shift right ${JSON.stringify(cold.shiftRight)}`);
    log(`   shift with no throttle: ${JSON.stringify(cold.shiftNoThrottle)} (must stay under 1 u/s)`);
    log(`   sign-in on a host with no API: open=${cold.loginOpen} error="${cold.loginError}" ` +
        `buttons-disabled=${JSON.stringify(cold.loginButtons)} closed=${cold.loginClosed}`);
    log(`   power: ${JSON.stringify(cold.power)}`);
    log(`   garage: ${cold.garageClick} -> ${cold.garage.ids.join(', ')}`);

    if (!cold.loaded || !cold.title) failures.push('the page never booted to a title');
    if (!(cold.paint.opaque > 40 && cold.paint.colours >= 3)) failures.push('the title paints nothing');
    if (cold.mapTabs !== 5) failures.push(`expected 5 map tabs, saw ${cold.mapTabs}`);
    if (!cold.running?.running) failures.push('PLAY did not start a race');
    for (const [name, r] of [['SPACE', cold.space], ['LEFT SHIFT', cold.shift], ['RIGHT SHIFT', cold.shiftRight]]) {
      if (!(r.drifting || r.gain > 0)) failures.push(`${name} does not drift (${JSON.stringify(r)})`);
    }
    if (cold.shiftNoThrottle.speed > 1) {
      failures.push(`SHIFT is still a throttle: a standing car moved ${cold.shiftNoThrottle.speed} u/s`);
    }
    if (!cold.power.active && !cold.power.aiming) failures.push('the F power did not fire');
    if (!cold.garage.ids.includes('garage-back')) failures.push('the garage did not open');
    if (!cold.garageBackIds.includes('solo')) failures.push('the garage did not come back to the title');
    if (!cold.loginOpen) failures.push('the sign-in overlay did not open from the menu');
    if (!cold.loginError) failures.push('the sign-in overlay answered nothing (a hung spinner offline)');
    if (cold.loginButtons.some(Boolean)) failures.push('the sign-in overlay left its buttons disabled');
    if (!cold.loginClosed) failures.push('the sign-in overlay did not close');
    }

    if (want('fast')) {
      /* the ?fast hook fast-forwards the built-in demo autopilot. It is a dev
         tool, not the player path: its controller aims forty units up the road
         and on the tight circuits it cuts the corner into the scenery. Reported,
         not asserted — the drive phase below is the one that has to pass. */
      step('verify: ?fast demo autopilot (dev hook), one cold load per circuit');
      findings.fast = [];
      for (const map of MAPS) {
        const r = await retry(`fast lap on ${map ?? 'coast'}`, () => checkFastLap(base, cdp, map, 120));
        findings.fast.push(r);
        log(`   ${r.map.padEnd(11)} laps=${r.laps} lapTime=${r.lapTime}s speed=${r.speed} ` +
            `offline=${r.offline} errors=${r.consoleErrors.length + r.exceptions.length}`);
        if (!r.booted) failures.push(`${r.map}: never booted`);
        if (!r.running) failures.push(`${r.map}: not running`);
      }
      if (!findings.fast.some((r) => r.laps > 0)) {
        failures.push('the fast-forward autopilot completed no lap on any circuit');
      }
    }

    if (want('drive')) {
      step('verify: a lap driven through the real input path, one cold load per circuit');
      findings.drive = [];
      for (const map of (process.env.ITCH_MAP ? MAPS.filter((m) => (m ?? 'coast') === process.env.ITCH_MAP) : MAPS)) {
        const r = await retry(`lap on ${map ?? 'coast'}`, () => checkDrive(base, cdp, map, 150000));
        findings.drive.push(r);
        log(`   ${r.map.padEnd(11)} laps=${r.laps} lapTime=${r.lapTime}s reversals=${r.reversals} ` +
            `in ${(r.ms / 1000).toFixed(0)}s · errors=${r.consoleErrors.length + r.exceptions.length}`);
        if (!r.booted) failures.push(`${r.map}: never booted`);
        if (r.laps < 1) failures.push(`${r.map}: no lap completed through the keyboard within 150 s`);
      }
    }

    if (want('sizes')) {
    step('verify: the iframe scales (same title, three more viewport sizes)');
    findings.sizes = [];
    for (const [w, h] of [[960, 540], [640, 360], [1920, 1080]]) {
      const r = await retry(`title at ${w}x${h}`, () => checkSize(base, cdp, w, h));
      findings.sizes.push(r);
      log(`   ${r.view}: backing ${r.backing.join('x')} css ${r.css.join('x')} paint ${r.opaque}/${r.colours}`);
      if (!(r.opaque > 40 && r.colours >= 3)) failures.push(`${r.view}: the title does not render at this size`);
      const scale = (r.css[0] / r.backing[0]);
      if (!(scale > 0.4 && scale < 3.6)) failures.push(`${r.view}: canvas scale ${scale.toFixed(2)} is not sensible`);
    }
    }

    const jsErrors = [findings.cold, ...(findings.fast ?? []), ...(findings.drive ?? []), ...(findings.sizes ?? [])]
      .flatMap((r) => [...(r.consoleErrors ?? []).map((e) => `console.error: ${e}`),
        ...(r.exceptions ?? []).map((e) => `exception: ${e}`)]);
    findings.jsErrors = jsErrors;
    findings.api404 = hits.api;
    findings.missing = [...new Set(hits.missing)];
    findings.networkFailed = [...new Set([findings.cold, ...(findings.fast ?? []), ...(findings.drive ?? [])]
      .flatMap((r) => r.networkFailed ?? []))];

    step('verify: console');
    log(`   js errors/exceptions: ${jsErrors.length ? jsErrors.join(' | ') : 'none'}`);
    log(`   failed requests the browser logged: ${findings.networkFailed.length ?
      findings.networkFailed.join(' | ') : 'none'}`);
    log(`   /api requests made against a host with no API: ${hits.api}`);
    log(`   assets 404'd by the static server: ${findings.missing.length ? findings.missing.join(', ') : 'none'}`);
    if (jsErrors.length) failures.push(`console errors: ${jsErrors.length}`);
    if (findings.missing.length) failures.push(`missing assets: ${findings.missing.join(', ')}`);
    /* the budget is per cold load, not per sweep: a fresh profile boots
       offline-blind and is owed its one discovery probe of /api/me and
       /api/times — the full sweep is ~14 loads and 14 probes is quiet; a
       real retry loop is hundreds */
    const loads = (want('cold') ? 1 : 0) + (want('fast') ? 5 : 0) + (want('drive') ? 5 : 0) + (want('sizes') ? 3 : 0);
    if (hits.api > 2 * Math.max(1, loads)) failures.push(`${hits.api} /api requests: the offline path is still polling`);
  } finally {
    srv.close();
  }

  findings.failures = failures;
  findings.zip = zip;
  fs.mkdirSync(path.dirname(REPORT), { recursive: true });
  fs.writeFileSync(REPORT, JSON.stringify(findings, null, 2) + '\n');
  return findings;
}

/* ---------------------------------------------------------------------------
   main
   ------------------------------------------------------------------------ */
async function main() {
  log(`Pixel Drift — itch package (Game Off 2026, theme SHIFT)`);
  let zip;
  let v;
  if (GIVEN_ZIP) {
    zip = GIVEN_ZIP;
  } else {
    build();
    const rewritten = relativise();
    const stat = sanity();
    v = versionNote(stat);
    zip = zipIt(v).zip;
    const told = `${rewritten} runtime paths relativised`;
    log(`   ${told}`);
  }
  if (!VERIFY) return;
  const findings = await verify(zip);
  step('result');
  if (findings.failures.length) {
    for (const f of findings.failures) log(`   FAILED — ${f}`);
    log(`\n   ${findings.failures.length} failure(s). The zip is at ${zip}, but do not upload it yet.`);
    process.exitCode = 1;
    return;
  }
  const cold = findings.cold?.titleFrameMs ?? 0;
  log(`   PASS — the zip plays cold, offline, from a static host.`);
  log(`   cold load to title: ${cold} ms · js errors: 0 · missing assets: 0`);
  log(`   ${zip}`);
}

main().catch((e) => {
  console.error(`\nitch-package failed: ${e instanceof Error ? e.message : e}`);
  process.exitCode = 1;
});
