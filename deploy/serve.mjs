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
const INDEX = process.env.INDEX || 'index.html';
const API = new URL(process.env.API || 'http://127.0.0.1:8790');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav',
  '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.wasm': 'application/wasm',
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  if (url.pathname.startsWith('/api/')) return proxy(req, res, url);
  serve(req, res, url);
});

function serve(req, res, url) {
  let file = path.normalize(path.join(DIST, decodeURIComponent(url.pathname)));
  if (!file.startsWith(DIST)) { res.writeHead(403); return res.end(); }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    // unknown extensionless paths get the app shell; everything else is a real 404
    const fallback = path.join(DIST, INDEX);
    if (path.extname(file) !== '' || !fs.existsSync(fallback)) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      return res.end('not found');
    }
    file = fallback;
  }
  const ext = path.extname(file).toLowerCase();
  const headers = { 'content-type': MIME[ext] || 'application/octet-stream' };
  // hashed vite assets are immutable; the shell must always be fresh
  if (url.pathname.startsWith('/assets/')) headers['cache-control'] = 'public, max-age=31536000, immutable';
  else headers['cache-control'] = 'no-cache';
  const size = fs.statSync(file).size;
  headers['content-length'] = size;
  headers['accept-ranges'] = 'bytes';
  let status = 200, streamOptions;
  // Safari probes MP4s with bytes=0-1 and seeks with further byte ranges.
  // Ignore multipart/malformed ranges and unknown If-Range validators.
  const range = !req.headers['if-range'] && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= size) {
      res.writeHead(416, { ...headers, 'content-range': `bytes */${size}`, 'content-length': 0 });
      return res.end();
    }
    status = 206;
    headers['content-range'] = `bytes ${start}-${end}/${size}`;
    headers['content-length'] = end - start + 1;
    streamOptions = { start, end };
  }
  res.writeHead(status, headers);
  if (req.method === 'HEAD') return res.end();
  createReadStream(file, streamOptions).pipe(res);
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

// Forward the room socket through the same origin as HTTP API requests.
server.on('upgrade', (req, socket, head) => {
  const url = new URL(req.url || '/', 'http://localhost');
  if (url.pathname !== '/api/ws') { socket.destroy(); return; }
  const upstream = http.request({
    hostname: API.hostname, port: API.port, method: req.method,
    path: url.pathname + url.search, headers: { ...req.headers, host: API.host },
  });
  upstream.on('upgrade', (res, peer, upstreamHead) => {
    socket.write(`HTTP/1.1 ${res.statusCode} ${res.statusMessage}\r\n`);
    for (let i = 0; i < res.rawHeaders.length; i += 2) {
      socket.write(`${res.rawHeaders[i]}: ${res.rawHeaders[i + 1]}\r\n`);
    }
    socket.write('\r\n');
    if (upstreamHead.length) socket.write(upstreamHead);
    if (head.length) peer.write(head);
    socket.on('error', () => peer.destroy());
    peer.on('error', () => socket.destroy());
    socket.on('close', () => peer.destroy());
    peer.on('close', () => socket.destroy());
    socket.pipe(peer).pipe(socket);
  });
  upstream.on('response', (res) => { res.resume(); socket.destroy(); });
  upstream.on('error', () => socket.destroy());
  socket.on('error', () => upstream.destroy());
  socket.on('close', () => upstream.destroy());
  upstream.end();
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`pixel-drift static on http://127.0.0.1:${PORT} (dist: ${DIST}, api: ${API})`);
});
