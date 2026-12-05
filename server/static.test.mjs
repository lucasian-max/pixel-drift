import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { fileURLToPath } from 'node:url';

test('production static server supports browser video range requests', { timeout: 15000 }, async (t) => {
  const probe = net.createServer();
  probe.listen(0, '127.0.0.1'); await once(probe, 'listening');
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  const dir = mkdtempSync(path.join(tmpdir(), 'pixel-static-'));
  const bytes = Buffer.from('0123456789abcdef');
  for (const ext of ['mp4', 'webm']) writeFileSync(path.join(dir, `clip.${ext}`), bytes);
  writeFileSync(path.join(dir, 'index.html'), 'app shell');
  const web = spawn(process.execPath, ['deploy/serve.mjs'], {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    env: { ...process.env, PORT: String(port), DIST: dir },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let logs = '';
  web.stdout.on('data', b => { logs += b; });
  web.stderr.on('data', b => { logs += b; });
  t.after(async () => {
    if (web.exitCode === null) {
      const exited = once(web, 'exit'); web.kill('SIGTERM'); await exited;
    }
    rmSync(dir, { recursive: true, force: true });
  });
  for (let i = 0; i < 100 && !logs.includes('static on'); i++) {
    await new Promise(resolve => setTimeout(resolve, 20));
    if (web.exitCode !== null) assert.fail(logs);
  }
  assert.match(logs, /static on/);
  const base = `http://127.0.0.1:${port}`;
  for (const [ext, mime] of [['mp4', 'video/mp4'], ['webm', 'video/webm']]) {
    const full = await fetch(`${base}/clip.${ext}`);
    assert.equal(full.status, 200);
    assert.equal(full.headers.get('content-type'), mime);
    assert.equal(full.headers.get('content-length'), '16');
    assert.equal(full.headers.get('accept-ranges'), 'bytes');
    assert.deepEqual(Buffer.from(await full.arrayBuffer()), bytes);
    for (const [range, start, end] of [['0-1', 0, 1], ['3-7', 3, 7], ['10-', 10, 15], ['-4', 12, 15], ['10-99', 10, 15]]) {
      const res = await fetch(`${base}/clip.${ext}`, { headers: { Range: `bytes=${range}` } });
      assert.equal(res.status, 206, range);
      assert.equal(res.headers.get('content-type'), mime);
      assert.equal(res.headers.get('content-range'), `bytes ${start}-${end}/16`);
      assert.equal(res.headers.get('content-length'), String(end - start + 1));
      assert.deepEqual(Buffer.from(await res.arrayBuffer()), bytes.subarray(start, end + 1));
    }
    for (const range of ['16-', '8-3', '-0']) {
      const res = await fetch(`${base}/clip.${ext}`, { headers: { Range: `bytes=${range}` } });
      assert.equal(res.status, 416, range);
      assert.equal(res.headers.get('content-range'), 'bytes */16');
      assert.equal(await res.text(), '');
    }
    const head = await fetch(`${base}/clip.${ext}`, { method: 'HEAD', headers: { Range: 'bytes=0-1' } });
    assert.equal(head.status, 206);
    assert.equal(head.headers.get('content-length'), '2');
    assert.equal(await head.text(), '');
  }
  assert.equal((await fetch(`${base}/missing.mp4`)).status, 404);
  assert.equal(await (await fetch(`${base}/garage`)).text(), 'app shell');
});
