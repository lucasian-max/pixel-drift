/* src/account.ts — tiny account store + leaderboard API client.
   All calls are same-origin against the Vite-proxied /api and never throw:
   network/server failures surface as `offline` (refresh) or an `error`
   message (login/signup/logout). */

import type { LapProof } from './recorder';
import { trackLayouts } from './world';
import { legacyLayoutId } from './layout-id.mjs';
import { MAX_LAP_TIME_MS } from './lap-limits.mjs';

export const clientLayouts = trackLayouts();
const matchesLayout = (map: string, layout?: string) =>
  Object.hasOwn(clientLayouts, map) && clientLayouts[map] === (layout ?? legacyLayoutId(map));
const matchingLayouts = <T>(values: Record<string, T>, layouts?: Record<string, string>) =>
  Object.fromEntries(Object.entries(values).filter(([map]) => matchesLayout(map, layouts?.[map])));

export interface User { id: string; username: string; role?: 'admin' | 'player' }
export interface TimeEntry { rank: number; username: string; ms: number; at: string }
export interface LapTracePoint {
  x: number;
  z: number;
  t: number;
  /** nose heading at the sample, so the ghost doesn't drift to face chords */
  h?: number;
  /** lateral slip at the sample: the drift combo the lap bonus replays */
  s?: number;
  /** power event mark: 'blink' is a WORMHOLE placement frame, 'power' any
      other power firing */
  e?: 'blink' | 'power';
}

export interface AccountResult { ok: boolean; error?: string }
export interface SubmitResult { ok: boolean; rank?: number; improved?: boolean; error?: string }
export interface AdminResult { ok: boolean; removed?: number; error?: string }

/** Public availability of the server's gated features (true = everyone sees it). */
export interface Features { ghost?: boolean; [name: string]: boolean | undefined }

/** The rank-1 lap for one map, replayed as a ghost car. Stored traces are
    compact [x, z, t] triples; t is ms from the lap's start. */
export interface GhostLap {
  username: string;
  layout?: string;
  ms: number;
  trace: number[][] | LapTracePoint[];
  car?: string | null;
  variant?: number | null;
}

interface BoardPayload {
  layout?: string;
  times?: TimeEntry[];
  features?: Features;
  ghost?: GhostLap;
}

const boardGhost = (map: string, board?: BoardPayload) =>
  board?.ghost && matchesLayout(map, board.ghost.layout ?? board.layout) ? board.ghost : null;

interface SavedLapPayload extends BoardPayload {
  bests?: Record<string, number>;
  layouts?: Record<string, string>;
  reason?: string;
}

/* Laps the server never answered. A dropped connection, a redeploy or a session
   that expired mid-race used to lose the lap outright — the driver saw a
   two-second warning and the time was gone. They wait here and go out again on
   the next login or the next saved lap; a lap the server actually *rejected* is
   answered business, not retried. */
interface PendingLap {
  ms: number;
  trace: LapTracePoint[];
  map: string;
  layout?: string;
  car?: string;
  variant?: number;
  /** input activity of the lap; absent on tabs that predate the bot gate */
  proof?: LapProof;
}

const PENDING_KEY = 'pixel-drift:pending-laps';

/* the session cookie is the session on the game's own host; inside a
   cross-origin embed (itch) the browser refuses third-party cookies, so the
   token is also kept here and offered as a Bearer on every call. The cookie
   still leads wherever it works; the token is what carries the embed. */
const SESSION_KEY = 'pixel-drift:session-token';
const gamePixBuild = import.meta.env.MODE === 'gamepix';
declare global {
  interface Window {
    pixelDriftSession?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
  }
}
const sessionStorageForBuild = () => gamePixBuild ? window.pixelDriftSession : localStorage;
let sessionToken: string | null = null;
const rememberSession = (token: string | null) => {
  sessionToken = token;
  try {
    if (token) sessionStorageForBuild()?.setItem(SESSION_KEY, token);
    else sessionStorageForBuild()?.removeItem(SESSION_KEY);
  } catch { /* private mode: the token lives in memory alone */ }
};
try { sessionToken = sessionStorageForBuild()?.getItem(SESSION_KEY) ?? null; } catch { /* private mode */ }
const PENDING_MAX = 8;   // a session's worth; older laps age out first

function readPending(): PendingLap[] {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? (list as PendingLap[]) : [];
  } catch {
    return [];   // unreadable (private mode, hand-edited): start clean
  }
}

function writePending(list: PendingLap[]): void {
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-PENDING_MAX)));
  } catch { /* private mode: the lap is lost, same as before */ }
}

/* server rules (server/store.mjs) */
const USERNAME_RE = /^[a-z0-9_]{3,16}$/;
const PASSWORD_MIN = 8;
const MS_MIN = 1000;   // trusted times; the server allows any real lap

const OFFLINE_MSG = 'cannot reach the server';

function humanError(status: number, code?: string): string {
  switch (status) {
    case 400:
      if (code === 'invalid_username') return 'username must be 3-16 chars: a-z, 0-9, _';
      if (code === 'invalid_password') return 'password must be at least 8 characters';
      return 'invalid input';
    case 401: return 'wrong username or password';
    case 403: return code === 'human_check_failed' ? 'human check failed — try again' : 'not allowed';
    case 409: return 'that username is taken';
    case 429: return 'too many attempts, wait a minute';
    default: return 'server error, try again';
  }
}

interface Read<T> { ok: boolean; status: number; body?: T }

/* A host with nothing behind /api — the itch.io zip, a plain static mirror —
   answers every endpoint with a plain 404 page. That is not a rejection, it is
   a server that is not there, so the first one is read as unreachability and
   remembered: every later call short-circuits instead of hammering the host,
   and the boards say OFFLINE instead of pretending the times never happened.
   An API 404 always carries a JSON error envelope, which is what keeps a
   real refusal a real answer rather than a dead network. */
let noApi = false;

/* the boards and accounts sit on the game's own host: there /api is
   same-origin and stays relative, with the session cookie riding along as it
   always has. Anywhere else — the itch.io embed, a foreign mirror — the
   absolute base reaches the same live API cross-origin, credentials included,
   so a signed-in player on itch sees the real boards and posts real laps; a
   host the API will not answer cross-origin reads as offline, exactly like
   the static mirror always did. */
const SAME_ORIGIN_HOSTS = ['drift.lucasian.tech', 'drift.iammridul.me', 'iammridul.me', 'devdrift.lucasian.tech', 'localhost', '127.0.0.1'];
export const API_BASE = gamePixBuild
  ? (import.meta.env.VITE_GAMEPIX_API_URL || 'https://drift.lucasian.tech').replace(/\/+$/, '')
  : SAME_ORIGIN_HOSTS.includes(location.hostname) ? '' : 'https://drift.lucasian.tech';

export function apiFetch(path: string, init: RequestInit): Promise<Response> {
  const headers = new Headers(init.headers);
  if (sessionToken) headers.set('Authorization', `Bearer ${sessionToken}`);
  return fetch(`${API_BASE}${path}`, {
    ...init, headers,
    credentials: gamePixBuild ? 'omit' : API_BASE ? 'include' : 'same-origin',
  });
}

/** fetch wrapper: resolves for every outcome, rejects nothing. status 0 = network. */
export async function request<T>(path: string, method: 'GET' | 'POST', body?: unknown): Promise<Read<T>> {
  if (noApi) return { ok: false, status: 0 };
  try {
    const r = await apiFetch(path, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (r.status === 204) return { ok: true, status: 204 };
    let parsed: T | undefined;
    try { parsed = (await r.json()) as T; } catch { /* empty or non-JSON body */ }
    if (r.status === 404 && parsed === undefined && path.startsWith('/api/')) {
      noApi = true;
      return { ok: false, status: 0 };
    }
    return { ok: r.ok, status: r.status, body: parsed };
  } catch {
    return { ok: false, status: 0 };
  }
}

let refreshId = 0;

export const account = {
  user: null as User | null,
  /** board the current `times` belong to; one board per map */
  map: 'coast',
  times: [] as TimeEntry[],
  /** gated features the server made public, and this map's ghost payload */
  features: null as Features | null,
  /** the signed-in player's server-validated best ms per map — the source
      the stats page shows instead of whatever the browser claims locally */
  bests: null as Record<string, number> | null,
  ghost: null as GhostLap | null,
  offline: false,
  busy: false,

  /** The board's first answer for this map is still out: the title panel draws
      the loading dots instead of an empty state it is about to contradict. */
  get loading(): boolean { return this.busy && this.times.length === 0; },

  /** A retry the player asked for: forget the sticky "this host has no API"
      verdict so the next read really goes out. The panels' RETRY chip is the
      only caller — without it a static mirror stayed offline for the session. */
  rearm(): void { noApi = false; },

  /** Load session + the leaderboard for one map. A 401 just means signed
      out; only a network/5xx failure flips `offline`. */
  async refresh(map?: string): Promise<void> {
    const id = ++refreshId;
    this.busy = true;
    const boardMap = map ?? this.map;
    const sameMap = boardMap === this.map;
    this.map = boardMap;
    if (!sameMap) {
      this.times = [];
      this.ghost = null;
    }
    let offline = false;
    let user: User | null = null;
    let times: TimeEntry[] = sameMap ? this.times : [];
    let bests: Record<string, number> | null = null;

    const me = await request<SavedLapPayload & { user?: User | null }>('/api/me', 'GET');
    if (me.status === 0 || me.status >= 500) offline = true;
    else if (me.ok) {
      user = me.body?.user ?? null;
      bests = me.body?.bests ? matchingLayouts(me.body.bests, me.body.layouts) : null;
    }

    const board = await request<BoardPayload>(
      `/api/times?map=${encodeURIComponent(boardMap)}`, 'GET',
    );
    if (id !== refreshId) return;
    if (board.status === 0 || board.status >= 500) offline = true;
    else if (board.ok) {
      const matches = matchesLayout(boardMap, board.body?.layout);
      times = matches ? board.body?.times ?? [] : [];
      // the board answers for one map: a missing ghost belongs to that map too
      this.ghost = matches ? boardGhost(boardMap, board.body) : null;
      this.features = board.body?.features ?? me.body?.features ?? this.features;
    } else if (me.ok) {
      this.features = me.body?.features ?? this.features;
      this.ghost = null;
    }

    this.user = user;
    this.times = times;
    this.bests = user ? bests : null;
    this.offline = offline;
    this.busy = false;
  },

  /** The full hierarchy: every map's complete board, every ranked player.
      Null when unreachable — the caller shows offline like the panel does. */
  async fetchAllBoards(): Promise<Record<string, TimeEntry[]> | null> {
    const r = await request<{ all?: Record<string, TimeEntry[]>; layouts?: Record<string, string> }>('/api/times?map=all', 'GET');
    if (r.status === 0 || r.status >= 500 || !r.ok) return null;
    return r.body?.all ? matchingLayouts(r.body.all, r.body.layouts) : null;
  },

  async login(username: string, password: string): Promise<AccountResult> {
    return authPost('/api/login', username, password);
  },

  async signup(username: string, password: string, turnstileToken?: string): Promise<AccountResult> {
    return authPost('/api/signup', username, password, turnstileToken);
  },

  async logout(): Promise<AccountResult> {
    this.busy = true;
    const r = await request<unknown>('/api/logout', 'POST');
    this.busy = false;
    if (!r.ok) return { ok: false, error: OFFLINE_MSG };
    rememberSession(null);
    this.user = null;
    this.bests = null;
    return { ok: true };
  },

  /** Admin only: delete one player's best time on the current board. */
  async adminDeleteTime(map: string, username: string): Promise<AdminResult> {
    return this.adminPost('/api/admin/delete-time', { map, username });
  },

  /** Admin only: wipe one map's board. */
  async adminClearMap(map: string): Promise<AdminResult> {
    return this.adminPost('/api/admin/clear-map', { map });
  },

  async adminPost(path: string, body: Record<string, string>): Promise<AdminResult> {
    const r = await request<BoardPayload & { removed?: number }>(path, 'POST', body);
    if (r.status === 401) this.user = null;
    if (!r.ok) {
      const error = r.status === 403 ? 'admin only' : 'request failed';
      return { ok: false, error };
    }
    if (body.map === this.map) {
      this.times = matchesLayout(body.map, r.body?.layout) ? r.body?.times ?? [] : [];
      // the board moved and this answer carries no line: a ghost from the row
      // that just went away must not keep racing until the next refresh
      this.ghost = null;
    }
    return { ok: true, removed: r.body?.removed };
  },

  /** Post a lap time with its replay trace for one map. Silent no-op when
      signed out or out of range; the board (`times`) refreshes from the
      POST response. `meta` tags the car for the data desk and carries the
      lap's input proof for the server's bot gate (absent when the recorder
      was off, which the server reads as unknown and lets through). */
  async submitLap(
    ms: number,
    trace: LapTracePoint[],
    map?: string,
    meta?: { car: string; variant: number; proof?: LapProof | null; driftBonusMs?: number },
  ): Promise<SubmitResult> {
    if (!this.user) return { ok: false, error: 'sign in to save times' };
    if (!Number.isInteger(ms) || ms < MS_MIN || ms > MAX_LAP_TIME_MS) {
      return { ok: false, error: 'lap time out of range' };
    }
    const lapMap = map ?? this.map;
    const name = this.user.username;
    // the board ranks the drift-discounted time; `ms` posts raw so the
    // anticheat still judges the clock the trace actually kept
    const effMs = ms - (meta?.driftBonusMs ?? 0);
    const previousBest = this.times.find((t) => t.username === name)?.ms;
    const proof = meta?.proof ?? undefined;
    const lap = { ms, trace, map: lapMap, layout: clientLayouts[lapMap], car: meta?.car, variant: meta?.variant, proof };
    const r = await request<SavedLapPayload>('/api/times', 'POST', lap);
    if (!r.ok) {
      if (r.status === 401) this.user = null;   // session expired mid-race
      // no answer at all (offline, redeploy) or signed out mid-lap: the lap is
      // still a lap, so keep it and send it again rather than dropping it
      if (r.status === 0 || r.status === 401 || r.status >= 500) {
        writePending([...readPending(), lap]);
        return { ok: false, error: 'LAP NOT SAVED · WILL RETRY' };
      }
      const reason = typeof r.body?.reason === 'string' ? r.body.reason : 'lap not saved';
      return { ok: false, error: `LAP NOT SAVED · ${reason.toUpperCase()}` };
    }
    const times = matchesLayout(lapMap, r.body?.layout) ? r.body?.times ?? [] : [];
    this.applySavedLap(lapMap, r.body);
    const mine = times.find((t) => t.username === name && t.ms === effMs);
    return { ok: true, rank: mine?.rank, improved: previousBest === undefined || effMs < previousBest };
  },

  applySavedLap(map: string, board?: SavedLapPayload): void {
    if (!board) return;
    if (board.bests) this.bests = matchingLayouts(board.bests, board.layouts);
    if (map !== this.map) return;
    const matches = matchesLayout(map, board.layout);
    this.times = matches ? board.times ?? this.times : [];
    this.features = board.features ?? this.features;
    this.ghost = matches ? boardGhost(map, board) : null;
  },

  /** Send the laps that never got an answer. Returns how many landed. */
  async flushPending(): Promise<number> {
    if (!this.user) return 0;      // they wait for a session that can carry them
    const list = readPending();
    if (!list.length) return 0;
    const answered: PendingLap[] = [];   // laps this flush got a verdict for
    let landed = 0;
    for (const lap of list) {
      const r = await request<SavedLapPayload>('/api/times', 'POST', lap);
      if (r.ok) {
        landed++;
        this.applySavedLap(lap.map, r.body);
        answered.push(lap);
        continue;
      }
      // a 401 means the session is dead, same verdict as submitLap; the laps
      // stay queued for the next signed-in session
      if (r.status === 401) this.user = null;
      // still no answer: keep it. An answered rejection is a finished lap.
      if (r.status === 0 || r.status === 401 || r.status >= 500) continue;
      answered.push(lap);
    }
    // write back by removal, not replacement: a lap queued while this flush's
    // POSTs were in flight is in the store now, and a wholesale write of the
    // flush's own survivors would drop it. Only the answered laps leave.
    const done = new Set(answered.map((l) => JSON.stringify(l)));
    writePending(readPending().filter((l) => !done.has(JSON.stringify(l))));
    return landed;
  },
};

async function authPost(
  path: string,
  username: string,
  password: string,
  turnstileToken?: string,
): Promise<AccountResult> {
  /* validate up front for instant feedback (mirrors the server rules) */
  if (!USERNAME_RE.test(username)) {
    return { ok: false, error: 'username must be 3-16 chars: a-z, 0-9, _' };
  }
  if (password.length < PASSWORD_MIN) {
    return { ok: false, error: 'password must be at least 8 characters' };
  }
  account.busy = true;
  const r = await request<{ user?: User; token?: string; error?: string }>(path, 'POST', {
    username, password,
    ...(turnstileToken ? { turnstileToken } : {}),
  });
  account.busy = false;
  if (!r.ok) {
    return { ok: false, error: r.status === 0 ? OFFLINE_MSG : humanError(r.status, r.body?.error) };
  }
  /* the token is the embed's session: kept client-side, offered as a Bearer */
  rememberSession(r.body?.token ?? null);
  account.user = r.body?.user ?? null;
  account.offline = false;
  void account.refresh(account.map);   // board may only be reachable now that we are online
  return { ok: true };
}
