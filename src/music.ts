/* Pixel Drift's music: licensed tracks, one loop at a time — and each map
 * brings its own.
 *
 * Self-contained on purpose. This module knows nothing about the game — it
 * owns its track table, its own gain chain, and its own persisted settings,
 * and it exposes a five-call API for main.ts to wire in when it is ready:
 * load, play, stop, setVolume, setEnabled, plus duck/unduck for the pause
 * panel.
 *
 * Licensing is not negotiable: every track here is CC BY 4.0, which means the
 * attribution in public/music/CREDITS.md ships with the game and goes on the
 * itch.io page too. Do not add a track to TRACKS without adding it there.
 *
 * The music shares the game's AudioContext (the first keypress unlock) and
 * lands on the sound's music bus, so the mute key and the mix cover it without
 * either module knowing about the other. Without a context it stays silent
 * rather than starting a second one.
 */

export interface Track {
  readonly id: string;
  /** served from public/music; keep it relative so a subpath deploy works */
  readonly url: string;
  readonly title: string;
  readonly artist: string;
  readonly license: string;
  readonly sourceUrl: string;
  /** the map this track belongs to; unset means it belongs to the menu */
  readonly map?: string;
}

/** the licence every candidate here was cleared under */
export const LICENSE = 'CC BY 4.0';

/** the attribution file that ships with the tracks */
export const CREDITS_URL = '/music/CREDITS.md';

/** in the repo's `sprite-drift:` namespace, beside `sprite-drift:muted` */
export const MUSIC_KEY = 'sprite-drift:music';
export const MUSIC_VOLUME_KEY = 'sprite-drift:music-volume';

/** quiet by default: the engine and the powers are the game, music is company */
export const DEFAULT_VOLUME = 0.35;
/** how far the gain drops when the game needs the speakers back */
export const DUCKED = 0.3;

/**
 * The tracks, trimmed to loop points found by correlating each track's head
 * against its own body, loudness-matched to -16 LUFS, and re-encoded to
 * 128 kbps stereo. See public/music/CREDITS.md for the attribution.
 *
 * The first four are the menu's: the house track and its stablemates. The
 * rest are the maps' own — each one picked for the place it plays in: surf
 * for the coast, ice arpeggios for the pass, eastern drums for the
 * blossoms, a glitch western for the desert, and a hard Latin pound for the
 * grand prix circuit.
 */
export const TRACKS: readonly Track[] = [
  {
    id: 'crypto',
    url: '/music/crypto.mp3',
    title: 'Crypto',
    artist: 'Kevin MacLeod',
    license: LICENSE,
    sourceUrl: 'https://incompetech.com/music/royalty-free/',
  },
  {
    id: 'dizzy-spells',
    url: '/music/dizzy-spells.mp3',
    title: 'A Night Of Dizzy Spells',
    artist: 'Eric Skiff',
    license: LICENSE,
    sourceUrl: 'https://ericskiff.com/music/',
  },
  {
    id: 'chibi-ninja',
    url: '/music/chibi-ninja.mp3',
    title: 'Chibi Ninja',
    artist: 'Eric Skiff',
    license: LICENSE,
    sourceUrl: 'https://ericskiff.com/music/',
  },
  {
    id: 'resistors',
    url: '/music/resistors.mp3',
    title: "We're the Resistors",
    artist: 'Eric Skiff',
    license: LICENSE,
    sourceUrl: 'https://ericskiff.com/music/',
  },
  {
    id: 'surf-shimmy',
    url: '/music/surf-shimmy.mp3',
    title: 'Surf Shimmy',
    artist: 'Kevin MacLeod',
    license: LICENSE,
    sourceUrl: 'https://incompetech.com/music/royalty-free/',
    map: 'coast',
  },
  {
    id: 'super-power-cool-dude',
    url: '/music/super-power-cool-dude.mp3',
    title: 'Super Power Cool Dude',
    artist: 'Kevin MacLeod',
    license: LICENSE,
    sourceUrl: 'https://incompetech.com/music/royalty-free/',
    map: 'alpine',
  },
  {
    id: 'mountain-emperor',
    url: '/music/mountain-emperor.mp3',
    title: 'Mountain Emperor',
    artist: 'Kevin MacLeod',
    license: LICENSE,
    sourceUrl: 'https://incompetech.com/music/royalty-free/',
    map: 'sakura',
  },
  {
    id: 'cyborg-ninja',
    url: '/music/cyborg-ninja.mp3',
    title: 'Cyborg Ninja',
    artist: 'Kevin MacLeod',
    license: LICENSE,
    sourceUrl: 'https://incompetech.com/music/royalty-free/',
    map: 'mesa',
  },
  {
    id: 'latin-industries',
    url: '/music/latin-industries.mp3',
    title: 'Latin Industries',
    artist: 'Kevin MacLeod',
    license: LICENSE,
    sourceUrl: 'https://incompetech.com/music/royalty-free/',
    map: 'interlagos',
  },
];

/** the track a map brings its own music in on; the menu keeps the house track */
export function trackForMap(mapId: string): Track | null {
  return TRACKS.find((t) => t.map === mapId) ?? null;
}

/** the track table entry for an id (or the url from the table) */
export function trackOf(idOrUrl: string): Track | null {
  return TRACKS.find((t) => t.id === idOrUrl) ?? TRACKS.find((t) => t.url === idOrUrl) ?? null;
}

/* --------------------------------------------------------------- persistence
   Private mode throws on localStorage, and the game must not care: every read
   falls back to the default and every write is best-effort. */

function read(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

function write(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* private mode */ }
}

export interface MusicOptions {
  /** the game's AudioContext (Sound.context): music shares the gesture unlock */
  readonly context?: () => AudioContext | null;
  /** where to land (Sound.musicBus): under the master, so N mutes it too */
  readonly destination?: () => AudioNode | null;
  /** tests only: a fetch replacement */
  readonly fetchImpl?: (url: string) => Promise<Response>;
}

/**
 * One looping track at a time, with two gains in series: the player's volume,
 * then the duck. Sources are built on demand and thrown away by stop(), so a
 * pause never leaves a buffer playing under the menu.
 */
export class Music {
  private readonly opts: MusicOptions;
  private ctx: AudioContext | null = null;
  private vol: GainNode | null = null;
  private duckNode: GainNode | null = null;
  private src: AudioBufferSourceNode | null = null;
  private track: string | null = null;
  private decodes = new Map<string, AudioBuffer>();
  private inflight = new Map<string, Promise<AudioBuffer | null>>();
  private ducked = false;
  private lastError: string | null = null;

  /** off means no music at all, and it is remembered between visits */
  enabled: boolean;
  /** 0..1 of the player's own level, remembered too */
  volume: number;

  constructor(opts: MusicOptions = {}) {
    this.opts = opts;
    this.enabled = read(MUSIC_KEY) !== '0';
    // an unset key is a default, not a zero: Number(null) is 0, which would
    // silently mute the music for every new player
    const stored = read(MUSIC_VOLUME_KEY);
    const level = stored == null ? Number.NaN : Number(stored);
    this.volume = Number.isFinite(level) && level >= 0 && level <= 1 ? level : DEFAULT_VOLUME;
  }

  /* ---------------------------------------------------------------- reading */

  get tracks(): readonly Track[] { return TRACKS; }
  get playing(): boolean { return this.src != null; }
  get trackId(): string | null { return this.track; }
  /** the last decode or fetch failure, for a probe or a diagnostic */
  get error(): string | null { return this.lastError; }

  /** everything a probe or a settings row wants to know, read-only */
  get state() {
    return {
      enabled: this.enabled,
      volume: this.volume,
      playing: this.playing,
      trackId: this.track,
      ducked: this.ducked,
      decoded: this.decodes.size,
      tracks: TRACKS.length,
      error: this.lastError,
    };
  }

  /* ------------------------------------------------------------- the graph */

  /**
   * Build (once) the gain chain on the game's context. Returns null while the
   * game has not made its context yet — the caller can simply try again on the
   * next gesture rather than opening a second AudioContext of its own.
   */
  private ensure(): AudioContext | null {
    if (this.ctx && this.vol && this.duckNode) return this.ctx;
    const provided = this.opts.context;
    let ctx = provided ? provided() : null;
    if (provided && !ctx) return null;
    if (!ctx) {
      const AC = typeof window !== 'undefined'
        ? window.AudioContext
          ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        : undefined;
      if (!AC) return null;
      ctx = new AC();
    }
    this.ctx = ctx;
    this.vol = ctx.createGain();
    this.vol.gain.value = this.volume;
    this.duckNode = ctx.createGain();
    this.duckNode.gain.value = this.ducked ? DUCKED : 1;
    this.vol.connect(this.duckNode);
    const out = this.opts.destination?.() ?? null;
    this.duckNode.connect(out ?? ctx.destination);
    return ctx;
  }

  /* -------------------------------------------------------------- playing */

  /** decode and cache one track, by id or by the url in the table */
  async load(idOrUrl: string): Promise<AudioBuffer | null> {
    const track = trackOf(idOrUrl);
    if (!track) return null;
    const cached = this.decodes.get(track.id);
    if (cached) return cached;
    const running = this.inflight.get(track.id);
    if (running) return running;
    const ctx = this.ensure();
    if (!ctx) return null;
    const job = (async (): Promise<AudioBuffer | null> => {
      try {
        const res = await (this.opts.fetchImpl ?? fetch)(track.url);
        if (!res.ok) throw new Error(`${track.url}: ${res.status}`);
        const data = await res.arrayBuffer();
        const buf = await ctx.decodeAudioData(data);
        this.decodes.set(track.id, buf);
        return buf;
      } catch (err) {
        this.lastError = err instanceof Error ? err.message : String(err);
        return null;
      } finally {
        this.inflight.delete(track.id);
      }
    })();
    this.inflight.set(track.id, job);
    return job;
  }

  /**
   * Loop a track. Silent and false while music is switched off, or while the
   * game has no context yet — never an error, so main.ts can call it on every
   * gesture without guarding.
   */
  async play(id?: string): Promise<boolean> {
    if (!this.enabled) return false;
    const want = id ?? this.track ?? TRACKS[0].id;
    const buf = await this.load(want);
    const ctx = this.ctx;
    if (!buf || !ctx || !this.vol) return false;
    this.stopSource();
    if (ctx.state === 'suspended') void ctx.resume().catch(() => { /* stays suspended */ });
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(this.vol);
    src.start(ctx.currentTime + 0.02);
    this.src = src;
    this.track = trackOf(want)?.id ?? want;
    return true;
  }

  /** stop and release the looping source; the buffer stays decoded */
  stop() {
    this.stopSource();
  }

  private stopSource() {
    const src = this.src;
    this.src = null;
    if (!src) return;
    try { src.stop(); } catch { /* already stopped */ }
    src.disconnect();
  }

  /* ------------------------------------------------------------- settings */

  setVolume(v: number): number {
    this.volume = Math.max(0, Math.min(1, Number.isFinite(v) ? v : DEFAULT_VOLUME));
    write(MUSIC_VOLUME_KEY, String(this.volume));
    const ctx = this.ctx;
    if (this.vol && ctx) this.vol.gain.setTargetAtTime(this.volume, ctx.currentTime, 0.08);
    return this.volume;
  }

  setEnabled(on: boolean): boolean {
    this.enabled = !!on;
    write(MUSIC_KEY, this.enabled ? '1' : '0');
    if (!this.enabled) this.stop();
    return this.enabled;
  }

  toggle(): boolean {
    return this.setEnabled(!this.enabled);
  }

  /* ---------------------------------------------------------------- ducking */

  /** get out of the way (a pause, a menu): down, not off, so it returns */
  duck(amount = DUCKED, seconds = 0.3) {
    this.ducked = true;
    this.targetDuck(Math.max(0, Math.min(1, amount)), seconds);
  }

  unduck(seconds = 0.6) {
    this.ducked = false;
    this.targetDuck(1, seconds);
  }

  private targetDuck(value: number, seconds: number) {
    const ctx = this.ctx;
    if (!this.duckNode || !ctx) return;
    this.duckNode.gain.setTargetAtTime(value, ctx.currentTime, Math.max(0.01, seconds / 3));
  }

  /** forget the decodes and the graph: for a teardown, not for a pause */
  dispose() {
    this.stop();
    this.vol?.disconnect();
    this.duckNode?.disconnect();
    this.decodes.clear();
    this.vol = null;
    this.duckNode = null;
    this.ctx = null;
  }
}
