import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import config from '../vite.config.ts';

const gamePixTags = config({ mode: 'gamepix' }).plugins[0].transformIndexHtml.handler();

test('GamePix captures private session storage before the official SDK loads', () => {
  const [bootstrap, sdk] = gamePixTags;
  assert.equal(bootstrap.injectTo, 'head-prepend');
  assert.equal(sdk.injectTo, 'head-prepend');
  assert.equal(sdk.attrs.src, 'https://integration.gamepix.com/sdk/v3/gamepix.sdk.js');
  assert.equal(config({ mode: 'production' }).plugins, undefined);

  class BrowserStorage extends Map {
    getItem(key) { return this.get(key) ?? null; }
    setItem(key, value) { this.set(key, value); }
    removeItem(key) { this.delete(key); }
  }
  const localStorage = new BrowserStorage();
  const window = { sessionStorage: new BrowserStorage() };
  runInNewContext(bootstrap.children, { window });
  assert.equal(window.GamePixConfig.lifecycle, 'manual');

  const sdkStorage = new Map();
  BrowserStorage.prototype.getItem = (key) => sdkStorage.get(key) ?? null;
  BrowserStorage.prototype.setItem = (key, value) => sdkStorage.set(key, value);
  BrowserStorage.prototype.removeItem = (key) => sdkStorage.delete(key);
  window.sessionStorage.setItem('preference', 'on');
  assert.equal(localStorage.getItem('preference'), 'on');

  window.pixelDriftSession.setItem('session', 'example');
  assert.equal(window.pixelDriftSession.getItem('session'), 'example');
  assert.equal(localStorage.getItem('session'), null);
  window.pixelDriftSession.removeItem('session');
  assert.equal(window.pixelDriftSession.getItem('session'), null);
});

test('GamePix initializes with storage denied by the browser', () => {
  const window = { get sessionStorage() { throw Error('storage denied'); } };
  runInNewContext(gamePixTags[0].children, { window });
  assert.equal(window.GamePixConfig.lifecycle, 'manual');
  assert.equal(window.pixelDriftSession, undefined);
});
