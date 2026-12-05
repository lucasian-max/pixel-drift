import { defineConfig } from 'vite';

// `SPRITE_API` can point a dev server at another API instance; by default the
// API runs on this machine as the sprite-drift-api user service (Pixel Drift).
const apiTarget = process.env.SPRITE_API || 'http://127.0.0.1:8790';

// DRIFT_DEV=1 marks the dev pipeline's server (the dev worktree on 5181,
// devdrift.lucasian.tech): it moves the port. The matching VITE_DRIFT_DEV=1
// (see deploy/sprite-drift-dev.service) gates the ?dev=1 toolkit inside the
// client bundle. The player-facing vite runs without either — port 5180,
// toolkit inert.
const devPipeline = process.env.DRIFT_DEV === '1';

export default defineConfig(({ mode }) => ({
  ...(mode === 'gamepix' && {
    base: './',
    plugins: [{
      name: 'gamepix-sdk',
      transformIndexHtml: {
        order: 'pre',
        handler: () => [
          { tag: 'script', children: `
window.GamePixConfig = { lifecycle: 'manual' };
try {
  // The SDK wraps Storage.prototype, including calls on sessionStorage.
  const storage = window.sessionStorage;
  window.pixelDriftSession = {
    getItem: storage.getItem.bind(storage),
    setItem: storage.setItem.bind(storage),
    removeItem: storage.removeItem.bind(storage)
  };
} catch {}
`, injectTo: 'head-prepend' },
          { tag: 'script', attrs: { src: 'https://integration.gamepix.com/sdk/v3/gamepix.sdk.js' }, injectTo: 'head-prepend' },
          { tag: 'div', attrs: { id: 'gamepix-loading', role: 'status', style: 'position:fixed;inset:0;z-index:10;display:grid;place-items:center;background:#15181a;color:#f2eee1;font:16px monospace' }, children: 'LOADING PIXEL DRIFT…', injectTo: 'body' },
        ],
      },
    }],
  }),
  server: {
    host: '127.0.0.1',
    port: devPipeline ? 5181 : 5180,
    allowedHosts: ['drift.lucasian.tech', 'devdrift.lucasian.tech', '.lucasian.tech', '.trycloudflare.com', '.cfargotunnel.com'],
    proxy: { '/api': { target: apiTarget, changeOrigin: true, secure: true, ws: true } },
  },
  preview: { host: '0.0.0.0', port: 5181 },
  build: { target: 'es2022', ...(mode === 'gamepix' && { outDir: 'dist-gamepix' }) },
}));
