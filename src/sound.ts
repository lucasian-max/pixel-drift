import type { Car } from './car';
import {
  LIMITER_FRAC, POWER_LAND_EVENTS, burbleEvents, crankHz, engineLevel, engineVoice, firingHz,
  gearOf, hissLevel, impactEvents, liftEvents, revsOf, stingerFor,
  voiceCutoff, voiceHissCentre, voiceSquealCentre, voiceSquealQ,
} from './audio';
import type { EngineVoice, Event, StackSpec } from './audio';

/**
 * Pixel Drift's soundtrack: the cars, and the powers. The engine is built, not
 * borrowed: each car plays a small stack of oscillators over its firing
 * note, low orders with decaying gains, so the voice lives in the midrange
 * and never shrieks — smooth triangles for the pearl, rough saws and a
 * half-order lope for the rally car, a heavy sine lope for the truck.
 * Everything else is shared: the surfaces are one noise buffer, the turbo
 * whistle is an oscillator, and the impacts and power stingers are one-shots
 * rendered from the event tables. The numbers it plays live in src/audio.ts;
 * this file is the wiring.
 *
 * Layout: the engine (the stack's oscillators into one lowpass, with a
 * limiter chop on top, plus whatever the car adds — a turbo whistle, an
 * off-throttle bark), and the tyre scrub runs continuously off the car's
 * state. Switching cars rebuilds the whole engine, so each of the three has
 * its own voice and nothing is shared but the filter curve and the noise
 * buffer. Master sits low and a compressor catches the frames where a stinger
 * and an impact land together. Music is not built here: it arrives as its own
 * module and plugs into musicBus, which is under the master, so the mute key
 * silences it too.
 */
export class Sound {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private pump!: DynamicsCompressorNode;

  // engine: the car's partials, each its own oscillator, into one lowpass —
  // rebuilt per car
  private filter!: BiquadFilterNode;
  private engGain!: GainNode;
  private stack: { osc: OscillatorNode; gain: GainNode; spec: StackSpec }[] = [];
  private limiterLfo!: OscillatorNode;
  private limiterDepth!: GainNode;
  private voice: EngineVoice = engineVoice(0);
  private voiceOf = -1;

  // what the car adds on top of its stack: a turbo whistle
  private turboOsc: OscillatorNode | null = null;
  private turboBp: BiquadFilterNode | null = null;
  private turboGain: GainNode | null = null;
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
       Each order is its own oscillator, tuned to a multiple of the firing
       note, and its own gain so the mix is per order. One lowpass across the
       stack does the on-load/off-load timbre. The stack itself is the car's:
       see buildEngine. */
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
    this.teardownStack();
    this.teardownExtras();
    this.voice = engineVoice(variant);
    this.voiceOf = variant;
    // the limiter is one node for all three; only how it bites changes
    if (this.limiterLfo) {
      this.limiterLfo.type = this.voice.character.limiter.wave;
      this.limiterLfo.frequency.value = this.voice.character.limiter.hz;
    }
    this.spool = 0;
    this.lastLoad = 0;
    this.buildStack();
    this.buildExtras();
  }

  /** the car's voice: one oscillator per partial of its stack, each into its
   *  own gain so the mix is per order, all into the engine's lowpass. A hair
   *  of detune per partial so the stack beats gently against itself — the
   *  wavering reads as machinery, not as math */
  private buildStack() {
    const ctx = this.ctx;
    if (!ctx) return;
    for (const spec of this.voice.stack) {
      const osc = ctx.createOscillator();
      osc.type = spec.type;
      osc.frequency.value = firingHz(revsOf(0, this.voice), this.voice) * spec.order;
      osc.detune.value = (Math.random() * 2 - 1) * 4;
      const gain = ctx.createGain();
      gain.gain.value = spec.gain;
      osc.connect(gain).connect(this.filter);
      osc.start();
      this.stack.push({ osc, gain, spec });
    }
  }

  private teardownStack() {
    for (const p of this.stack) {
      try { p.osc.stop(); } catch { /* already stopped */ }
      p.osc.disconnect();
      p.gain.disconnect();
    }
    this.stack.length = 0;
  }

  /** the car's own top end, built with the stack and silent until the car asks
   *  for it: a turbo whistle through its own narrow band */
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
  }

  private teardownExtras() {
    if (this.turboOsc) {
      try { this.turboOsc.stop(); } catch { /* already stopped */ }
      this.turboOsc.disconnect();
    }
    this.turboBp?.disconnect();
    this.turboGain?.disconnect();
    this.turboOsc = null;
    this.turboBp = null;
    this.turboGain = null;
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

    /* engine: the stack's partials all follow the same needle — the firing
       note carries the pitch and every order is its multiple, so the whole
       voice climbs as one engine, and the shift drops it as one */
    const revs = revsOf(frac, this.voice);
    for (const p of this.stack) {
      p.osc.frequency.setTargetAtTime(firingHz(revs, this.voice) * p.spec.order, t, 0.05);
    }
    this.filter.frequency.setTargetAtTime(voiceCutoff(this.voice, frac, load), t, 0.08);

    const level = paused ? 0 : engineLevel(kmh, throttle);
    this.engGain.gain.setTargetAtTime(level, t, 0.08);
    this.hissBp.frequency.setTargetAtTime(voiceHissCentre(this.voice, frac, load), t, 0.08);
    this.hiss.gain.setTargetAtTime(paused ? 0 : level * hissLevel(load) * ch.intake, t, 0.08);
    const onLimit = !paused && !reverse && frac > LIMITER_FRAC && load > 0.55;
    this.limiterDepth.gain.setTargetAtTime(onLimit ? level * ch.limiter.depth : 0, t, 0.02);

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
