import * as THREE from 'three';
// https-only: a clean single-scheme site is what web filters and review
// processes expect; the plain-http copy serves nothing they can use
if (location.protocol === 'http:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
  location.replace(`https://${location.host}${location.pathname}${location.search}${location.hash}`);
}

import { buildWorld, MAPS } from './world';
import { createWormAimRing } from './wormFx';
import { Music, trackForMap } from './music';
import { Car } from './car';
import { CAR_NAMES } from './carModel';
import { carStatRows } from './carStats';
import { CAR_POWERS, powerColour } from './powers';
import { Input } from './input';
import { PixelUI, mapAccent } from './pixelui';
import { loadSheet, shadowPatch } from './stack';
import { Sound } from './sound';
import { account } from './account';
import type { LapTracePoint, WishBoard, WishRequest } from './account';
import { buildGhostModel, sampleGhost, ghostEvents } from './ghost';
import { GhostFx } from './ghostFx';
import { traceDriftCombo, driftBonusMs } from './drift';
import { Recorder } from './recorder';
import { installDevKit } from './devkit';

const gameCanvas = document.getElementById('game') as HTMLCanvasElement;
const uiCanvas = document.getElementById('ui') as HTMLCanvasElement;
const bootError = document.getElementById('boot-error') as HTMLDivElement;

const BASE_HEIGHT = 360;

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
      <div id="login-turnstile"></div>
      <div class="login-row">
        <button type="submit" id="login-go">SIGN IN</button>
        <button type="button" id="login-new">CREATE ACCOUNT</button>
        <button type="button" id="login-cancel">CANCEL</button>
      </div>
    </form>`;
  document.body.appendChild(overlay);

  const form = overlay.querySelector('form')!;
  const userEl = overlay.querySelector<HTMLInputElement>('#login-user')!;
  const passEl = overlay.querySelector<HTMLInputElement>('#login-pass')!;
  const errEl = overlay.querySelector<HTMLElement>('#login-error')!;
  const turnstileEl = overlay.querySelector<HTMLElement>('#login-turnstile')!;
  const newBtn = overlay.querySelector<HTMLButtonElement>('#login-new')!;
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
    loadTurnstile(retry);
    armCheck();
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
  newBtn.addEventListener('click', () => void submit('signup'));
  cancelBtn.addEventListener('click', close);

  return { open, isOpen: () => overlay.classList.contains('open') };
})();

/* ---- feature-request board (DOM over the canvas, like the sign-in form) ---
   A temporary feature: the owner wanted a place his players can write down
   what they want and vote on each other's asks. The board is gated by the
   server's `requests` flag, which every open reads again, so it can be closed
   without a redeploy. While hidden it is display:none: out of the
   accessibility tree, holding no focus and stealing no keys. */

const wishlist = (() => {
  const style = document.createElement('style');
  style.textContent = `
#wish-overlay { position: fixed; inset: 0; z-index: 5; display: none;
  place-items: center; background: rgba(12,14,18,0.55);
  font-family: Silkscreen, ui-monospace, monospace; color: #f2eee1; }
#wish-overlay.open { display: grid; }
#wish-board { width: 26em; max-height: 88vh; display: flex; flex-direction: column;
  padding: 1em; background: #14161a; border: 2px solid #f2eee1;
  box-shadow: 4px 4px 0 rgba(8,10,12,0.8); }
#wish-head { display: flex; align-items: center; gap: 0.5em; margin: 0 0 0.7em; }
#wish-head::before { content: ''; width: 0.25em; height: 1em; background: #e0513f; }
#wish-title { margin: 0; font-size: 1em; font-weight: 700; letter-spacing: 0.3em;
  color: #f2eee1; }
#wish-weight { margin-left: auto; align-self: center; font-size: 0.72em;
  font-weight: 700; letter-spacing: 0.1em; }
#wish-hint { margin: 0 0 0.6em; font-size: 0.68em;
  color: rgba(242,238,225,0.45); letter-spacing: 0.08em; }
#wish-close { margin-left: auto; font: inherit; font-size: 0.75em; padding: 0.35em 0.6em;
  cursor: pointer; color: #f2eee1; background: #1c2026;
  border: 2px solid rgba(242,238,225,0.55); }
#wish-close:hover, #wish-close:focus-visible { border-color: #f2eee1; }
#wish-list { list-style: none; margin: 0; padding: 0; overflow-y: auto;
  min-height: 4.5em; max-height: 26em; border-top: 2px solid rgba(242,238,225,0.25);
  border-bottom: 2px solid rgba(242,238,225,0.25); }
#wish-list:empty { display: none; }
.wish-row { display: flex; gap: 0.6em; align-items: flex-start; padding: 0.5em 0.2em;
  border-bottom: 1px solid rgba(242,238,225,0.12); }
.wish-row:last-child { border-bottom: none; }
.wish-vote { flex: 0 0 auto; display: flex; flex-direction: column; align-items: center;
  gap: 0.1em; width: 2.7em; padding: 0.2em 0; font: inherit; font-size: 0.8em;
  line-height: 1.1; cursor: pointer; color: rgba(242,238,225,0.55); background: #0e1013;
  border: 2px solid rgba(242,238,225,0.35); }
.wish-vote:hover:not(:disabled), .wish-vote:focus-visible { border-color: #f2eee1;
  color: #f2eee1; }
.wish-vote.on { color: #f2eee1; background: #e0513f; border-color: #f2eee1; }
.wish-vote:disabled { cursor: default; }
.wish-body { min-width: 0; flex: 1; }
.wish-user { display: block; font-size: 0.72em; color: rgba(242,238,225,0.45); }
.wish-text { display: block; font-size: 0.8em; line-height: 1.35; word-break: break-word; }
.wish-note { margin: 0.7em 0 0; font-size: 0.75em; color: rgba(242,238,225,0.55); }
.wish-del { flex: 0 0 auto; font: inherit; font-size: 0.8em; line-height: 1;
  width: 1.6em; height: 1.6em; padding: 0; cursor: pointer; color: #e0513f;
  background: #0e1013; border: 2px solid rgba(224,81,63,0.55); }
.wish-del:hover, .wish-del:focus-visible { border-color: #e0513f; color: #f2eee1; }
#wish-form { display: flex; gap: 0.5em; margin-top: 0.7em; }
#wish-input { flex: 1; min-width: 0; padding: 0.55em; font: inherit; font-size: 0.8em;
  color: #f2eee1; background: #0e1013; border: 2px solid rgba(242,238,225,0.35);
  caret-color: #e0513f; }
#wish-input:focus { outline: none; border-color: #f2eee1; }
#wish-send { flex: 0 0 auto; font: inherit; font-size: 0.8em; padding: 0.55em 0.8em;
  cursor: pointer; color: #f2eee1; background: #e0513f; border: 2px solid #f2eee1; }
#wish-send:disabled { background: #14161a; color: rgba(242,238,225,0.55); }
#wish-signin { display: block; width: 100%; margin-top: 0.7em; font: inherit;
  font-size: 0.8em; padding: 0.6em; cursor: pointer; color: #f2eee1; background: #14161a;
  border: 2px solid rgba(242,238,225,0.55); }
#wish-signin:hover, #wish-signin:focus-visible { border-color: #f2eee1; }
/* the state line and the way back share one row: the words when the read
   failed, the chip that asks again. No reserved height — an empty line is
   no line at all */
#wish-foot { display: flex; align-items: center; gap: 0.5em; }
#wish-status { margin: 0.6em 0 0; flex: 1; font-size: 0.75em; color: #e0513f; }
#wish-status:empty { margin: 0; }
#wish-retry { flex: 0 0 auto; margin-top: 0.6em; font: inherit; font-size: 0.72em;
  padding: 0.4em 0.7em; cursor: pointer; color: #f2eee1; background: #1c2026;
  border: 2px solid rgba(242,238,225,0.55); }
#wish-retry:hover, #wish-retry:focus-visible { border-color: #f2eee1; }
/* the pre-data line breathes, so "waiting" cannot be read as "empty" */
.wish-note.loading { animation: wish-pulse 1.1s steps(2, jump-none) infinite; }
@keyframes wish-pulse { from { opacity: 0.35; } to { opacity: 1; } }
/* the board's own rows carry flex/block display, so hidden has to be said
   out loud — scoped here, never globally */
#wish-board > [hidden] { display: none !important; }`;
  document.head.appendChild(style);

  const overlay = document.createElement('div');
  overlay.id = 'wish-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'false');
  overlay.setAttribute('aria-labelledby', 'wish-title');
  overlay.innerHTML = `
    <div id="wish-board">
      <div id="wish-head">
        <h2 id="wish-title">REQUESTS</h2>
        <span id="wish-weight" hidden></span>
        <button type="button" id="wish-close">CLOSE</button>
      </div>
      <p id="wish-hint">TOP&nbsp;10 ON A MAP EARNS A VOTE</p>
      <ul id="wish-list"></ul>
      <p id="wish-empty" class="wish-note">NO REQUESTS YET</p>
      <form id="wish-form" novalidate>
        <input id="wish-input" maxlength="80" autocomplete="off" spellcheck="false"
          placeholder="WHAT SHOULD WE BUILD?" aria-label="your feature request" />
        <button type="submit" id="wish-send">POST</button>
      </form>
      <button type="button" id="wish-signin" hidden>SIGN IN TO POST</button>
      <div id="wish-foot">
        <p id="wish-status" aria-live="polite"></p>
        <button type="button" id="wish-retry" hidden>RETRY</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  const listEl = overlay.querySelector<HTMLElement>('#wish-list')!;
  const emptyEl = overlay.querySelector<HTMLElement>('#wish-empty')!;
  const weightEl = overlay.querySelector<HTMLElement>('#wish-weight')!;
  const hintEl = overlay.querySelector<HTMLElement>('#wish-hint')!;
  const formEl = overlay.querySelector<HTMLFormElement>('#wish-form')!;
  const inputEl = overlay.querySelector<HTMLInputElement>('#wish-input')!;
  const sendEl = overlay.querySelector<HTMLButtonElement>('#wish-send')!;
  const signinEl = overlay.querySelector<HTMLButtonElement>('#wish-signin')!;
  const statusEl = overlay.querySelector<HTMLElement>('#wish-status')!;
  const closeEl = overlay.querySelector<HTMLButtonElement>('#wish-close')!;
  const retryEl = overlay.querySelector<HTMLButtonElement>('#wish-retry')!;

  const isOpen = () => overlay.classList.contains('open');
  const say = (text: string) => { statusEl.textContent = text.toUpperCase(); };

  /* The board's one-line state, in the board's own words. Waiting is its own
     state — the read is out, so the panel says so instead of an empty copy it
     is about to contradict — and a guest is never told to write the first
     request: the form is not theirs until they sign in, and SIGN IN TO POST
     is the only honest ask. */
  const LOADING = 'LOADING…';
  function sayEmpty(state: 'loading' | 'empty' | 'none', signedIn: boolean) {
    emptyEl.hidden = state === 'none';
    emptyEl.classList.toggle('loading', state === 'loading');
    emptyEl.textContent = state === 'loading' ? LOADING
      : signedIn ? 'NO REQUESTS YET — WRITE THE FIRST ONE' : 'NO REQUESTS YET';
  }

  /* the competition's numbers as the last payload stated them (temporary:
     delete at submission together with the title card). `canVote` is the
     server's top-10 gate for this account, `maxVotes` the three slots,
     `ended` the frozen board after the deadline — the rows gray on them
     instead of letting a click hit a refusal. */
  let canVote = false;
  let maxVotes = 3;
  let ended = false;

  const rescale = () => {
    overlay.style.fontSize = `${Math.max(8, (8 * innerHeight) / 360)}px`;
  };
  addEventListener('resize', rescale);

  /** one row: the vote chip, then the ask and who wrote it. Text goes in as a
      text node — a wish is a string a stranger typed, never markup. */
  function row(item: WishRequest, signedIn: boolean): HTMLLIElement {
    const li = document.createElement('li');
    li.className = 'wish-row';
    const vote = document.createElement('button');
    vote.type = 'button';
    vote.className = item.voted ? 'wish-vote on' : 'wish-vote';
    vote.dataset.id = item.id;
    const locked = !signedIn || ended || (signedIn && !canVote);
    vote.disabled = locked;
    vote.dataset.locked = locked ? '1' : '0';
    vote.title = !signedIn ? 'sign in to vote'
      : ended ? 'the competition has ended'
      : !canVote ? 'top 10 on any map to vote'
      : item.voted ? 'take your vote back'
      : 'vote for this';
    vote.setAttribute('aria-pressed', item.voted ? 'true' : 'false');
    const caret = document.createElement('span');
    caret.textContent = '^';
    const count = document.createElement('span');
    count.className = 'count';
    count.textContent = String(item.votes);
    vote.append(caret, count);
    const body = document.createElement('div');
    body.className = 'wish-body';
    const who = document.createElement('span');
    who.className = 'wish-user';
    who.textContent = item.username.toUpperCase();
    const what = document.createElement('span');
    what.className = 'wish-text';
    what.textContent = item.text;
    body.append(who, what);
    li.append(vote, body);
    // the owner's broom: admins can strike a wish off the board in place
    if (account.user?.role === 'admin') {
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'wish-del';
      del.title = 'remove this request';
      del.setAttribute('aria-label', `remove request by ${item.username}`);
      del.textContent = 'X';
      del.addEventListener('click', () => { void remove(item.id); });
      li.append(del);
    }
    return li;
  }

  /** the votes this account has on the board, read off the rows' own state —
      after a toggle the payload is stale but the rows are not. Grays the
      chips that would only hit the server's three-slot refusal. */
  function syncVotes() {
    const buttons = [...listEl.querySelectorAll<HTMLButtonElement>('.wish-vote')];
    const used = buttons.filter((b) => b.getAttribute('aria-pressed') === 'true').length;
    for (const b of buttons) {
      if (b.dataset.locked === '1') continue;
      const voted = b.getAttribute('aria-pressed') === 'true';
      b.disabled = !voted && used >= maxVotes;
      b.title = b.disabled ? 'vote for up to three — take one back first'
        : voted ? 'take your vote back'
        : 'vote for this';
    }
  }

  function render(board: WishBoard, signedIn: boolean) {
    // the competition's numbers, so the rows gray instead of refusing blind
    canVote = board.canVote === true;
    maxVotes = board.maxVotes ?? 3;
    ended = !!board.endsAt && Date.parse(board.endsAt) <= Date.now();
    listEl.replaceChildren(...board.requests.map((r) => row(r, signedIn)));
    syncVotes();
    const posting = signedIn && board.enabled;
    sayEmpty(board.requests.length > 0 || !board.enabled ? 'none' : 'empty', signedIn);
    retryEl.hidden = true;
    formEl.hidden = !posting;
    signinEl.hidden = signedIn || !board.enabled;
    sendEl.disabled = ended;              // the server would refuse it anyway
    // the rules, said out loud: the deadline state, the top-10 gate, or the
    // owner's rank system for the ones the leaderboard already doubled. The
    // numerals ride a non-breaking space so a line never ends on "· RANK" and
    // opens with a bare "1"
    hintEl.hidden = !board.enabled;
    hintEl.textContent = ended
      ? 'THE COMPETITION HAS ENDED — THE BOARD IS READ-ONLY'
      : signedIn && !canVote
        ? 'TOP\u00A010 ON ANY MAP TO VOTE'
        : 'ONE REQUEST EACH · VOTE FOR UP TO THREE · EVERY TOP\u00A010 RANK YOU HOLD ADDS TO YOUR VOTE';
    const mult = board.weight ?? 1;
    weightEl.hidden = !(signedIn && board.enabled && mult > 1);
    weightEl.textContent = `YOUR VOTE: ${mult}X`;
    weightEl.style.color = mapAccent(account.map);
    if (!board.enabled) {
      say('the requests board is closed');
      listEl.replaceChildren();
      sayEmpty('none', signedIn);
    }
  }

  async function load() {
    const signedIn = !!account.user;
    sayEmpty('loading', signedIn);         // waiting is a state of its own
    retryEl.hidden = true;
    listEl.replaceChildren();
    const board = await account.fetchRequests();
    if (!isOpen()) return;                 // closed while the answer was out
    if (!board) {
      /* no dead end: the words and, beside them, the chip that asks again */
      say('cannot reach the server');
      retryEl.hidden = false;
      sayEmpty('none', signedIn);
      return;
    }
    if (!statusEl.textContent || statusEl.textContent === 'CANNOT REACH THE SERVER') say('');
    render(board, !!account.user);
  }

  async function vote(button: HTMLButtonElement) {
    const id = button.dataset.id;
    if (!id || button.disabled) return;
    button.disabled = true;
    const r = await account.voteRequest(id);
    if (!r.ok) {
      say(r.error ?? 'vote failed');       // the rule, in the board's voice
      syncVotes();                         // a refused vote must not un-gray a full slot
      return;
    }
    say('');
    button.classList.toggle('on', r.voted === true);
    button.setAttribute('aria-pressed', r.voted ? 'true' : 'false');
    const count = button.querySelector('.count');
    if (count) count.textContent = String(r.votes ?? 0);
    syncVotes();                           // a filled or freed slot regrays the rest
  }

  /** admin only: strike a wish, then pull the board fresh */
  async function remove(id: string) {
    const r = await account.adminRemoveRequest(id);
    if (!r.ok) { say(r.error ?? 'remove failed'); return; }
    say('');
    await load();
  }

  async function submit() {
    if (sendEl.disabled) return;
    const text = inputEl.value.trim();
    if (text.length < 2 || text.length > 80) { say('2 to 80 characters'); return; }
    sendEl.disabled = true;
    const r = await account.postRequest(text);
    sendEl.disabled = false;
    if (!r.ok) { say(r.error ?? 'not sent'); return; }
    say('');
    inputEl.value = '';
    await load();                          // the board is the server's: refetch
    if (isOpen()) inputEl.focus();
  }

  listEl.addEventListener('click', (e) => {
    const button = (e.target as Element).closest<HTMLButtonElement>('.wish-vote');
    if (button) void vote(button);
  });
  formEl.addEventListener('submit', (e) => { e.preventDefault(); void submit(); });
  signinEl.addEventListener('click', () => { close(); loginForm.open(); });
  closeEl.addEventListener('click', close);
  retryEl.addEventListener('click', () => { void load(); });

  /* the game listens on window — keep the board's keys and clicks to itself,
     exactly like the sign-in form, so typing a wish never drives the car */
  addEventListener('keydown', (e) => {
    if (!isOpen()) return;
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
    if (e.target === overlay) close();     // backdrop click closes
  });

  function open() {
    say('');
    overlay.classList.add('open');
    rescale();
    const signedIn = !!account.user;
    formEl.hidden = !signedIn;
    signinEl.hidden = signedIn;
    sayEmpty('loading', signedIn);
    listEl.replaceChildren();              // no stale rows: the server is the board
    void load().then(() => {
      if (!isOpen()) return;
      if (account.user) inputEl.focus();
      else closeEl.focus();
    });
  }
  function close() {
    overlay.classList.remove('open');
    say('');
    inputEl.value = '';
    (document.activeElement as HTMLElement | null)?.blur?.();
  }

  return { open, close, isOpen };
})();

/* ---- garage power clips (DOM <video> over the garage's demo window) ------
   Real in-game footage of each car's power, trimmed to a loop, parked over the
   window the garage's demo animation draws into. The animation keeps drawing
   underneath it: a clip that is missing, will not load, or will not autoplay
   never appears, and the pixel demo is what the band shows. Outside the garage
   the element is display:none and paused, so nothing decodes while you drive. */

const garageClip = (() => {
  /* one clip per car, in CAR_POWERS order */
  const SRC = ['/clips/pearl-drift.webm', '/clips/thunderclap.webm', '/clips/tunnel-2.webm'];

  const style = document.createElement('style');
  /* the film is 16:9 and the band's demo window is a wide strip, so it is
     contained rather than covered: cover cropped the top and bottom of the
     frame away and cut the clip's own gear/speed HUD through the middle of its
     digits. The ink behind it is what fills the sides of the strip. */
  style.textContent = `
#garage-clip { position: fixed; z-index: 4; display: none; object-fit: contain;
  object-position: 50% 50%; background: #15181a;
  image-rendering: pixelated; pointer-events: none; }`;
  document.head.appendChild(style);

  const el = document.createElement('video');
  el.id = 'garage-clip';
  el.muted = true;
  el.loop = true;
  el.playsInline = true;
  el.autoplay = true;
  el.preload = 'auto';
  el.setAttribute('aria-hidden', 'true');
  document.body.appendChild(el);

  let want = -1;      // the clip the garage is asking for
  let loaded = -1;    // the clip the element holds a decoded frame of
  let dead = false;   // this clip will not load or play: show the demo instead
  let shown = false;
  const box = { x: -1, y: -1, w: -1, h: -1 };

  const hide = () => {
    if (!shown) return;
    shown = false;
    el.style.display = 'none';
    el.pause();
  };

  el.addEventListener('canplay', () => { loaded = want; });
  el.addEventListener('error', () => { dead = true; hide(); });

  return {
    /** rect: the demo window in canvas pixels, or null when there is none */
    place(rect: { x: number; y: number; w: number; h: number } | null, car: number) {
      if (!rect) { hide(); return; }
      const v = ((car % SRC.length) + SRC.length) % SRC.length;
      if (v !== want) {
        want = v;
        loaded = -1;
        dead = false;
        el.src = SRC[v];       // a different car is a different film
      }
      /* no decoded frame yet, or a clip this browser refused: the demo is the
         picture, and it is already drawn under here */
      if (dead || loaded !== v) { hide(); return; }

      /* the board is letterboxed inside the window, so the film is placed
         against the canvas' own rect, never against the viewport */
      const r = uiCanvas.getBoundingClientRect();
      const sx = r.width / uiCanvas.width;
      const sy = r.height / uiCanvas.height;
      const x = r.left + rect.x * sx, y = r.top + rect.y * sy, w = rect.w * sx, h = rect.h * sy;
      if (Math.abs(x - box.x) > 0.4 || Math.abs(y - box.y) > 0.4
        || Math.abs(w - box.w) > 0.4 || Math.abs(h - box.h) > 0.4) {
        box.x = x; box.y = y; box.w = w; box.h = h;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.width = `${w}px`;
        el.style.height = `${h}px`;
      }
      if (!shown) { shown = true; el.style.display = 'block'; }
      if (el.paused) void el.play().catch(() => { dead = true; hide(); });
    },
  };
})();

async function boot() {
  /* the shadow sheet is needed only after the world exists, but its fetch and
     decode are free to happen while the world builds */
  const shadowReady = loadSheet('/sprites/shadow.png');
  const params = new URLSearchParams(location.search);
  /* gated features: public on the server, or always on for an admin session */
  const devOn = (name: string) =>
    account.features?.[name] === true || account.user?.role === 'admin';
  // Old multiplayer invites are inert now; drop the dead param from the URL.
  if (params.has('room')) {
    const clean = new URL(location.href);
    clean.searchParams.delete('room');
    history.replaceState(null, '', clean);
  }
  /* arrived from a circuit switch: the boot curtain is up. Drop the marker so a
     refresh lands clean, and keep the flag for the reveal below the fold */
  const covered = params.has('cover');
  if (covered) {
    const clean = new URL(location.href);
    clean.searchParams.delete('cover');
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
  let curtainTimer = -1;
  if (covered) {
    PixelUI.checkerField(uiCanvas);
    curtainTimer = window.setTimeout(() => curtainDown('THE CIRCUIT DID NOT COME UP'), 15000);
  }
  const renderer = new THREE.WebGLRenderer({ canvas: gameCanvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#4e7a45');
  scene.add(new THREE.AmbientLight(0xffffff, 2.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-0.6, 1.2, -0.35);
  scene.add(sun);

  const wantedMap = params.get('map');
  const mapId = MAPS.some((m) => m.id === wantedMap) ? wantedMap! : 'coast';
  const sessionReady = account.refresh(mapId);   // session + this map's leaderboard
  const world = await buildWorld(scene, mapId);
  scene.background = new THREE.Color(world.sky);
  const mapIndex = Math.max(0, MAPS.findIndex((m) => m.id === mapId));
  const overview = params.has('overview');
  // the gantry banner would fight the title lockup on the start screen;
  // it is shown again the moment a run begins
  const setGantryBanner = (on: boolean) => {
    world.group.traverse((o) => { if (o.name === 'gantryBanner') o.visible = on; });
  };
  setGantryBanner(false);
  const car = await new Car().init(world);
  // ?car=N stays for previews and probes; otherwise the player's DEFAULT CAR
  // from SETTINGS is what they start on (PEARL GT until they pick one).
  let defaultCar = 0;
  try {
    const savedCar = Number(localStorage.getItem('pixel-drift:car'));
    if (Number.isInteger(savedCar) && savedCar >= 0 && savedCar < CAR_NAMES.length) defaultCar = savedCar;
  } catch { /* private mode */ }
  const entryCar = Number(params.get('car') ?? 0);
  car.setVariant(Number.isFinite(entryCar) ? entryCar : 0);
  if (!params.has('car')) car.setVariant(defaultCar);
  scene.add(car.group);
  const aimUI = createWormAimRing(CAR_POWERS.find((p) => p.blink)?.blink ?? 22);
  scene.add(aimUI.group);
  const aimRay = new THREE.Raycaster();
  const aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const aimNdc = new THREE.Vector2();
  const aimPoint = new THREE.Vector3();
  const aimAt = (cx: number, cy: number) => {
    const r = gameCanvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    aimNdc.set(((cx - r.left) / r.width) * 2 - 1, -(((cy - r.top) / r.height) * 2 - 1));
    aimRay.setFromCamera(aimNdc, camera);
    aimRay.ray.intersectPlane(aimPlane, aimPoint);
  };
  /** the aimed point, clamped to the power's blink radius around the car */
  const clampedAim = () => {
    const r = car.power.blink ?? 22;
    const dx = aimPoint.x - car.x, dz = aimPoint.z - car.z;
    const d = Math.hypot(dx, dz);
    if (d <= r || d === 0) return { x: aimPoint.x, z: aimPoint.z };
    return { x: car.x + (dx / d) * r, z: car.z + (dz / d) * r };
  };
  const recorder = new Recorder({
    id: mapId,
    name: MAPS[mapIndex]?.name ?? mapId,
    roadHalf: world.roadHalf,
    start: world.start,
    track: world.track,
  }, { fps: params.get('rec') === '120' ? 120 : 60 });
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
  (carShadow.material as THREE.MeshBasicMaterial).opacity = 0.5;
  scene.add(carShadow);

  /* ---- ghost car ----------------------------------------------------------
     The map's best lap replayed as a see-through body, paced by the running
     lap clock. Gated: visible while the server makes the feature public or
     for an admin session. ?ghost=0 is the owner's kill switch, ?ghost=1
     forces it on for visual probes. Built once, on the first visible frame. */
  const ghostParam = params.get('ghost');
  const ghostAllowed = () => ghostParam !== '0' && (ghostParam === '1' || (devOn('ghost') && playerGhost));
  let ghostModel: THREE.Group | null = null;
  let ghostFx: GhostFx | null = null;   // the ghost shows its powers, not a chip
  let ghostEventsSeen = 0;               // power marks the ghost clock has passed
  let ghostBurst = 0;                    // seconds of activation flash left
  const shadowDummy = new THREE.Object3D();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 600);
  const PITCH = THREE.MathUtils.degToRad(50);
  const CAM_DIST = 140;
  let viewHeight = params.has('overview') ? 96 : 14;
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
  const MIN_CANVAS_W = 360;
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
    for (const cv of [gameCanvas, uiCanvas]) {
      if (cv.width !== w) cv.width = w;
      if (cv.height !== h) cv.height = h;
      cv.style.width = `${cw}px`;
      cv.style.height = `${ch}px`;
      cv.style.left = `${left}px`;
      cv.style.top = `${top}px`;
    }
    return { w, h };
  }
  function resize() {
    const { w, h } = fitBoards();
    renderer.setSize(w, h, false);
    layout();
  }
  addEventListener('resize', () => { resize(); ui.resize(); });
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
  const mapTrack = trackForMap(mapId)?.id ?? 'chibi-ninja';
  const wakeAudio = () => {
    sound.wake();
    /* the music only lives inside a race: leaving the map is silence, so the
       keys unlock the context but only a running race starts the song */
    if (running && !music.playing) void music.play(mapTrack);
  };
  window.addEventListener('pointerdown', wakeAudio);
  window.addEventListener('keydown', wakeAudio);
  car.onImpact = (s: number) => {
    sound.impact(s);
    recorder.noteEvent('impact', { strength: s, x: car.x, z: car.z });
  };
  let running = false;
  let laps = 0;
  let acc = 0;   // fixed-step carry; declared before begin so skip can clear it
  const begin = () => {
    if (running) return;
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
    /* the default view rides behind the car: start the lock already behind it, otherwise
       a look left over from the title or the studio angle swings in over the first second */
    chase = true;
    camYaw = car.heading;
    setGantryBanner(true);
    adminPanel = false;
    contestUp = false;   // the card is title furniture; it never rides into a race
    recorder.beginLap({ ...lapInfo(), launch: true });
    sound.start();
    /* the race brings the music with it: the map's own track, from silence */
    if (!music.playing) void music.play(mapTrack);
  };

  const gotoMapAbs = (i: number) => {
    const m = MAPS[Math.max(0, Math.min(MAPS.length - 1, i))];
    const url = new URL(location.href);
    url.searchParams.set('map', m.id);
    url.searchParams.set('cover', '1');
    /* the chequer curtain closes over the circuit being left, and the
       navigation happens under it: the next page boots behind the same
       chequers and reveals from them, so a switch is cover → load → reveal,
       never load → cover → reveal */
    ui.cover(() => { location.href = url.toString(); });
  };
  const gotoMap = (delta: number) => {
    gotoMapAbs((mapIndex + delta + MAPS.length) % MAPS.length);
  };

  const cycleCar = (delta: number) => {
    car.setVariant(car.variant + delta);
  };

  let garage = false;
  let powerInfo = false;
  let settings = false;
  /* the feature-competition card (temporary: delete this whole block at
     submission): the owner's announcement, raised once per browser session
     while the competition is live — guests too — and dismissed by X,
     click-away, Escape or starting a run. The countdown box on the title's
     right side stays up regardless. `contestEndsMs` is the server's one
     deadline constant, carried by the board payload, so the box and the
     cutoff are the same moment. */
  let contestUp = false;
  let contestEndsMs = 0;
  const closeContest = () => {
    contestUp = false;
  };
  /* the full-board modal: one circuit per page so names never truncate, with
     tabs (or A/D) flipping pages and the wheel scrolling the page's rows.
     Data is fetched fresh on open; a stale copy is fine until it lands, and
     while the first answer is out the modal shows the loading dots. */
  let fullBoardOpen = false;
  let fullBoardData: Record<string, { rank: number; username: string; ms: number }[]> | null = null;
  let fullBoardLoading = false;
  let fullScroll = 0;
  let fullPage = 0;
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
    fullPage = 0;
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
     stored best below them predates the gate and came from the
     backwards-WORMHOLE trick — it is dropped, for every player, on load */
  const LAP_FLOOR: Record<string, number> = { coast: 4230, alpine: 4960, sakura: 4840, mesa: 4740, interlagos: 18790 };
  for (const m of MAPS) {
    const floor = LAP_FLOOR[m.id];
    if (!floor) continue;
    try {
      for (const key of [`pixel-drift:best:${m.id}`, `sprite-drift:best:${m.id}`]) {
        const v = Number(localStorage.getItem(key));
        if (v > 0 && v * 1000 < floor) localStorage.removeItem(key);
      }
    } catch { /* private mode */ }
  }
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
      tweenView(14);
      layout();
    }
  };

  /* ---- one action table -------------------------------------------------
     Every chip the UI draws answers to a row here, keyed by the id it pushed
     into ui.buttons. This was a chain of `else if`s, which is how the
     competition card's X shipped drawn, hoverable and inert: the chain had no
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
    { key: 'pick-map-', prefix: true, run: (id) => {
      const i = Math.min(MAPS.length - 1, Math.max(0, Number(id.slice(9)) || 0));
      if (i !== mapIndex) gotoMapAbs(i);
    } },
    { key: 'prev-car', run: () => cycleCar(-1) },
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
    // the temporary wishlist: the server's own dispatch, not a game feature
    { key: 'requests', run: () => {
      powerInfo = false;
      settings = false;
      fullBoardOpen = false;
      wishlist.open();
    } },
    // the card's own X: dismiss for this visit
    { key: 'contest-close', run: () => closeContest() },
    // the competition card's way in: straight to the board, pen in hand
    { key: 'contest-write', run: () => {
      closeContest();
      powerInfo = false;
      settings = false;
      fullBoardOpen = false;
      wishlist.open();
    } },
    { key: 'setting-sound', run: () => sound.toggleMute() },
    // the music's own switch, beside the sound's: same row pattern, two buses
    { key: 'setting-music', run: () => music.toggle() },
    { key: 'setting-ghost', run: () => {
      playerGhost = !playerGhost;
      ghostEventsSeen = 0;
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
    // wipes every map's local best, the current one included
    { key: 'setting-reset', run: () => {
      for (const m of MAPS) {
        try {
          localStorage.removeItem(`pixel-drift:best:${m.id}`);
          localStorage.removeItem(`sprite-drift:best:${m.id}`);
        } catch { /* private mode */ }
      }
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
  if (params.has('skip') || params.has('demo')) begin();

  // keep the title board fresh (and recover from a transient API restart)
  const refreshBoard = () => {
    if (!running && !loginForm.isOpen() && !wishlist.isOpen()) void account.refresh(mapId);
  };
  addEventListener('focus', refreshBoard);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshBoard();
  });

  addEventListener('pointerdown', (e) => {
    if (loginForm.isOpen() || wishlist.isOpen()) return;
    const hit = ui.hit(e.clientX, e.clientY);
    // the competition card is non-modal: a click anywhere that is not one of
    // its own two buttons is a click-away dismissal
    if (contestUp && hit !== 'contest-write' && hit !== 'contest-close') closeContest();
    if (!hit) return;
    if (running) {                 // mid-race the only wired chip is the menu
      if (hit === 'menu') backToTitle();
      return;
    }
    ui.onAction?.(hit);   // only the PLAY button starts a race
  });
  addEventListener('keydown', (e) => {
    if (loginForm.isOpen() || wishlist.isOpen()) return;   // the overlay owns its keys
    /* session keys are single-shot: key auto-repeat would storm them */
    const fresh = !e.repeat;
    // the competition card steps out of the way on Escape, title keys live on
    if (fresh && e.code === 'Escape' && contestUp) { closeContest(); return; }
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
        if (n >= 1 && n <= MAPS.length) { gotoMapAbs(n - 1); return; }
      }
      if (e.code === 'ArrowUp') { cycleCar(1); return; }
      if (e.code === 'ArrowDown') { cycleCar(-1); return; }
    }
  });

  /** confirm an aimed TUNNEL placement and stamp the lap trace */
  const placeWormhole = () => {
    if (!car.aiming) return;
    const a = clampedAim();
    if (car.confirmAim(world, a.x, a.z)) {
      sound.powerLand();   // the snap, once the placement is committed
      recorder.markPower();
      recorder.noteEvent('power');
      lapTrace.push({
        x: +car.x.toFixed(2), z: +car.z.toFixed(2), h: +car.heading.toFixed(2), s: +car.slip.toFixed(2),
        t: Math.round(lapTime * 1000), e: 'blink',
      });
    }
  };

  // drag to orbit (or click to place while the wrap is open)
  let dragging = false, lastX = 0;
  gameCanvas.addEventListener('pointerdown', (e) => {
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
  const puffCanvas = document.createElement('canvas');
  puffCanvas.width = puffCanvas.height = 16;
  {
    const g = puffCanvas.getContext('2d')!;
    const grd = g.createRadialGradient(8, 8, 1, 8, 8, 8);
    grd.addColorStop(0, 'rgba(255,255,255,0.85)');
    grd.addColorStop(0.65, 'rgba(255,255,255,0.3)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 16, 16);
  }
  const puffTex = new THREE.CanvasTexture(puffCanvas);
  puffTex.magFilter = THREE.NearestFilter;
  const puffs: { sprite: THREE.Sprite; life: number; max: number; vx: number; vz: number; vy: number }[] = [];
  for (let i = 0; i < 56; i++) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: puffTex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0,
    }));
    sprite.visible = false;
    scene.add(sprite);
    puffs.push({ sprite, life: 0, max: 1, vx: 0, vz: 0, vy: 0 });
  }
  let puffCursor = 0;
  const puff = (x: number, z: number, vx: number, vz: number, dirt: boolean) => {
    const p = puffs[puffCursor++ % puffs.length];
    p.life = p.max = 0.45 + Math.random() * 0.4;
    p.vx = vx + (Math.random() - 0.5) * 1.3;
    p.vz = vz + (Math.random() - 0.5) * 1.3;
    p.vy = 0.3 + Math.random() * 0.8;
    p.sprite.position.set(x, 0.15, z);
    p.sprite.visible = true;
    p.sprite.scale.setScalar(0.45 + Math.random() * 0.35);
    const m = p.sprite.material as THREE.SpriteMaterial;
    m.color.set(dirt ? '#c8b98f' : '#b9b3a6');
    m.opacity = 0.6;
  };
  const track = world.track;
  let nearest = 0, progress = 0, lapTime = 0, started = false;
  let prevU = 0;
  const bestKey = `pixel-drift:best:${mapId}`;
  let bestTime = Number(
    localStorage.getItem(bestKey) ?? localStorage.getItem(`sprite-drift:best:${mapId}`) ?? 0,
  ) || 0;

  /* ---- lap trace -----------------------------------------------------------
     Samples are kept for the on-screen replay and the local trace API; the
     server validates the trace (server/anticheat.mjs) before the board takes
     the lap. */
  let lapTrace: LapTracePoint[] = [];
  let lastTrace: LapTracePoint[] = [];
  let traceIn = 0;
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
  // the lap bar at the bottom of the HUD: armed the instant a lap completes,
  // independent of whether the server later accepts the trace
  let lapBar: { ms: number; pb: boolean; delta: number | null; driftMs: number } | null = null;
  let lapBarUntil = 0;
  // laps that never reached the board (offline, redeploy, expired session)
  // are kept client-side and sent again here
  const flushLaps = () => {
    void account.flushPending().then((late) => {
      if (late > 0) note(`${late} LAP${late === 1 ? '' : 'S'} SAVED LATE`);
    });
  };
  const resetTrace = () => {
    lapTrace = [];
    traceIn = 0;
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
    world.clearSkid();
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
    tweenView(overview ? 96 : 14);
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
  const STEP = 1 / 120;
  let dustTimer = 0;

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
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, now - last);
    last = now;
    /* dev freeze: the sim stands still while the render keeps running, and a
       queued step lets exactly that many 1/120 ticks through */
    const devFrozen = devkit?.frozen() ?? false;
    const devPending = devFrozen ? (devkit?.takePending() ?? 0) : 0;

    const controls = !running ? { throttle: 0, steer: 0, handbrake: false }
      : params.has('demo') ? autopilot() : input.read();
    /* chase lock: settle camYaw behind the car (car forward is
       (-sin h, -cos h), so the camera yaw matches the heading), shortest way
       round; Q/E takes over as manual look and drops the lock */
    if (chase && input.look !== 0) chase = false;
    if (chase && running && !garage && !overview) {
      let d = car.heading - camYaw;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      // soft when parked, tighter the faster the car goes
      const rate = 1.7 + 3.1 * Math.min(1, Math.abs(car.speed) / 24);
      camYaw += d * (1 - Math.exp(-dt * rate));
    }
    camYaw += input.look * dt * 1.8;
    if (input.zoom !== 0) {
      if (fullBoardOpen) {
        // the wheel belongs to the full board: scroll the page's rows only
        const rows = fullBoardData?.[MAPS[fullPage]?.id]?.length ?? 0;
        fullScroll = Math.max(0, Math.min(fullScroll + Math.round(input.zoom / 0.0015) * 2, Math.max(0, rows - 22)));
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
      } else if (car.aiming) {
        /* the wrap is open: the sim freezes while the aim disc tracks the pointer */
        input.forget('ShiftLeft', 'ShiftRight', 'KeyF', 'KeyV', 'KeyX', 'KeyR');
        aimUI.place(car.x, car.z, car.heading);
        aimUI.marker(aimPoint.x, aimPoint.z);
        aimUI.show(true);
      } else {
        aimUI.show(false);
        acc += dt;
        let steps = 0;
        const stepCap = devFrozen ? devPending : 6;
        while (acc >= STEP && steps++ < stepCap) {
          car.update(STEP, controls, world);
          acc -= STEP;
          const ti = car.trackIndex;
          const tp = track[ti] ?? track[0];
          recorder.tick(STEP, car, controls, {
            progress: ((ti - startIdx + track.length) % track.length) / track.length,
            trackDist: Math.hypot(car.x - tp.x, car.z - tp.z),
          });
        }
        if (devFrozen) acc = 0;   // a stepped frame leaves no remainder behind
        if ((input.consumeKey('ShiftLeft') || input.consumeKey('ShiftRight') || input.consumeKey('KeyF')) && running) {
          const fired = car.activatePower(world);
          if (fired) sound.power(car.power.name);   // every power has a voice
          if (fired && !car.power.aim) {
            recorder.markPower();
            recorder.noteEvent('power');
            if (started) {
              // WORMHOLE lands the car instantly: mark the placement frame so
              // the server can tell an aimed placement from a forged teleport
              const mark = car.power.blink ? 'blink' : 'power';
              lapTrace.push({ x: +car.x.toFixed(2), z: +car.z.toFixed(2), h: +car.heading.toFixed(2), s: +car.slip.toFixed(2), t: Math.round(lapTime * 1000), e: mark });
              if (lapTrace.length > 600) lapTrace.splice(1, 1);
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
    if (!started && Math.hypot(car.x - world.start.x, car.z - world.start.z) > 5) {
      started = true;
      resetTrace();
      lapTrace.push({ x: car.x, z: car.z, t: 0, h: car.heading, s: +car.slip.toFixed(2) });
    }
    if (started && !car.aiming && !input.paused && !devFrozen) {
      lapTime += dt;
      recorder.beginLap(lapInfo());
    }

    // samples the replay trace; the server validates it on submit
    if (started && !input.paused && !devFrozen) {
      traceIn -= dt;
      if (traceIn <= 0) {
        traceIn = 0.2;
        lapTrace.push({ x: +car.x.toFixed(2), z: +car.z.toFixed(2), h: +car.heading.toFixed(2), s: +car.slip.toFixed(2), t: Math.round(lapTime * 1000) });
        if (lapTrace.length > 600) lapTrace.splice(1, 1);
      }
    }

    if (crossed) {
      const ms = Math.round(lapTime * 1000);
      lapTrace.push({ x: car.x, z: car.z, t: ms, h: car.heading, s: +car.slip.toFixed(2) });
      lastTrace = lapTrace.slice();
      /* the drift combo at the line, replayed from the same samples the server
         checks: the slide buys time off the lap clock, and the lap bar, the
         local best and the board all agree because every side runs the same
         rule on the same trace */
      const bonusMs = driftBonusMs(traceDriftCombo(lapTrace, CAR_POWERS[car.variant]));
      const lapMs = Math.max(0, ms - bonusMs);
      const lapSec = lapMs / 1000;
      const prevBest = bestTime;
      lapBar = {
        ms: lapMs,
        pb: prevBest === 0 || lapSec < prevBest,
        delta: prevBest > 0 ? Math.round((lapSec - prevBest) * 1000) : null,
        driftMs: bonusMs,
      };
      lapBarUntil = performance.now() / 1000 + 4;
      if (bestTime === 0 || lapSec < bestTime) {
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
      void account.submitLap(ms, trace, mapId, { car: info.carName, variant: info.variant, proof, driftBonusMs: bonusMs }).then((r) => {
        if (!account.user) warn('SIGN IN TO SAVE LAPS', 2.2);
        else if (!r.ok) warn(r.error ?? 'LAP NOT SAVED');
        else if (r.rank) note(`LAP SAVED · RANK ${r.rank}`);
        else if (r.improved) note('LAP SAVED');
        else note('LAP SAVED · BEST KEPT');
        if (r.ok) flushLaps();   // an older lap may still be waiting
      });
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
    world.update();

    dustTimer -= dt;
    if (dustTimer <= 0 && Math.abs(car.speed) > 4) {
      if (car.drifting || (!car.onRoad && Math.abs(car.speed) > 7)) {
        dustTimer = car.drifting ? 0.035 : 0.07;
        const fx = -Math.sin(car.heading), fz = -Math.cos(car.heading);
        const rx = Math.cos(car.heading), rz = -Math.sin(car.heading);
        puff(car.x - fx * 1.1 + rx * 0.6, car.z - fz * 1.1 + rz * 0.6, -car.vx * 0.1, -car.vz * 0.1, !car.onRoad);
        puff(car.x - fx * 1.1 - rx * 0.6, car.z - fz * 1.1 - rz * 0.6, -car.vx * 0.1, -car.vz * 0.1, !car.onRoad);
      }
    }
    for (const p of puffs) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) { p.sprite.visible = false; continue; }
      p.sprite.position.x += p.vx * dt;
      p.sprite.position.z += p.vz * dt;
      p.sprite.position.y += p.vy * dt;
      p.sprite.scale.multiplyScalar(1 + dt * 1.5);
      (p.sprite.material as THREE.SpriteMaterial).opacity = Math.max(0, (p.life / p.max) * 0.5);
    }

    const wantZoom = 1 + Math.min(0.14, Math.abs(car.speed) * 0.0048);
    speedZoom += (wantZoom - speedZoom) * (1 - Math.exp(-dt * 2.5));
    layout();

    desired.set(
      overview ? 0 : car.x + car.vx * 0.3,
      overview ? 0 : car.groundY * 0.7,
      overview ? 0 : car.z + car.vz * 0.3,
    );
    focus.lerp(desired, 1 - Math.exp(-dt * 7));
    const cx = Math.sin(camYaw) * Math.cos(PITCH) * CAM_DIST;
    const cz = Math.cos(camYaw) * Math.cos(PITCH) * CAM_DIST;
    camera.position.set(focus.x + cx, Math.sin(PITCH) * CAM_DIST, focus.z + cz);
    camera.lookAt(focus.x, focus.y, focus.z);

    shadowDummy.position.set(car.x + 0.22, car.groundY + 0.016, car.z + 0.26);
    shadowDummy.rotation.set(0, car.heading, 0);
    shadowDummy.scale.set(1, 1, 1.3);
    shadowDummy.updateMatrix();
    carShadow.setMatrixAt(0, shadowDummy.matrix);
    carShadow.instanceMatrix.needsUpdate = true;

    /* the ghost rides the same lap clock: no clock, no ghost */
    const ghostLap = account.map === mapId ? account.ghost : null;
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
    const ghostPowers = ghostShown ? ghostEvents(ghostLap!.trace) : [];
    if (ghostShown) {
      const g = ghostLap!;
      const gv = typeof g.variant === 'number' ? g.variant : 0;
      if (!ghostModel) {
        ghostModel = buildGhostModel(gv);
        ghostFx = new GhostFx(ghostModel, gv);
        scene.add(ghostModel);
      }
      const s = sampleGhost(g.trace, lapTime * 1000, ghostTangent);
      ghostModel.visible = s !== null;
      if (s) {
        /* the ghost rides the same ground the car does — on the overpass the
           record climbed, it climbs too, instead of driving under the bridge */
        ghostModel.position.set(s.x, world.groundAt ? world.groundAt(s.x, s.z, s.heading) : 0, s.z);
        ghostModel.rotation.y = s.heading;
      }
      // the record's powers replay on the ghost body itself: the clock inside
      // a mark's window lights the rig up, a freshly crossed mark flashes it
      const tMs = lapTime * 1000;
      const hold = (CAR_POWERS[gv]?.duration ?? 0) * 1000;
      const on = ghostPowers.some((ev) =>
        tMs >= ev.t && tMs < ev.t + (ev.e === 'blink' ? 500 : hold));
      const passed = ghostPowers.filter((ev) => ev.t <= tMs).length;
      if (passed > ghostEventsSeen) ghostBurst = 0.38;
      ghostEventsSeen = passed;
      ghostFx?.update(dt, on, ghostBurst);
    } else if (ghostModel) {
      ghostModel.visible = false;
    }
    ghostBurst = Math.max(0, ghostBurst - dt);

    renderer.render(scene, camera);
    devkit?.update(now * 1000, renderer.info.render.calls, renderer.info.render.triangles);
    ui.draw({
      car, lapTime: started ? lapTime : 0, bestTime, started: running,
      paused: input.paused, laps,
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
          const local = Number(
            localStorage.getItem(`pixel-drift:best:${m.id}`)
              ?? localStorage.getItem(`sprite-drift:best:${m.id}`) ?? 0,
          ) || 0;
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
      /* the feature-competition card (temporary: delete at submission):
         present means show, and only while the deadline is still ahead */
      /* `contest` is the competition being live: the countdown box draws on it
         whether or not the card is up. `contestCard` is the card itself, raised
         once per session — after that the box on the right carries it. */
      contest: contestEndsMs > Date.now() ? { endsAt: contestEndsMs } : undefined,
      contestCard: contestUp && contestEndsMs > Date.now(),
      fullBoard: fullBoardOpen ? {
        maps: MAPS.map((m) => ({
          id: m.id,
          name: m.name,
          rows: fullBoardData?.[m.id] ?? [],
        })),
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
    /* the ui just told us where the garage's demo window landed; the clip goes
       exactly there, and steps aside the moment there is no window */
    garageClip.place(ui.demoWindow, car.variant);
    garageBandTop = ui.garageBandTop;
    /* off the map the car is silent too: no idle murmur under the title, the
       same silent treatment a pause gets */
    sound.update(car, controls.throttle, input.paused || devFrozen || !running);
  };
  frame();
  void sessionReady.then(async () => {
    if (account.user) flushLaps();
    /* the feature-competition card: every title load while the competition
       is live — guests see it too. The board payload carries the server's
       one deadline constant; after it passes the card never shows. */
    const board = await account.fetchRequests();
    const endsAt = board?.enabled && board.endsAt ? Date.parse(board.endsAt) : NaN;
    if (Number.isFinite(endsAt) && endsAt > Date.now() && !running) {
      contestEndsMs = endsAt;
      /* once per browser session: switching maps is a fresh page load, and the
         card must not come back with it — only this session's first entry
         raises the card. After that the countdown box on the right carries
         the deadline until it passes. */
      let seen = false;
      try {
        seen = sessionStorage.getItem('sprite-drift:contest-seen') === '1';
        sessionStorage.setItem('sprite-drift:contest-seen', '1');
      } catch { seen = false; }   // storage refused: the card shows anyway
      contestUp = !seen;
    }
  });

  (window as unknown as { game: unknown }).game = {
    car, world, camera, renderer, scene, account, recorder, ui, sound, music,
    get laps() { return laps; },
    get lapTime() { return lapTime; },
    get started() { return started; },
    get running() { return running; },
    get chase() { return chase; },
    get trace() { return lapTrace; },
    get lastTrace() { return lastTrace; },
    get warning() { return warning; },
    get ghost() { return ghostModel; },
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
  console.error(e);
  /* a failed boot under the curtain: the chequers come down with it, so the
     error is read, not buried behind a flag that never opens */
  uiCanvas.getContext('2d')?.clearRect(0, 0, uiCanvas.width, uiCanvas.height);
  bootError.textContent = e instanceof Error ? (e.stack ?? String(e)) : String(e);
  bootError.style.display = 'block';
});
