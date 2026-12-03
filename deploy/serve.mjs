#!/usr/bin/env node
// Pixel Drift static web server: serves the built bundle (vite build -> dist/)
// and proxies /api to the local sprite-drift-api (127.0.0.1:8790).
// No dependencies. Replaces the old "npm run dev" production unit.
//
//   PORT=5180 DIST=dist API=http://127.0.0.1:8790 node deploy/serve.mjs
import http from 'node:http';
import { createReadStream } from 'node:fs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 5180);
const DIST = path.resolve(ROOT, process.env.DIST || 'dist');
const API = new URL(process.env.API || 'http://127.0.0.1:8790');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav',
  '.wasm': 'application/wasm',
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  /* the old address forwards to the drift.iammridul.me mirror — 302, not
     301, so the move is easy to undo if the mirror ever has to come back */
  const host = (req.headers.host || '').toLowerCase().split(':')[0];
  if (host === 'drift.lucasian.tech') {
    res.writeHead(302, { location: `https://drift.iammridul.me${url.pathname}${url.search}` });
    return res.end();
  }
  if (url.pathname.startsWith('/api/')) return proxy(req, res, url);
  serve(req, res, url);
});

function serve(req, res, url) {
  let file = path.normalize(path.join(DIST, decodeURIComponent(url.pathname)));
  if (!file.startsWith(DIST)) { res.writeHead(403); return res.end(); }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    // unknown extensionless paths get the app shell; everything else is a real 404
    if (path.extname(file) !== '' || !fs.existsSync(path.join(DIST, 'index.html'))) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      return res.end('not found');
    }
    file = path.join(DIST, 'index.html');
  }
  const ext = path.extname(file).toLowerCase();
  const headers = { 'content-type': MIME[ext] || 'application/octet-stream' };
  // hashed vite assets are immutable; the shell must always be fresh
  if (url.pathname.startsWith('/assets/')) headers['cache-control'] = 'public, max-age=31536000, immutable';
  else headers['cache-control'] = 'no-cache';
  headers['content-length'] = fs.statSync(file).size;
  res.writeHead(200, headers);
  createReadStream(file).pipe(res);
}

function proxy(req, res, url) {
  const upstream = http.request({
    hostname: API.hostname, port: API.port, method: req.method,
    path: url.pathname + url.search, headers: { ...req.headers, host: API.host },
  }, (up) => {
    res.writeHead(up.statusCode || 502, up.headers);
    up.pipe(res);
  });
  upstream.on('error', () => {
    res.writeHead(502, { 'content-type': 'text/plain' });
    res.end('api unreachable');
  });
  req.pipe(upstream);
}

server.listen(PORT, '127.0.0.1', () => {
  console.log(`pixel-drift static on http://127.0.0.1:${PORT} (dist: ${DIST}, api: ${API})`);
});
