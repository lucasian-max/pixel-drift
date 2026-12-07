/* src/recorder.ts — records driving runs as imitation-learning data.
 *
 * One episode = one timed lap. Samples are taken at a fixed 60 Hz from the
 * 120 Hz physics loop, so the data is evenly spaced and deterministic.
 *
 * Raw runs live in IndexedDB and export as JSONL (one header, one line per
 * track, one metadata line per lap, one line per step). tools/dataset/
 * converts that into Parquet + NPZ plus a schema/stats bundle.
 *
 * Nothing here reads the DOM except the optional download helper.
 */

import type { Car, CarControls } from './car';
import { layoutId } from './layout-id.mjs';
import { legacyRecordingLayout } from './layout-cutover.mjs';

export interface TrackPoint { x: number; z: number }

export interface RunMap {
  id: string;
  name: string;
  roadHalf: number;
  start: { x: number; z: number; heading: number };
  track: TrackPoint[];
}

interface StoredTrack {
  id: string;
  mapId?: string;
  layout?: string;
  name: string;
  roadHalf: number;
  start: RunMap['start'];
  points: [number, number][];
}

const trackKey = (map: string, layout: string) => `${map}:${layout}`;

function withTrackLayout(track: StoredTrack) {
  const mapId = track.mapId ?? track.id;
  const layout = track.layout ?? layoutId(track.roadHalf, track.start, track.points);
  return { ...track, id: trackKey(mapId, layout), mapId, layout };
}

export type Driver = 'human' | 'autopilot' | 'sim';

/** Raw observation vector, in this exact order. Keep in sync with the docs. */
export const OBS_FIELDS = [
  'x', 'z', 'heading', 'vx', 'vz', 'speed', 'slip', 'steerAngle',
  'groundY', 'pitch', 'drifting', 'onRoad', 'onKerb', 'trackIndex',
  'progress', 'trackDist', 'powerTime', 'powerCd', 'powerCharge',
] as const;

/** Raw action vector: what the player asked for on this tick. */
export const ACT_FIELDS = ['throttle', 'steer', 'handbrake', 'power'] as const;

export const RUN_SCHEMA = 'pixel-drift/runs@1';
export const RUN_GAME_VERSION = 'pixel-drift@1';
export const RUN_FPS = 60;

const DB_NAME = 'pixel-drift-runs';
const LEGACY_DB_NAME = 'sprite-drift-runs';
const DB_VERSION = 1;
const STORE_RUNS = 'episodes';
const STORE_TRACKS = 'tracks';
const MIN_SAMPLES = 20;        // ignore blips under a third of a second
const MAX_MINUTES = 20;

export type InputDevice = 'keyboard' | 'gamepad' | 'mixed';

export interface LapInfo {
  carName: string;
  variant: number;
  power: string;
  driver?: Driver;
  /** signed-in username, or guest */
  player?: string;
  /** last used input device */
  input?: InputDevice;
  /** true for the episode that starts on the grid, before the lap line */
  launch?: boolean;
}

export interface EpisodeEvent {
  step: number;
  t: number;
  kind: 'impact' | 'power' | 'reset' | 'offtrack' | string;
  strength?: number;
  x?: number;
  z?: number;
}

/** Per-lap input activity, sent with the lap to /api/times. A few counters,
 *  no arrays: the server's bot gate reads them (server/botguard.mjs), and a
 *  lap driven with no steering at all cannot be a human lap. */
export interface LapProof {
  /** samples recorded while the lap clock was running */
  samples: number;
  /** samples whose steer was not exactly 0 */
  steer: number;
  /** samples whose throttle was above 0 */
  throttle: number;
}

interface EpisodeStats {
  offTrackSeconds: number;
  powerUses: number;
  impacts: number;
  resets: number;
}

interface Episode {
  id: string;
  index: number;
  mapId: string;
  layout?: string;
  carName: string;
  variant: number;
  power: string;
  driver: Driver;
  player: string;
  input: InputDevice;
  launch: boolean;
  createdAt: string;
  lapMs: number | null;
  complete: boolean;
  uploaded?: boolean;
  events: EpisodeEvent[];
  stats: EpisodeStats | null;
  /** flat obs and act arrays, OBS_FIELDS.length / ACT_FIELDS.length per step */
  obs: number[];
  act: number[];
}

function uid(): string {
  const c = (globalThis as { crypto?: Crypto }).crypto;
  if (c?.randomUUID) return c.randomUUID();
  return `run-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const q3 = (v: number) => Math.round(v * 1000) / 1000;
const q2 = (v: number) => Math.round(v * 100) / 100;

function openDb(name: string = DB_NAME): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null);
      const req = indexedDB.open(name, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_RUNS)) db.createObjectStore(STORE_RUNS, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(STORE_TRACKS)) db.createObjectStore(STORE_TRACKS, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readAll<T>(db: IDBDatabase | null, store: string): Promise<T[]> {
  return new Promise((resolve) => {
    if (!db) return resolve([]);
    try {
      const req = db.transaction(store, 'readonly').objectStore(store).getAll();
      req.onsuccess = () => resolve((req.result ?? []) as T[]);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

function put(db: IDBDatabase | null, store: string, value: unknown): Promise<void> {
  return new Promise((resolve) => {
    if (!db) return resolve();
    try {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(value);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

function deleteOne(db: IDBDatabase | null, store: string, id: string): Promise<void> {
  return new Promise((resolve) => {
    if (!db) return resolve();
    try {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export class Recorder {
  on = true;
  fps = RUN_FPS;
  /** called after an episode is stored, for automatic uploads */
  onEpisode?: (ep: Episode) => void;

  private map: RunMap;
  private uploadFetch: (path: string, init: RequestInit) => Promise<Response>;
  private track: ReturnType<typeof withTrackLayout>;
  private layouts: Record<string, string>;
  private db: IDBDatabase | null = null;
  private ready: Promise<void>;
  private acc = 0;
  private episodeIndex = 0;
  private current: Episode | null = null;
  private completed: Episode[] = [];
  private powerPulse = false;
  private sessionLaps = 0;
  private sessionSamples = 0;
  /** timed input activity of the open lap, for LapProof */
  private lapOpen = false;
  private lapSamples = 0;
  private lapSteer = 0;
  private lapThrottle = 0;

  constructor(map: RunMap, opts: {
    fps?: number;
    fetch?: (path: string, init: RequestInit) => Promise<Response>;
    layouts?: Record<string, string>;
  } = {}) {
    this.map = map;
    this.track = this.describeTrack(map);
    this.layouts = { ...opts.layouts, [map.id]: this.track.layout };
    this.fps = opts.fps === 120 ? 120 : RUN_FPS;
    this.uploadFetch = opts.fetch ?? ((path, init) => fetch(path, init));
    this.ready = this.initStore(this.track);
  }

  private describeTrack(map: RunMap) {
    return withTrackLayout({
      id: map.id, name: map.name, roadHalf: map.roadHalf, start: map.start,
      points: map.track.map(({ x, z }) => [+x.toFixed(2), +z.toFixed(2)]),
    });
  }

  setMap(map: RunMap) {
    this.endLap(null, false);
    this.map = map;
    const track = this.track = this.describeTrack(map);
    this.layouts[map.id] = track.layout;
    this.ready = this.ready.then(() => put(this.db, STORE_TRACKS, track));
  }

  private get maxSamples() {
    return MAX_MINUTES * 60 * this.fps;
  }

  private async initStore(track: Recorder['track']): Promise<void> {
    this.db = await openDb();
    await this.migrateLegacy();
    await put(this.db, STORE_TRACKS, track);
  }

  /** Move runs recorded under the old Sprite Drift database name once. */
  private async migrateLegacy(): Promise<void> {
    if (!this.db) return;
    try {
      const names = await indexedDB.databases?.();
      if (names && !names.some((d) => d.name === LEGACY_DB_NAME)) return;
    } catch {
      /* databases() unsupported; fall through */
    }
    const old = await openDb(LEGACY_DB_NAME);
    if (!old) return;
    const episodes = await readAll<Episode>(old, STORE_RUNS);
    const tracks = await readAll<StoredTrack>(old, STORE_TRACKS);
    old.close();
    if (episodes.length === 0 && tracks.length === 0) {
      try { indexedDB.deleteDatabase(LEGACY_DB_NAME); } catch { /* ignore */ }
      return;
    }
    for (const ep of episodes) await put(this.db, STORE_RUNS, ep);
    for (const track of tracks) await put(this.db, STORE_TRACKS, withTrackLayout(track));
    try { indexedDB.deleteDatabase(LEGACY_DB_NAME); } catch { /* ignore */ }
  }

  /** A press of the power key that actually activated a power. */
  markPower() {
    this.powerPulse = true;
  }

  /** Start an episode if recording, in a lap, and not already inside one. */
  beginLap(info: LapInfo) {
    if (!this.on || this.current) return;
    this.lapOpen = true;
    this.current = {
      id: uid(),
      index: this.episodeIndex++,
      mapId: this.map.id,
      layout: this.track.layout,
      carName: info.carName,
      variant: info.variant,
      power: info.power,
      driver: info.driver ?? 'human',
      player: info.player ?? 'guest',
      input: info.input ?? 'keyboard',
      launch: !!info.launch,
      createdAt: new Date().toISOString(),
      lapMs: null,
      complete: false,
      events: [],
      stats: null,
      obs: [],
      act: [],
    };
  }

  /** Record an impact, power use, reset or other event at the current sample. */
  noteEvent(kind: EpisodeEvent['kind'], data: Pick<EpisodeEvent, 'strength' | 'x' | 'z'> = {}) {
    const ep = this.current;
    if (!ep) return;
    const step = Math.floor(ep.obs.length / OBS_FIELDS.length);
    ep.events.push({ step, t: +(step / this.fps).toFixed(3), kind, ...data });
  }

  /** The open lap's input activity for the server's bot gate, or null when no
   *  lap is open (recorder off, menu, or between laps). Read it before
   *  endLap(), which closes the lap. */
  lapProof(): LapProof | null {
    if (!this.lapOpen) return null;
    return { samples: this.lapSamples, steer: this.lapSteer, throttle: this.lapThrottle };
  }

  /** Close the lap and its current episode. Resets and stops set complete=false. */
  endLap(lapMs: number | null, complete: boolean) {
    this.lapOpen = false;
    this.lapSamples = 0;
    this.lapSteer = 0;
    this.lapThrottle = 0;
    this.closeEpisode(lapMs, complete);
  }

  private closeEpisode(lapMs: number | null, complete: boolean) {
    const ep = this.current;
    if (!ep) return;
    const O = OBS_FIELDS.length, A = ACT_FIELDS.length;
    const samples = Math.floor(ep.obs.length / O);
    ep.lapMs = lapMs;
    ep.complete = complete;
    let off = 0, power = 0;
    for (let i = 0; i < samples; i++) {
      if (ep.obs[i * O + 11] === 0) off++;
      if (ep.act[i * A + 3]) power++;
    }
    ep.stats = {
      offTrackSeconds: +(off / this.fps).toFixed(2),
      powerUses: power,
      impacts: ep.events.filter((e) => e.kind === 'impact').length,
      resets: ep.events.filter((e) => e.kind === 'reset').length,
    };
    this.current = null;
    if (samples < MIN_SAMPLES) return;
    this.completed.push(ep);
    this.sessionSamples += samples;
    if (complete) this.sessionLaps++;

    void put(this.db, STORE_RUNS, ep).then(() => this.onEpisode?.(ep));
  }

  /** Advance the sampler. Call once per physics step with the applied controls. */
  tick(dt: number, car: Car, controls: CarControls, lap: {
    progress: number; trackDist: number; timed: boolean;
  }) {
    if (!this.on) return;
    const step = 1 / this.fps;
    this.acc += dt;
    if (this.acc < step) return;
    this.acc -= step;
    const throttle = q2(controls.throttle), steer = q2(controls.steer);
    if (this.lapOpen && lap.timed) {
      this.lapSamples++;
      if (steer !== 0) this.lapSteer++;
      if (throttle > 0) this.lapThrottle++;
    }
    const ep = this.current;
    if (!ep) return;

    const o = ep.obs;
    o.push(
      q3(car.x), q3(car.z), q3(car.heading), q3(car.vx), q3(car.vz),
      q3(car.speed), q3(car.slip), q3(car.steerAngle), q3(car.groundY),
      q3(car.pitch), car.drifting ? 1 : 0, car.onRoad ? 1 : 0, car.onKerb ? 1 : 0,
      car.trackIndex, q3(lap.progress), q3(lap.trackDist),
      q2(car.powerTime), q2(car.powerCd), q2(car.powerCharge),
    );
    ep.act.push(throttle, steer, controls.handbrake ? 1 : 0, this.powerPulse ? 1 : 0);
    this.powerPulse = false;

    if (o.length / OBS_FIELDS.length >= this.maxSamples) this.closeEpisode(null, false);
  }

  /** Toggle recording; stopping also closes the open lap as incomplete. */
  setEnabled(on: boolean) {
    this.on = on;
    if (!on) this.endLap(this.current?.lapMs ?? null, false);
  }

  /** Runs on the current layouts, as one JSONL string. */
  async exportJsonl(): Promise<string> {
    return this.buildJsonl(await this.collectEpisodes());
  }

  private async collectEpisodes(): Promise<Episode[]> {
    await this.ready;
    const stored = await readAll<Episode>(this.db, STORE_RUNS);
    const tracks = await this.currentTracks();
    const byId = new Map<string, Episode>();
    for (const ep of stored) byId.set(ep.id, ep);
    for (const ep of this.completed) byId.set(ep.id, ep);
    if (this.current) byId.set(this.current.id, { ...this.current, complete: false });
    return [...byId.values()]
      .filter((ep) => tracks.has(ep.mapId) && this.isCurrentLayout(ep))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  private isCurrentLayout(ep: Episode, requireTrace = false): boolean {
    if (!Object.hasOwn(this.layouts, ep.mapId)) return false;
    if (ep.layout != null) return this.layouts[ep.mapId] === ep.layout;
    const stride = OBS_FIELDS.length;
    const samples = Math.floor(ep.obs.length / stride);
    const last = (samples - 1) * stride;
    const trace: [number, number][] | undefined = ep.complete && samples >= 2
      ? [[ep.obs[0], ep.obs[1]], [ep.obs[last], ep.obs[last + 1]]]
      : undefined;
    return this.layouts[ep.mapId] === legacyRecordingLayout(ep.mapId, trace, requireTrace);
  }

  private async currentTracks() {
    await this.ready;
    const savedTracks = await readAll<StoredTrack>(this.db, STORE_TRACKS);
    return new Map([...savedTracks.map(withTrackLayout), this.track]
      .filter((t) => Object.hasOwn(this.layouts, t.mapId) && this.layouts[t.mapId] === t.layout)
      .map((t) => [t.mapId, t]));
  }

  private async buildJsonl(episodes: Episode[]): Promise<string> {
    const tracks = await this.currentTracks();
    const usedMaps = new Set(episodes.map((e) => e.mapId));

    const lines: string[] = [];
    lines.push(JSON.stringify({
      kind: 'header',
      schema: RUN_SCHEMA,
      exportedAt: new Date().toISOString(),
      gameVersion: RUN_GAME_VERSION,
      fps: this.fps,
      physicsHz: 120,
      obs: OBS_FIELDS,
      act: ACT_FIELDS,
      units: {
        x: 'm', z: 'm', heading: 'rad', vx: 'm/s', vz: 'm/s', speed: 'm/s',
        steerAngle: 'rad', trackIndex: 'index', progress: '0..1',
        trackDist: 'm', powerTime: 's', powerCd: 's',
      },
      notes: 'steer +1 = left; power is a one-tick activation pulse; handbrake 0/1.',
    }));
    for (const { mapId, layout, name, roadHalf, start, points } of tracks.values()) {
      if (!usedMaps.has(mapId)) continue;
      lines.push(JSON.stringify({ kind: 'track', id: mapId, layout, name, roadHalf, start, points }));
    }

    const O = OBS_FIELDS.length, A = ACT_FIELDS.length;
    let gi = 0;
    for (const ep of episodes) {
      const n = Math.floor(ep.obs.length / O);
      const index = gi++;
      lines.push(JSON.stringify({
        kind: 'episode',
        id: ep.id,
        index,
        map: ep.mapId,
        layout: this.layouts[ep.mapId],
        car: ep.carName,
        variant: ep.variant,
        power: ep.power,
        driver: ep.driver,
        player: ep.player ?? 'guest',
        input: ep.input ?? 'keyboard',
        launch: !!ep.launch,
        createdAt: ep.createdAt,
        lapMs: ep.lapMs,
        samples: n,
        complete: ep.complete,
        partial: !ep.complete,
        stats: ep.stats,
        events: ep.events,
      }));
      for (let s = 0; s < n; s++) {
        const o = ep.obs.slice(s * O, (s + 1) * O);
        const a = ep.act.slice(s * A, (s + 1) * A);
        lines.push(JSON.stringify({ e: index, s, o, a }));
      }
    }
    return lines.join('\n') + '\n';
  }

  private async postRun(jsonl: string): Promise<{ episodes?: number; bytes?: number }> {
    let body: BodyInit = jsonl;
    let type = 'application/x-ndjson';
    try {
      if (typeof CompressionStream !== 'undefined') {
        const stream = new Blob([jsonl]).stream().pipeThrough(new CompressionStream('gzip'));
        body = await new Response(stream).blob();
        type = 'application/gzip';
      }
    } catch {
      /* send plain JSONL */
    }
    const upload = this.uploadFetch;
    const res = await upload('/api/runs', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': type },
      body,
    });
    if (!res.ok) throw new Error(`upload failed (${res.status})`);
    return await res.json() as { episodes?: number; bytes?: number };
  }

  /** Upload one finished episode (automatic path). */
  async uploadEpisode(ep: Episode): Promise<{ episodes: number; bytes: number }> {
    if (!this.isPendingUpload(ep)) return { episodes: 0, bytes: 0 };
    if (!(await this.currentTracks()).has(ep.mapId)) return { episodes: 0, bytes: 0 };
    const jsonl = await this.buildJsonl([ep]);
    const out = await this.postRun(jsonl);
    await this.markUploaded(ep);
    return { episodes: out.episodes ?? 1, bytes: out.bytes ?? jsonl.length };
  }

  private isPendingUpload(ep: Episode): boolean {
    return !ep.uploaded && ep.player !== 'guest' && ep.id !== this.current?.id && this.isCurrentLayout(ep, true);
  }

  private async markUploaded(ep: Episode): Promise<void> {
    ep.uploaded = true;
    this.completed = this.completed.filter((e) => e.id !== ep.id);
    await put(this.db, STORE_RUNS, ep);
    if (ep.layout != null) await deleteOne(this.db, STORE_RUNS, ep.id);
  }

  /** Retry any saved episode that has not reached the server yet. */
  async uploadPending(): Promise<{ episodes: number }> {
    const episodes = (await this.collectEpisodes())
      .filter((ep) => this.isPendingUpload(ep));
    let sent = 0;
    for (const ep of episodes) {
      try {
        await this.uploadEpisode(ep);
        sent++;
      } catch {
        /* keep it queued for next time */
      }
    }
    return { episodes: sent };
  }

  /** Export and hand the file to the browser. Returns the number of laps. */
  async download(): Promise<number> {
    const jsonl = await this.exportJsonl();
    const laps = new Set(jsonl.match(/"kind":"episode"/g) ?? []).size;
    const blob = new Blob([jsonl], { type: 'application/x-ndjson' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    a.href = url;
    a.download = `pixel-drift-runs-${stamp}.jsonl`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return laps;
  }

  /** Send locally stored episodes on the current layouts to the API as gzipped JSONL. */
  async upload(): Promise<{ episodes: number; bytes: number }> {
    const episodes = (await this.collectEpisodes())
      .filter((ep) => this.isPendingUpload(ep));
    if (episodes.length === 0) return { episodes: 0, bytes: 0 };
    const jsonl = await this.buildJsonl(episodes);
    const out = await this.postRun(jsonl);
    for (const ep of episodes) await this.markUploaded(ep);
    return { episodes: out.episodes ?? episodes.length, bytes: out.bytes ?? jsonl.length };
  }
}
