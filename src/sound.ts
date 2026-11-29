import type { Car } from './car';
import {
  LIMITER_FRAC, POWER_LAND_EVENTS, burbleEvents, crankHz, engineLevel, engineVoice,
  gearOf, hissLevel, impactEvents, liftEvents, revsOf, sampleRateOf, stingerFor,
  voiceCutoff, voiceHissCentre, voiceSampleGains, voiceSquealCentre, voiceSquealQ,
} from './audio';
import type { EngineVoice, Event, SampleSpec } from './audio';

/**
 * Pixel Drift's soundtrack: the cars, and the powers. The engine is sampled —
 * each car plays a ladder of real onboard loops (a 4C, a Corolla rally car, a
 * Hemi Cuda), fetched once, decoded once, and looped for good; the layers
 * crossfade over the rev range and the playback rate carries the pitch
 * between anchors. Everything else is built: the surfaces are one shared
 * noise buffer, the turbo whistle and the top-end shimmer are oscillators,
 * and the impacts and power stingers are one-shots rendered from the event
 * tables. The numbers it plays live in src/audio.ts; this file is the wiring.
 *
 * Layout: the engine (four looping sources through one lowpass, with a
 * limiter chop on top, plus whatever the car adds — a turbo whistle, a
 * top-end shimmer or whine, an off-throttle bark), and the tyre scrub runs
 * continuously off the car's state. Switching cars rebuilds the whole engine,
 * so each of the three has its own voice and nothing is shared but the filter
 * curve and the noise buffer. Master sits low and a compressor catches the
 * frames where a stinger and an impact land together. Music is not built
 * here: it arrives as its own module and plugs into musicBus, which is under
 * the master, so the mute key silences it too.
 */
export class Sound {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private pump!: DynamicsCompressorNode;

  // engine: one looping sample layer per rev anchor, into one lowpass —
  // rebuilt per car, fetched and decoded once per variant
  private filter!: BiquadFilterNode;
  private engGain!: GainNode;
  private layers: { src: AudioBufferSourceNode; gain: GainNode; spec: SampleSpec }[] = [];
  private sampleBufs = new Map<number, AudioBuffer[]>();
  private loadToken = 0;
  private fetchImpl: typeof fetch;
  private limiterLfo!: OscillatorNode;
  private limiterDepth!: GainNode;
  private voice: EngineVoice = engineVoice(0);
  private voiceOf = -1;

  // what the car adds on top of its stack: a turbo whistle, a high partial
  private turboOsc: OscillatorNode | null = null;
  private turboBp: BiquadFilterNode | null = null;
  private turboGain: GainNode | null = null;
  private highOsc: OscillatorNode | null = null;
  private highGain: GainNode | null = null;
  private spool = 0;         // 0..1, the turbo's wind-up
  private lastLoad = 0;      // last frame's throttle: the lift is a change, not a state
  private lastT = -1;        // for the spool's rate of change
  private nextFlutter = 0;
  private nextBurble = 0;

  // music plugs in here: under the master, so N mutes it with everything else
  private musicGain: GainNode | null = null;

  // surfaces
  private squeal!: GainNode;
  private squealBp!: BiquadFilterNode;

  private hiss!: GainNode;
  private hissBp!: BiquadFilterNode;

  private noiseBuf: AudioBuffer | null = null;
  private lastGear = 1;
  private lastFrac = 0;

  muted = (() => {
    // remembered between visits: a muted tab should not blast on relaunch
    try { return localStorage.getItem('sprite-drift:muted') === '1'; } catch { return false; }
  })();

  /** the samples are fetched the way the tests want them faked, and the way
   *  the browser actually does it when nobody says otherwise */
  constructor(options: { fetchImpl?: typeof fetch } = {}) {
    this.fetchImpl = options.fetchImpl
      ?? (typeof fetch === 'function' ? fetch.bind(globalThis) : undefined as unknown as typeof fetch);
  }

  /** the game's audio context, once it is built: what the music module needs to
   *  share the same unlock, so a first keypress starts both */
  get context() { return this.ctx; }

  /** where music lands: under the master, so it mutes and mixes with the game */
  get musicBus() { return this.musicGain; }

  /** An autostarted race (?skip, ?demo) builds the context with no user
   *  gesture, so it lands suspended and nothing later resumes it. main.ts
   *  calls this on the session's first key press and click; once the context
   *  is running it is a no-op. */
  wake() {
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {});
  }

  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    this.ctx = ctx;

    // master → compressor → speakers: the compressor exists so a power stinger
    // has somewhere to go but up
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.55;
    this.pump = ctx.createDynamicsCompressor();
    this.pump.threshold.value = -16;
    this.pump.knee.value = 10;
    this.pump.ratio.value = 3;
    this.pump.attack.value = 0.004;
    this.pump.release.value = 0.18;
    this.master.connect(this.pump).connect(ctx.destination);

    // music bus: the game's music module connects here, so it rides under the
    // master's mute and level without the music code knowing about either
    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = 1;
    this.musicGain.connect(this.master);

    /* ---- engine ----------------------------------------------------------
       Each order is its own oscillator, tuned to a multiple of the crank
       frequency, and its own gain so the load/revs mix can move per partial.
       One lowpass across the stack does the on-load/off-load timbre. The
       stack itself is the car's: see buildEngine. */
    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = voiceCutoff(engineVoice(0), 0, 0);
    this.filter.Q.value = 1.1;
    this.engGain = ctx.createGain();
    this.engGain.gain.value = 0.0;
    this.filter.connect(this.engGain).connect(this.master);

    /* rev limiter: a wave chopping the engine's gain, silent until the needle
       sits on the stop. Sub-audio, so it reads as a stutter, not a tone — its
       shape and rate are the car's (a sung warble or a hard cut) */
    this.limiterLfo = ctx.createOscillator();
    this.limiterLfo.type = 'square';
    this.limiterLfo.frequency.value = 28;
    this.limiterDepth = ctx.createGain();
    this.limiterDepth.gain.value = 0;
    this.limiterLfo.connect(this.limiterDepth).connect(this.engGain.gain);
    this.limiterLfo.start();

    this.buildEngine(0);

    /* ---- shared noise ---------------------------------------------------- */
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;

    // exhaust and induction: a band of noise riding the engine's load. This is
    // the layer a laptop speaker can actually reproduce when the note sits at 40 Hz
    this.hissBp = ctx.createBiquadFilter();
    this.hissBp.type = 'bandpass';
    this.hissBp.frequency.value = voiceHissCentre(this.voice, 0, 0);
    this.hissBp.Q.value = 1.1;
    this.hiss = ctx.createGain();
    this.hiss.gain.value = 0;
    noise.connect(this.hissBp).connect(this.hiss).connect(this.master);

    // tyre scrub: one wide low band of filtered noise, no sung partial — the
    // old whine was a triangle riding on top, and it is gone on purpose
    this.squealBp = ctx.createBiquadFilter();
    this.squealBp.type = 'bandpass';
    this.squealBp.frequency.value = voiceSquealCentre(this.voice, 0, 0);
    this.squealBp.Q.value = voiceSquealQ(this.voice, 0);
    this.squeal = ctx.createGain();
    this.squeal.gain.value = 0;
    noise.connect(this.squealBp).connect(this.squeal).connect(this.master);

    noise.start();

    // N mutes (M returns to the menu); a held key would toggle it back and forth
    addEventListener('keydown', (e) => {
      if (e.code === 'KeyN' && !e.repeat) this.toggleMute();
    });
  }

  toggleMute() {
    this.muted = !this.muted;
    try { localStorage.setItem('sprite-drift:muted', this.muted ? '1' : '0'); } catch { /* private mode */ }
    const ctx = this.ctx;
    if (ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.55, ctx.currentTime, 0.05);
    return this.muted;
  }

  /* ------------------------------------------------------------- one-shots */

  /** one-shot renderer: every cue in audio.ts is a list of these two shapes */
  private play(events: readonly Event[]) {
    const ctx = this.ctx;
    if (!ctx || this.muted) return;
    const t0 = ctx.currentTime;
    for (const e of events) {
      const at = t0 + e.at;
      const g = ctx.createGain();
      // start from a hair above zero: an exponential ramp cannot leave zero
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(e.gain, at + Math.min(0.006, e.dur * 0.3));
      g.gain.exponentialRampToValueAtTime(0.0008, at + e.dur);
      g.connect(this.master);

      if (e.k === 'tone') {
        const osc = ctx.createOscillator();
        osc.type = e.type;
        osc.frequency.setValueAtTime(e.f, at);
        if (e.to != null) osc.frequency.exponentialRampToValueAtTime(e.to, at + e.dur);
        osc.connect(g);
        osc.start(at);
        osc.stop(at + e.dur + 0.02);
        continue;
      }
      if (!this.noiseBuf) { g.disconnect(); continue; }
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      src.playbackRate.value = e.rate ?? 1;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = e.q;
      bp.frequency.setValueAtTime(e.centre, at);
      if (e.to != null) bp.frequency.exponentialRampToValueAtTime(e.to, at + e.dur);
      src.connect(bp).connect(g);
      src.start(at);
      src.stop(at + e.dur + 0.02);
    }
  }

  /** a hit: thud, knock, crack, and debris once it is hard enough. The thud is
   *  the car's own, so a truck slam and a fibreglass tick are not the same hit */
  impact(strength: number) {
    this.play(impactEvents(strength, this.voiceOf));
  }

  /** a power firing, by the name on the car: TUNNEL, THUNDERCLAP, PEARL DRIFT */
  power(name: string) {
    this.play(stingerFor(name).events);
  }

  /** the aimed blink landing: TUNNEL's snap, after the player has chosen where */
  powerLand() {
    this.play(POWER_LAND_EVENTS);
  }

  /** current gain targets, read-only: master, engine, hiss */
  get levels() {
    return {
      master: this.master ? this.master.gain.value : 0,
      engine: this.engGain ? this.engGain.gain.value : 0,
      hiss: this.hiss ? this.hiss.gain.value : 0,
      squeal: this.squeal ? this.squeal.gain.value : 0,
    };
  }

  /** what the engine is doing right now, read-only — for probes and tests */
  get engineState() {
    return {
      gear: this.lastGear,
      frac: this.lastFrac,
      base: crankHz(revsOf(this.lastFrac, this.voice)),
      cutoff: this.filter ? this.filter.frequency.value : 0,
      limiter: this.limiterDepth ? this.limiterDepth.gain.value : 0,
      spool: this.spool,
      turbo: this.turboGain ? this.turboGain.gain.value : 0,
      high: this.highGain ? this.highGain.gain.value : 0,
    };
  }

  /* ---------------------------------------------------------------- per frame */

  /** build (or rebuild) the engine for a car variant: each of the three cars
   *  has its own ladder of loops and its own extras, so a car switch swaps the
   *  whole voice rather than retuning one. The loops arrive a moment after
   *  the switch — fetched once, then cached — and the engine stays silent
   *  until they land, rather than playing the wrong car's voice */
  private buildEngine(variant: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    this.teardownLayers();
    this.teardownExtras();
    this.voice = engineVoice(variant);
    this.voiceOf = variant;
    this.loadToken++;
    const token = this.loadToken;
    // the limiter is one node for all three; only how it bites changes
    if (this.limiterLfo) {
      this.limiterLfo.type = this.voice.character.limiter.wave;
      this.limiterLfo.frequency.value = this.voice.character.limiter.hz;
    }
    this.spool = 0;
    this.lastLoad = 0;
    this.buildExtras();
    void this.loadLayers(variant, token);
  }

  /** fetch and decode this car's loops, then start them. The token guards the
   *  race: if the car switched again while the bytes were in flight, the
   *  layers belong to a newer build and these are dropped on the floor */
  private async loadLayers(variant: number, token: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    try {
      let bufs = this.sampleBufs.get(variant);
      if (!bufs) {
        bufs = await Promise.all(this.voice.samples.map(async (s) => {
          const res = await this.fetchImpl(s.url);
          if (!res.ok) throw new Error(`engines: ${s.url} answered ${res.status}`);
          return await ctx.decodeAudioData(await res.arrayBuffer());
        }));
        this.sampleBufs.set(variant, bufs);
      }
      if (token !== this.loadToken || !this.ctx) return;
      for (let i = 0; i < this.voice.samples.length; i++) {
        const spec = this.voice.samples[i];
        const src = ctx.createBufferSource();
        src.buffer = bufs[i];
        src.loop = true;
        src.playbackRate.value = 1;
        const gain = ctx.createGain();
        gain.gain.value = 0;
        src.connect(gain).connect(this.filter);
        src.start();
        this.layers.push({ src, gain, spec });
      }
    } catch { /* no loops, no note: the surfaces and the cues carry on */ }
  }

  private teardownLayers() {
    for (const L of this.layers) {
      try { L.src.stop(); } catch { /* already stopped */ }
      L.src.disconnect();
      L.gain.disconnect();
    }
    this.layers.length = 0;
  }

  /** the car's own top end, built with the stack and silent until the car asks
   *  for it: a turbo whistle through its own narrow band, or the high partial
   *  that only opens at the top of a gearband */
  private buildExtras() {
    const ctx = this.ctx;
    if (!ctx) return;
    const ch = this.voice.character;
    if (ch.turbo) {
      const tr = ch.turbo;
      this.turboOsc = ctx.createOscillator();
      this.turboOsc.type = 'sine';
      this.turboOsc.frequency.value = tr.from;
      this.turboBp = ctx.createBiquadFilter();
      this.turboBp.type = 'bandpass';
      this.turboBp.frequency.value = tr.from;
      this.turboBp.Q.value = tr.q;
      this.turboGain = ctx.createGain();
      this.turboGain.gain.value = 0;
      this.turboOsc.connect(this.turboBp).connect(this.turboGain).connect(this.master);
      this.turboOsc.start();
    }
    if (ch.high) {
      this.highOsc = ctx.createOscillator();
      this.highOsc.type = ch.high.type;
      this.highOsc.frequency.value = crankHz(revsOf(0, this.voice)) * ch.high.order;
      this.highGain = ctx.createGain();
      this.highGain.gain.value = 0;
      this.highOsc.connect(this.highGain).connect(this.master);
      this.highOsc.start();
    }
  }

  private teardownExtras() {
    for (const osc of [this.turboOsc, this.highOsc]) {
      if (!osc) continue;
      try { osc.stop(); } catch { /* already stopped */ }
      osc.disconnect();
    }
    this.turboBp?.disconnect();
    this.turboGain?.disconnect();
    this.highGain?.disconnect();
    this.turboOsc = null;
    this.turboBp = null;
    this.turboGain = null;
    this.highOsc = null;
    this.highGain = null;
  }

  update(car: Car, throttle: number, paused: boolean) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    /* a different car is a different engine: rebuild the stack once, on the
       frame the variant changes, never mid-drive */
    if (car.variant !== this.voiceOf) this.buildEngine(car.variant);
    const gear = gearOf(car.speed);
    const { reverse, kmh } = gear;
    // reverse has one long band rather than six: the note sits low and rises
    const frac = reverse ? Math.min(1, kmh / 14) : gear.frac;
    this.lastFrac = frac;
    this.lastGear = gear.gear;
    const base = crankHz(revsOf(frac, this.voice));
    const load = paused ? 0 : Math.min(1, Math.abs(throttle));
    const ch = this.voice.character;
    // frame time, for the turbo's wind-up: it is a rate, not a level
    const dt = this.lastT < 0 ? 0 : Math.min(0.1, Math.max(0, t - this.lastT));
    this.lastT = t;

    /* engine: the ladder crossfades over the rev range — the layer whose
       anchor the needle sits on is the voice, its neighbours hand over at
       the midpoints, and the playback rate carries the pitch between them,
       so the shift drops the note and the climb reads as real revs */
    const gains = voiceSampleGains(this.voice, revsOf(frac, this.voice));
    for (let i = 0; i < this.layers.length; i++) {
      this.layers[i].src.playbackRate.setTargetAtTime(
        sampleRateOf(this.layers[i].spec, revsOf(frac, this.voice)), t, 0.05);
      this.layers[i].gain.gain.setTargetAtTime(gains[i], t, 0.06);
    }
    this.filter.frequency.setTargetAtTime(voiceCutoff(this.voice, frac, load), t, 0.08);

    const level = paused ? 0 : engineLevel(kmh, throttle);
    this.engGain.gain.setTargetAtTime(level, t, 0.08);
    this.hissBp.frequency.setTargetAtTime(voiceHissCentre(this.voice, frac, load), t, 0.08);
    this.hiss.gain.setTargetAtTime(paused ? 0 : level * hissLevel(load) * ch.intake, t, 0.08);
    const onLimit = !paused && !reverse && frac > LIMITER_FRAC && load > 0.55;
    this.limiterDepth.gain.setTargetAtTime(onLimit ? level * ch.limiter.depth : 0, t, 0.02);

    /* the top-end partial: nothing at the bottom of a band, opening as the
       needle climbs past this car's threshold — a bloom on the pearl, a bite
       on the truck */
    if (ch.high && this.highOsc && this.highGain) {
      const hi = ch.high;
      this.highOsc.frequency.setTargetAtTime(base * hi.order, t, 0.05);
      const room = Math.max(0.01, 1 - hi.from);
      const on = Math.max(0, Math.min(1, (frac - hi.from) / room));
      this.highGain.gain.setTargetAtTime(on * on * hi.gain * (paused ? 0 : 0.6 + 0.4 * load), t, hi.bloom);
    }

    /* the turbo: sustained throttle winds it up, a shut throttle lets it go.
       The whistle rides the engine level so it can never sit on top of it */
    if (ch.turbo && this.turboOsc && this.turboBp && this.turboGain) {
      const tr = ch.turbo;
      const held = !paused && load > 0.45 && kmh > 4;
      this.spool = Math.max(0, Math.min(1, this.spool + dt * (held ? 1 / tr.spool : -1 / tr.bleed)));
      const hz = tr.from + (tr.to - tr.from) * Math.pow(this.spool, 0.7);
      this.turboOsc.frequency.setTargetAtTime(hz, t, 0.06);
      this.turboBp.frequency.setTargetAtTime(hz, t, 0.06);
      const air = 0.55 + 0.45 * Math.min(1, kmh / 60);
      this.turboGain.gain.setTargetAtTime(this.spool * this.spool * tr.gain * air, t, 0.05);
    }

    /* the throttle shutting is an event, not a state: the wastegate barks the
       moment it closes, and the overrun burbles after it. Both are throttled by
       their own cooldowns so a jittery pedal cannot turn them into a cue */
    const shut = !paused && ch.lift > 0 && load <= 0.2 && this.lastLoad > 0.45 && kmh > 3;
    if (shut && t > this.nextFlutter) {
      this.nextFlutter = t + 0.4;
      this.play(liftEvents(this.voiceOf));
    }
    if (!paused && ch.lift > 0 && load <= 0.15 && kmh > 18 && t > this.nextBurble) {
      this.nextBurble = t + 0.30 + Math.random() * 0.55;
      this.play(burbleEvents(this.voiceOf));
    }
    this.lastLoad = load;

    /* the scrub: low, wide and gentle — it leans in as the slide builds and
       lets go slower than it grabs, and its colour is the car's tyres */
    const slip = Math.max(0, car.slip);
    const scrub = paused || !car.onRoad ? 0
      : Math.min(0.05, Math.pow(Math.min(1, slip / 6), 1.3) * Math.min(1, kmh / 25) * 0.05 * ch.scrub.level);
    this.squeal.gain.setTargetAtTime(scrub, t, scrub > 0 ? 0.05 : 0.12);
    this.squealBp.frequency.setTargetAtTime(voiceSquealCentre(this.voice, slip, kmh), t, 0.04);
    this.squealBp.Q.setTargetAtTime(voiceSquealQ(this.voice, slip), t, 0.06);
  }
}
