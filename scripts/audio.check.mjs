#!/usr/bin/env node
// scripts/audio.check.mjs — the car's sound, proven without a speaker.
//
// Two halves, because the sound is two halves:
//   1. src/audio.ts — the numbers: gear curve, harmonic stack, and the event
//      tables the power stingers are built from. Pure, so they can be read.
//   2. src/sound.ts — the wiring, driven against a fake AudioContext that
//      records every node and every automation call. That lets us assert what a
//      listener would hear: pitch rising through a gear and dropping on the
//      shift, stingers per power, silence when muted or paused, and no ramp the
//      spec rejects.
//
// The mix is three voices — a quiet engine with a per-car identity, the
// powers, and (from src/music.ts) licensed music on its own bus — and the suite
// pins all three: the old cue layer (lap chimes, UI clicks, medals, scuffs) is
// gone and must stay gone, the three cars must stay distinct engines, and every
// music track must be licensed, credited, and actually on disk.
//
// Run by `npm test`. `node --test scripts/audio.check.mjs` also works.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

/* src/sound.ts imports './audio' the way Vite resolves it; node needs the
   extension, so teach the loader that one trick before importing the synth. */
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && !/\.[cm]?[jt]s$/.test(specifier)) {
      try { return next(`${specifier}.ts`, context); } catch { /* fall through */ }
    }
    return next(specifier, context);
  },
});

const audio = await import('../src/audio.ts');
const {
  ENGINE_VOICES, LIMITER_FRAC,
  STINGERS, burbleEvents, crankHz, cueLength, engineCutoff, engineLevel, engineVoice, firingHz, gearOf,
  impactEvents, liftEvents, revsOf, squealCentre, squealQ, stingerFor,
  voiceCutoff, voiceHissCentre, voiceSquealCentre, voiceSquealQ,
} = audio;

/* --------------------------------------------------------------- pure numbers */

test('audio.ts stays pure data: no audio nodes, no globals', async () => {
  const text = fs.readFileSync(new URL('../src/audio.ts', import.meta.url), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
  assert.doesNotMatch(text, /AudioContext|createOscillator|createGain|window\.|localStorage|document\./);
});

test('the engine reads the gear the dashboard prints', async () => {
  for (let speed = -4; speed <= 40; speed += 0.37) {
    const g = gearOf(speed);
    const kmh = Math.round(Math.abs(speed) * 3.6);
    // exactly pixelui.ts's rule, so the note can never show a gear the HUD doesn't
    assert.equal(g.gear, Math.min(6, 1 + Math.floor(kmh / 22)), `at ${speed} u/s`);
    assert.equal(g.reverse, speed < -0.5);
    assert.ok(g.frac >= 0 && g.frac <= 1, `frac ${g.frac}`);
    assert.equal(g.kmh, kmh);
  }
});

test('every gearband pulls from idle to redline and the shift drops the note', async () => {
  for (const v of ENGINE_VOICES) {
    assert.equal(revsOf(0, v), v.idle);
    assert.equal(revsOf(1, v), v.redline);
    assert.ok(revsOf(0.5, v) > v.idle && revsOf(0.5, v) < v.redline);
  }
  // the top of a band and the bottom of the next: the shift, heard as a drop
  const beforeShift = gearOf(5.5);   // 20 km/h: still gear 1, nearly out of it
  const afterShift = gearOf(6.3);    // 23 km/h: gear 2, back at the bottom
  assert.equal(beforeShift.gear, 1);
  assert.equal(afterShift.gear, 2);
  const hz = (g) => crankHz(revsOf(g.frac, ENGINE_VOICES[0]));
  assert.ok(hz(beforeShift) - hz(afterShift) > 60, 'the note must drop on the shift');
});

test('each car has its own engine: distinct stacks, pearl revs highest, dune lowest', async () => {
  assert.equal(ENGINE_VOICES.length, 3);
  const [pearl, groupb, dune] = ENGINE_VOICES;
  assert.ok(pearl.redline > groupb.redline && groupb.redline > dune.redline, 'the stop is the character');
  assert.ok(dune.idle < groupb.idle && groupb.idle < pearl.idle, 'the lope idles lower');
  assert.ok(pearl.fire > groupb.fire && groupb.fire > dune.fire, 'the firing note sits where the engine sits');
  // distinct voices: a real stack of climbing partials, no two cars the same
  for (const v of ENGINE_VOICES) {
    assert.ok(v.stack.length >= 3, 'a stack, not a single partial');
    for (let i = 1; i < v.stack.length; i++) {
      assert.ok(v.stack[i].order > v.stack[i - 1].order, 'the partials climb');
    }
    const loudest = v.stack.reduce((a, b) => (b.gain > a.gain ? b : a));
    assert.ok(loudest.order <= 2, 'the body sits low: the loudest partial is the note, not a shimmer');
    assert.ok(v.stack.every((q) => q.gain > 0 && q.gain <= 0.6), 'every gain is inside the mix');
  }
  const wavsOf = (v) => v.stack.map((p) => p.type).join(',');
  assert.notEqual(wavsOf(pearl), wavsOf(groupb), 'pearl and group B share a stack');
  assert.notEqual(wavsOf(groupb), wavsOf(dune), 'group B and dune share a stack');
  // an out-of-range variant clamps to the ends of the roster, never explodes
  assert.equal(engineVoice(99).redline, dune.redline);
  assert.equal(engineVoice(-5).redline, pearl.redline);
});

test('the three cars are three identities, not one engine with three tunings', async () => {
  const [pearl, groupb, dune] = ENGINE_VOICES;
  const p = pearl.character, g = groupb.character, d = dune.character;

  // the pearl: smooth and airy, nothing off the throttle, and a limiter that sings
  assert.equal(p.wastegate, null, 'the pearl has no wastegate');
  assert.equal(p.lift, 0, 'a clean engine has nothing to burble');
  assert.equal(p.limiter.wave, 'sine', "the pearl's limiter sings rather than barks");
  assert.ok(p.limiter.depth < g.limiter.depth, 'and it is the gentlest chop of the three');

  // the Group B: the wastegate is the identity — a bark and a few ticks when
  // the throttle shuts. There is deliberately no sustained whistle anywhere:
  // the owner hears one as a squeal, so boost is silent and only its release
  // speaks
  assert.ok(g.wastegate, 'group B has a wastegate');
  assert.ok(g.wastegate.flutter < 1000, 'the bark sits in the midrange');
  assert.equal(g.limiter.wave, 'square', 'group B does not sing its limiter');
  assert.equal(g.lift, 1, 'the loudest overrun of the three');
  assert.ok(g.scrub.level >= 1, 'rally tyres scrub hardest');

  // the Dune: the heavy lope, the darkest filter, the deepest slam
  assert.equal(d.wastegate, null, 'the truck chuffs, it has no wastegate');
  const lope = (v) => v.stack.find((q) => q.order === 0.5)?.gain ?? 0;
  assert.ok(lope(dune) > lope(groupb) && lope(groupb) > lope(pearl), 'the truck lope is heaviest, the pearl has none');
  assert.ok(d.lift > 0 && d.lift < g.lift, 'a heavy chuff, not a rally bark');
  assert.ok(d.thud.hz < p.thud.hz && d.thud.level > p.thud.level, 'a deeper, heavier slam');
  assert.ok(d.scrub.hz < p.scrub.hz, 'and a fatter scrub');

  // the derived curves follow the car: pearl opens up, the truck stays dark
  for (const frac of [0, 0.5, 1]) {
    for (const load of [0, 1]) {
      assert.ok(voiceCutoff(pearl, frac, load) > voiceCutoff(groupb, frac, load), 'pearl is brighter');
      assert.ok(voiceCutoff(groupb, frac, load) > voiceCutoff(dune, frac, load), 'dune is darkest');
      assert.ok(voiceHissCentre(pearl, frac, load) > voiceHissCentre(dune, frac, load), 'bright intake vs deep exhaust');
      assert.ok(voiceCutoff(dune, frac, load) >= 200, 'never a closed filter');
    }
  }
  // the midrange discipline, as data: the highest partial at the redline
  // stays under 1.6 kHz for every car — the character is the waveform mix,
  // never brightness — and the idle note is still a note, not a rumble below
  // the speakers
  for (const v of ENGINE_VOICES) {
    const top = Math.max(...v.stack.map((q) => firingHz(v.redline, v) * q.order));
    assert.ok(top <= 1600, `the stop peaks at ${Math.round(top)} Hz`);
    assert.ok(firingHz(v.idle, v) >= 20, `the idle note sits at ${Math.round(firingHz(v.idle, v))} Hz`);
  }
});

test('the overrun is a texture, never a cue: pearl silent, group B dry and short', async () => {
  assert.deepEqual(liftEvents(0), [], 'the pearl says nothing on the lift');
  assert.deepEqual(burbleEvents(0), [], 'and never burbles');
  for (const variant of [1, 2]) {
    const lift = liftEvents(variant);
    const burble = burbleEvents(variant);
    assert.ok(lift.length >= 2, `${variant} needs a real lift`);
    assert.ok(burble.length >= 1, `${variant} burbles`);
    assert.ok(cueLength(lift) < 0.6, 'the lift is over before the next gear');
    assert.ok(cueLength(burble) < 0.3);
    for (const e of [...lift, ...burble]) {
      assert.ok(e.at >= 0 && e.dur > 0, 'scheduled forwards');
      assert.ok(e.gain > 0 && e.gain <= 0.2, `overrun gain ${e.gain} stays under the engine`);
      if (e.k === 'noise') assert.ok(e.centre > 200 && e.q > 0);
    }
  }
  // the anti-lag ticks belong to the turbo car: the truck gets the chuff, not them
  assert.ok(liftEvents(1).length > liftEvents(2).length, 'crackle is a turbo habit');
  assert.ok(liftEvents(2).every((e) => e.k === 'noise'), 'the truck chuffs, it does not crackle');
});

test('the firing note sits where an engine puts it, for every car', async () => {
  // rpm over sixty is hertz of crank; the voice spans idle to the stop
  for (const v of ENGINE_VOICES) {
    assert.ok(Math.abs(crankHz(revsOf(0, v)) - v.idle / 60) < 0.01);
    assert.ok(Math.abs(crankHz(revsOf(1, v)) - v.redline / 60) < 0.01);
    // the firing note is the crank times the car's own event rate, and the
    // partials are honest multiples of it — low, because the voice is
    // characterised by its waveforms, not by brightness
    assert.ok(Math.abs(firingHz(revsOf(0, v), v) - (v.idle / 60) * v.fire) < 0.01);
    for (const q of v.stack) {
      assert.ok(q.order > 0 && q.order < 5, `order ${q.order} is not a low partial`);
      assert.ok(q.gain > 0 && q.gain <= 0.6, `gain ${q.gain} is out of the mix`);
    }
  }
});

test('load opens the filter; a closed throttle dulls the note', async () => {
  assert.ok(engineCutoff(1, 1) > engineCutoff(1, 0) + 500, 'throttle opens the top end');
  // retuned for the synth stack: the top is capped in the midrange on
  // purpose, so revs open it by a third — the recordings needed 2.6 kHz of
  // headroom, the saws must never get it
  assert.ok(engineCutoff(1, 0) > engineCutoff(0, 0) + 400, 'revs open it too');
  // and the floor passes the stack's idle body; the old recording floor is
  // gone with the recordings
  assert.ok(engineCutoff(0, 0) >= 400 && engineCutoff(1, 1) <= 4500, 'stays musical');
  assert.ok(engineLevel(100, 1) > engineLevel(100, 0), 'more throttle, more sound');
  assert.ok(engineLevel(120, 1) > engineLevel(10, 1), 'more speed, more sound');
  assert.ok(engineLevel(200, 1) <= 0.14, 'conservative: the engine never dominates');
});

test('the decorative cue layer stays gone: chimes, lifts, clicks, scuffs', async () => {
  // the owner's verdict on the first listen: powers stay, impacts and the
  // scrub came back by request — the chimes, lifts, clicks and scuffs did not
  for (const gone of ['LAP_EVENTS', 'LAP_BEST_EVENTS', 'START_EVENTS', 'CLICK_EVENTS', 'GRAVEL_EVENTS', 'squealTone']) {
    assert.equal(audio[gone], undefined, `${gone} must stay deleted`);
  }
  // and the voices that DID come back must exist, so this cannot rot silently
  assert.equal(typeof audio.impactEvents, 'function');
  assert.equal(typeof audio.squealCentre, 'function');
  // every one-shot starts at or after zero: no cue schedules into the past
  for (const cue of [...STINGERS.map((s) => s.events), audio.POWER_LAND_EVENTS, impactEvents(0.9)]) {
    assert.ok(cue.every((e) => e.at >= 0), 'a cue must not start before it is played');
  }
});

test('the scrub is a low wide band, and the old whine stays gone', async () => {
  assert.equal(audio.squealTone, undefined, 'the sung partial must stay deleted');
  const centres = [0, 1.5, 3, 4.5, 6, 9].map((slip) => squealCentre(slip, 60));
  for (let i = 1; i < centres.length; i++) {
    assert.ok(centres[i] >= centres[i - 1], 'monotonic in slip');
  }
  assert.ok(centres[0] >= 540 && centres[0] <= 700, 'a crawling lock-up is a low murmur');
  assert.ok(centres[centres.length - 1] <= 1010, 'a hard slide stays under the whistle zone');
  for (const slip of [0, 2, 4, 6, 8]) {
    const q = squealQ(slip);
    assert.ok(q >= 1.1 && q <= 2.2, `Q ${q}: wide, never a focused shriek`);
  }
  assert.ok(squealCentre(4, 100) > squealCentre(4, 10), 'faster slide, brighter scrub');
});

test('an impact is layered, and the layers switch on with strength', async () => {
  const light = impactEvents(0.1);
  const hard = impactEvents(0.9);
  assert.ok(hard.length > light.length, 'a hard hit has more layers than a nudge');
  assert.ok(light.length >= 3, 'even a nudge is a thud + knock + crack');
  for (const e of [...light, ...hard]) {
    assert.ok(e.dur > 0 && e.dur < 0.6, `${e.k} length`);
    assert.ok(e.gain > 0 && e.gain <= 0.36, `${e.k} peak ${e.gain}`);
    if (e.k === 'noise') assert.ok(e.centre > 200 && e.q > 0);
    if (e.k === 'tone') assert.ok(e.f > 20 && (e.to == null || e.to > 20));
  }
  // the debris spray only exists once the hit is worth it
  assert.equal(light.filter((e) => e.k === 'noise').length, 2);
  assert.ok(hard.filter((e) => e.k === 'noise').length >= 4);
});

test('each power has its own voice, and the fallback is not silence', async () => {
  assert.equal(STINGERS.length, 3);
  for (const s of STINGERS) {
    assert.ok(s.events.length >= 3, `${s.name} needs a real gesture`);
    assert.ok(cueLength(s.events) > 0.3, `${s.name} is long enough to read`);
    assert.ok(cueLength(s.events) < 1.4, `${s.name} must not sit on the game`);
  }
  // tunel is the phase; its snap is a separate cue the placement plays
  assert.ok(audio.POWER_LAND_EVENTS.length >= 2);
  // an unknown power still gets a blip rather than a silent press
  const fallback = stingerFor('NOT A POWER');
  assert.ok(fallback.events.length > 0);
  assert.equal(stingerFor('TUNNEL').name, 'TUNNEL');
});

/* ------------------------------------------------------------------ fake graph */

function fakeAudio(rate = 48000) {
  const log = {
    osc: [], comp: 0, gainCount: 0, filterCount: 0, sourceCount: 0,
    sources: [], decoded: 0,
    ramps: [], bad: [], targets: [], connected: [], gains: [],
  };
  const param = (name, value = 0) => {
    const p = {
      name, value, explicit: null, history: [],
      setValueAtTime(v) { p.value = v; p.explicit = v; return p; },
      linearRampToValueAtTime(v) { p.value = v; return p; },
      exponentialRampToValueAtTime(v, at) {
        log.ramps.push({ name, v, at });
        // WebAudio throws on a target of zero, and on a ramp that starts at zero
        if (!(v > 0)) log.bad.push({ why: 'target <= 0', name, v, at });
        else if (!(p.explicit > 0)) log.bad.push({ why: 'ramp from zero/unset', name, v, at });
        p.value = v;
        return p;
      },
      setTargetAtTime(v) { p.value = v; p.history.push(v); log.targets.push({ name, v }); return p; },
      cancelScheduledValues() { return p; },
    };
    return p;
  };
  // a proxy, not a spread: the nodes carry accessors (an oscillator's type is
  // a setter), and a spread would freeze them into plain data that never moves
  const wired = (node) => new Proxy(node, {
    get(target, key) {
      if (key === 'connect') return (dst) => { log.connected.push({ from: target.kind, to: dst && dst.kind }); return dst; };
      if (key === 'disconnect') return () => {};
      return target[key];
    },
    set(target, key, value) { target[key] = value; return true; },
  });
  const ctx = {
    currentTime: 0,
    sampleRate: rate,
    destination: { kind: 'destination', connect: () => ctx.destination },
    resume() {},
    createGain: () => {
      log.gainCount++;
      const g = wired({ kind: 'gain', gain: param('gain', 1) });
      log.gains.push(g);
      return g;
    },
    createBiquadFilter: () => {
      log.filterCount++;
      return wired({ kind: 'filter', type: 'lowpass', frequency: param('frequency', 350), Q: param('Q', 1) });
    },
    createStereoPanner: () => wired({ kind: 'panner', pan: param('pan', 0) }),
    createOscillator: () => {
      const rec = { type: 'sine', frequency: param('frequency', 440), detune: param('detune', 0), started: null };
      log.osc.push(rec);
      return wired({
        kind: 'osc',
        set type(v) { rec.type = v; },
        get type() { return rec.type; },
        get frequency() { return rec.frequency; },
        get detune() { return rec.detune; },
        start(at) { rec.started = at; },
        stop() {},
      });
    },
    createBuffer: (_ch, len) => ({ length: len, getChannelData: () => new Float32Array(len) }),
    createBufferSource: () => {
      const rec = wired({
        kind: 'source', buffer: null, loop: false, stopped: false,
        playbackRate: param('playbackRate', 1),
        start() {}, stop() { rec.stopped = true; },
      });
      log.sources.push(rec);
      log.sourceCount++;
      return rec;
    },
    decodeAudioData: async (bytes) => {
      log.decoded++;
      return { kind: 'decoded', duration: bytes.byteLength / 44100, sampleRate: 44100, length: 4096 };
    },
    createDynamicsCompressor: () => {
      log.comp++;
      return wired({
        kind: 'comp',
        threshold: param('threshold', -24), knee: param('knee', 30), ratio: param('ratio', 12),
        attack: param('attack', 0.003), release: param('release', 0.25),
      });
    },
  };
  return { ctx, log, advance: (dt) => { ctx.currentTime += dt; } };
}

function installGlobals({ AudioContext: AC, muted = null }) {
  const store = new Map();
  if (muted != null) store.set('sprite-drift:muted', muted);
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  globalThis.addEventListener = () => {};
  globalThis.window = globalThis;
  globalThis.AudioContext = AC;
  return store;
}

const { Sound } = await import('../src/sound.ts');
const { CAR_POWERS } = await import('../src/powers.ts');

const IDLE = { speed: 0, slip: 0, onRoad: true, onKerb: false, variant: 0 };

async function boot({ muted = null } = {}) {
  const a = fakeAudio();
  const store = installGlobals({ AudioContext: function FakeAudioContext() { return a.ctx; }, muted });
  const sound = new Sound();
  sound.start();
  return { sound, audio: a, store };
}

/** the ramps that matter for loudness are the ones on a gain, not on a pitch */
const gainRamps = (log) => log.ramps.filter((r) => r.name === 'gain');

/** let `frames` of game pass at a fixed state (or a per-frame function of it) */
function drive(sound, audio, state, frames = 60, dt = 1 / 120, throttle = 0.8, paused = false) {
  const car = { ...IDLE };
  for (let i = 0; i < frames; i++) {
    Object.assign(car, typeof state === 'function' ? state(i, car) : state);
    sound.update(car, typeof throttle === 'function' ? throttle(i) : throttle, paused);
    audio.advance(dt);
  }
  return car;
}

/* ---------------------------------------------------------------- the graph */

test('start builds the car once: the limiter, the stack, a compressor', async () => {
  const { sound, audio } = await boot();
  // the pearl keeps: the limiter's lfo plus its stack's partials, and nothing
  // else — there is nothing to fetch any more
  assert.equal(audio.log.osc.length, 1 + ENGINE_VOICES[0].stack.length, 'the limiter lfo and the pearl stack, and nothing else');
  assert.equal(audio.log.sources.length, 1, 'one shared noise source, no samples to decode');
  assert.equal(audio.log.comp, 1, 'one compressor on the master');
  assert.equal(sound.levels.master, 0.55);
  // a second start (a new run on the same page) must not add a second car
  const before = { osc: audio.log.osc.length, gain: audio.log.gainCount, src: audio.log.sources.length };
  sound.start();
  assert.deepEqual({ osc: audio.log.osc.length, gain: audio.log.gainCount, src: audio.log.sources.length }, before);
});

test('the note climbs through a gear and drops on the shift', async () => {
  const { sound, audio } = await boot();
  drive(sound, audio, (i) => ({ speed: i * 0.05, slip: 0 }), 720);   // 0 → 30 u/s
  const bases = [];
  for (let i = 1; i <= 720; i++) bases.push(firingHz(revsOf(gearOf(i * 0.05).frac, ENGINE_VOICES[0]), ENGINE_VOICES[0]));
  let drops = 0;
  for (let i = 1; i < bases.length; i++) if (bases[i] < bases[i - 1] - 5) drops++;
  assert.ok(drops >= 3, `the shifts must be heard (${drops} drops)`);
  assert.ok(sound.engineState.gear >= 3, 'a 30 u/s drive is well up the box');
  // and the stack was actually told: every partial's frequency history rises
  // and falls with the same drops, because it follows the same needle
  const stackOscs = audio.log.osc.slice(1, 1 + ENGINE_VOICES[0].stack.length);
  assert.equal(stackOscs.length, ENGINE_VOICES[0].stack.length);
  for (const o of stackOscs) {
    assert.ok(o.frequency.history.length > 500, 'the pitch was driven every frame');
    let sawDrop = false;
    for (let i = 1; i < o.frequency.history.length; i++) {
      if (o.frequency.history[i] < o.frequency.history[i - 1] - 1) sawDrop = true;
    }
    assert.ok(sawDrop, 'a shift drop was scheduled on this partial');
  }
  // flat out, the whole voice has climbed past the idle note — the stack
  // reaches, and the filter has opened with it
  const flat = firingHz(revsOf(gearOf(720 * 0.05).frac, ENGINE_VOICES[0]), ENGINE_VOICES[0]);
  assert.ok(flat > firingHz(ENGINE_VOICES[0].idle, ENGINE_VOICES[0]), 'flat-out climbs past the idle note');
});

test('engine pitch stays inside the speakers at every speed', async () => {
  const { sound, audio } = await boot();
  drive(sound, audio, (i) => ({ speed: -6 + i * 0.06 }), 720);
  for (const o of audio.log.osc) {
    assert.ok(Number.isFinite(o.frequency.value));
    assert.ok(o.frequency.value >= 10 && o.frequency.value <= 2000, `${o.frequency.value} Hz`);
  }
  const s = sound.engineState;
  assert.ok(s.base >= 12 && s.base <= 140, `crank at ${s.base} Hz`);
});

test('the throttle opens the filter and the note gets louder', async () => {
  const { sound, audio } = await boot();
  drive(sound, audio, { speed: 20, slip: 0 }, 60, 1 / 120, 0);
  const coast = { cutoff: sound.engineState.cutoff, level: sound.levels.engine, hiss: sound.levels.hiss };
  drive(sound, audio, { speed: 20, slip: 0 }, 60, 1 / 120, 1);
  const flat = { cutoff: sound.engineState.cutoff, level: sound.levels.engine, hiss: sound.levels.hiss };
  assert.ok(flat.cutoff > coast.cutoff + 300, `cutoff ${coast.cutoff} → ${flat.cutoff}`);
  assert.ok(flat.level > coast.level, 'on-load is louder than off-load');
  assert.ok(flat.hiss > coast.hiss, 'and the exhaust band opens with it');
  assert.ok(flat.level <= 0.14, 'and still never the loudest thing in the room');
});

test('the limiter only chops with the needle on the stop', async () => {
  const { sound, audio } = await boot();
  drive(sound, audio, { speed: 2, slip: 0 }, 30, 1 / 120, 1);     // gear 1, bottom of the band
  assert.equal(sound.engineState.limiter, 0, 'idle is not on the limiter');
  // 21.4 km/h into gear 1 is 0.97 of the band: on the stop
  drive(sound, audio, (i) => ({ speed: 5.9 + i * 0.001, slip: 0 }), 30, 1 / 120, 1);
  assert.ok(sound.engineState.limiter > 0, 'a flat-out top of gear cracks');
  drive(sound, audio, { speed: 5.9 }, 30, 1 / 120, 0);
  assert.equal(sound.engineState.limiter, 0, 'off the throttle it stops');
});

test('every power makes a sound, and each one is its own', async () => {
  const powers = CAR_POWERS;
  const { sound, audio } = await boot();
  const fingerprints = [];
  for (const p of powers) {
    const before = audio.log.osc.length;
    sound.power(p.name);
    const made = audio.log.osc.slice(before).map((o) => `${o.type}:${Math.round(o.frequency.value)}`);
    assert.ok(made.length >= 2, `${p.name} fired silently`);
    fingerprints.push(made.join(','));
  }
  assert.equal(new Set(fingerprints).size, powers.length, 'powers must not share a voice');
  // TUNNEL is the phase; the placement snap is its own cue
  const before = audio.log.osc.length;
  sound.powerLand();
  assert.ok(audio.log.osc.length > before, 'the blink landing snaps');
  assert.deepEqual(audio.log.bad, []);
});

test('mute silences the cue and the car, and is remembered', async () => {
  const { sound, audio, store } = await boot({ muted: '1' });
  assert.equal(sound.muted, true);
  assert.equal(sound.levels.master, 0);
  // the sound's mute is not the music's mute: the music bus lands past the
  // master, so switching the sounds off leaves the songs their own switch
  assert.ok(sound.musicBus, 'the music bus exists beside the muted master');
  assert.equal(sound.musicBus.gain.value, 0.55, 'and keeps its level through a sound mute');
  assert.equal(audio.log.connected.filter((c) => c.to === 'comp').length, 2,
    'the master and the music feed the compressor separately — two switches');
  const osc = audio.log.osc.length;
  const src = audio.log.sourceCount;
  sound.power('THUNDERCLAP');
  assert.equal(audio.log.osc.length, osc, 'a muted tab schedules nothing');
  assert.equal(audio.log.sourceCount, src);
  assert.equal(sound.toggleMute(), false);
  assert.equal(store.get('sprite-drift:muted'), '0', 'unmuting is remembered too');
  assert.equal(sound.levels.master, 0.55);
  sound.power('THUNDERCLAP');
  assert.ok(audio.log.osc.length > osc, 'unmuted, a power is heard');
});

test('platform mute silences both buses and restores the independent sound setting', async () => {
  const { sound, store } = await boot({ muted: '1' });
  sound.setPlatformMuted(true);
  assert.equal(sound.levels.master, 0);
  assert.equal(sound.musicBus.gain.value, 0);
  sound.setPlatformMuted(false);
  assert.equal(sound.levels.master, 0);
  assert.equal(sound.musicBus.gain.value, 0.55);
  assert.equal(store.get('sprite-drift:muted'), '1');
  sound.toggleMute();
  sound.setPlatformMuted(true);
  assert.equal(sound.levels.master, 0);
  sound.setPlatformMuted(false);
  assert.equal(sound.levels.master, 0.55);
});

test('switching cars swaps the engine: a new stack, a lower stop', async () => {
  const { sound, audio } = await boot();
  drive(sound, audio, { speed: 20, variant: 0 }, 30, 1 / 120, 1);
  const pearlBase = sound.engineState.base;
  const pearlOscs = audio.log.osc.length;
  drive(sound, audio, { speed: 20, variant: 1 }, 30, 1 / 120, 1);
  // group B's voice replaced pearl's: its own stack, and nothing else
  const groupbBase = sound.engineState.base;
  assert.ok(groupbBase < pearlBase, `group B ${groupbBase.toFixed(1)} vs pearl ${pearlBase.toFixed(1)} Hz`);
  assert.equal(
    audio.log.osc.length - pearlOscs,
    ENGINE_VOICES[1].stack.length,
    'a whole new stack, not a retune',
  );
  drive(sound, audio, { speed: 20, variant: 2 }, 30, 1 / 120, 1);
  assert.ok(sound.engineState.base < groupbBase, 'the truck stops lowest of all');
  assert.equal(
    audio.log.osc.length - pearlOscs,
    ENGINE_VOICES[1].stack.length + ENGINE_VOICES[2].stack.length,
    'the truck built its own stack too',
  );
});

test('the wastegate barks when the throttle shuts, and the boost itself is silent', async () => {
  const { sound, audio } = await boot();
  // the whistle is gone on the owner's orders: holding the throttle builds
  // nothing — every oscillator ever built is the limiter or a stack partial,
  // and no sustained tone node exists for any car
  drive(sound, audio, { speed: 20, slip: 0, variant: 1 }, 90, 1 / 120, 1);
  assert.equal(
    audio.log.osc.length,
    1 + ENGINE_VOICES[0].stack.length + ENGINE_VOICES[1].stack.length,
    'the limiter lfo and the two stacks, and no whistle',
  );
  // the shut throttle is an event: the wastegate and the burble both speak
  const sources = audio.log.sourceCount;
  drive(sound, audio, { speed: 20, slip: 0, variant: 1 }, 6, 1 / 120, 0);
  assert.ok(audio.log.sourceCount > sources, 'the lift has a voice');
  // and the bark's centres stay out of squeal country
  for (const e of liftEvents(1)) {
    if (e.k === 'noise') assert.ok(e.centre < 2000, `bark at ${e.centre} Hz`);
  }
});

test('the pearl has no wastegate and nothing to say off the throttle', async () => {
  const { sound, audio } = await boot();
  drive(sound, audio, { speed: 20, slip: 0, variant: 0 }, 90, 1 / 120, 1);
  const sources = audio.log.sourceCount;
  drive(sound, audio, { speed: 20, slip: 0, variant: 0 }, 120, 1 / 120, 0);
  assert.equal(audio.log.sourceCount, sources, 'no burble and no flutter: it is simply quiet');
});

test('the limiter takes the shape of the car that owns it', async () => {
  const { sound, audio } = await boot();
  // start() builds the limiter before any stack, so it is the first oscillator
  assert.equal(audio.log.osc[0].type, 'sine', 'the pearl warbles');
  assert.equal(audio.log.osc[0].frequency.value, ENGINE_VOICES[0].character.limiter.hz);
  drive(sound, audio, { speed: 20, slip: 0, variant: 1 }, 2, 1 / 120, 1);
  assert.equal(audio.log.osc[0].type, 'square', 'group B cuts instead');
  assert.equal(audio.log.osc[0].frequency.value, ENGINE_VOICES[1].character.limiter.hz);
});

test('the tyres sound like the car: one scrub, three colours', async () => {
  const [pearl, groupb, dune] = ENGINE_VOICES;
  for (const slip of [1, 3, 6]) {
    assert.ok(voiceSquealCentre(groupb, slip, 60) < voiceSquealCentre(pearl, slip, 60), 'the rally tyre is duller');
    assert.ok(voiceSquealCentre(dune, slip, 60) < voiceSquealCentre(groupb, slip, 60), 'the truck is dullest');
    assert.ok(voiceSquealQ(pearl, slip) > voiceSquealQ(groupb, slip), 'the pearl is tighter');
  }
  for (const v of ENGINE_VOICES) {
    for (const slip of [0, 3, 9]) {
      const q = voiceSquealQ(v, slip);
      assert.ok(q >= 1 && q <= 2.4, `Q ${q} stays wide enough to be rubber`);
      assert.ok(voiceSquealCentre(v, slip, 90) >= 420, 'and low enough to be road');
    }
  }
});

test('a hit lands differently on each car without becoming a new cue', async () => {
  const heavy = impactEvents(0.9, 2);
  const light = impactEvents(0.9, 0);
  assert.equal(heavy.length, light.length, 'the same layers: only the weight changes');
  const first = (evs) => evs.find((e) => e.k === 'tone');
  assert.ok(first(heavy).f < first(light).f, 'the truck is deeper');
  assert.ok(first(heavy).gain > first(light).gain, 'and it lands harder');
  assert.equal(impactEvents(0.1).length, 3, 'a nudge is still thud + knock + crack');
});

test('the mix is conservative and the master is compressed', async () => {
  const { sound, audio } = await boot();
  drive(sound, audio, (i) => ({ speed: 6 + (i % 240) / 20, slip: (i % 12) }), 480);
  sound.impact(0.8);
  sound.power('PEARL DRIFT');
  assert.equal(sound.levels.master, 0.55);
  assert.equal(audio.log.comp, 1);
  assert.ok(sound.levels.engine <= 0.10, `engine level ${sound.levels.engine}`);
  assert.ok(sound.levels.squeal <= 0.05, `scrub level ${sound.levels.squeal}`);
  assert.ok(gainRamps(audio.log).length > 0, 'the cues were rendered');
  for (const r of gainRamps(audio.log)) assert.ok(r.v > 0 && r.v <= 0.36, `gain ${r.v}`);
  assert.deepEqual(audio.log.bad, [], 'nothing illegal was scheduled all drive');
  // every continuing voice is wired into the master, which is wired into the pump
  assert.ok(audio.log.connected.some((c) => c.from === 'gain' && c.to === 'comp'), 'master → compressor');
  assert.ok(audio.log.connected.some((c) => c.from === 'comp' && c.to === 'destination'));
});

test('switching to a circuit without train data silences the existing train mix', async () => {
  const { sound, audio } = await boot();
  const car = { ...IDLE, x: 0, z: 0, groundY: 0, heading: 0, vx: 0, vz: 0 };
  const train = {
    x: 12, y: 0, z: 0, speed: 12, vx: 12, vz: 0, distance: 0,
    underBridge: false, inTunnel: false, horn: 0,
  };
  const gainCount = audio.log.gains.length;
  sound.update(car, 0, false, train);
  const [trainOutput] = audio.log.gains.slice(gainCount);
  assert.ok(trainOutput.gain.value > 0, 'the train was audible before the switch');

  audio.advance(1 / 60);
  sound.update(car, 0, true);
  assert.equal(trainOutput.gain.history.at(-1), 0);
});

test('paused is silence, not a torn-out graph', async () => {
  const { sound, audio } = await boot();
  drive(sound, audio, { speed: 14, slip: 4 }, 30, 1 / 120, 0.9, false);
  const osc = audio.log.osc.length;
  drive(sound, audio, { speed: 14, slip: 4 }, 30, 1 / 120, 0.9, true);
  assert.equal(sound.levels.engine, 0);
  assert.equal(sound.levels.squeal, 0);
  assert.equal(sound.engineState.limiter, 0);
  assert.equal(audio.log.osc.length, osc, 'no nodes were built for a paused frame');
  assert.ok(audio.log.targets.some((x) => x.v === 0), 'the voices were turned down, not cut out');
});

/* ------------------------------------------------------------------- music */

const { Music, TRACKS, MUSIC_KEY, MUSIC_VOLUME_KEY, DEFAULT_VOLUME, DUCKED, trackOf, trackForMap } =
  await import('../src/music.ts');

const strip = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/^\s*\/\/.*$/gm, '');

test('the cue ban survives the music: no lap chimes, no UI clicks, no medals', async () => {
  // the old ban list, as vocabulary: a lap chime, a button click, a medal or a
  // toast making a sound. Music is allowed now; these are not, anywhere.
  const forbidden = /lapchime|lapevents|uiclick|clicksound|buttonclick|medalsound|medalcue|toastsound|toastcue|chime/i;
  for (const file of ['../src/audio.ts', '../src/sound.ts', '../src/music.ts']) {
    assert.doesNotMatch(strip(file), forbidden, `${file} reintroduced a banned cue`);
  }
  // and the music module is self-contained by contract: it may not import the
  // game's scene or its UI, only be imported by them
  assert.doesNotMatch(strip('../src/music.ts'), /from '\.\/(main|pixelui|coach|world|car)/);
  assert.match(strip('../src/music.ts'), /CC BY 4\.0/, 'the licence is declared in the module');
});

test('the track table is nine licensed tracks, every file ships, and every map has its own', async () => {
  assert.equal(TRACKS.length, 9);
  const ids = new Set();
  const maps = new Set();
  for (const t of TRACKS) {
    assert.ok(t.id && !ids.has(t.id), `duplicate or empty id: ${t.id}`);
    ids.add(t.id);
    assert.ok(t.title.length > 2, `${t.id} needs the real title`);
    assert.ok(t.artist.length > 2, `${t.id} needs its artist`);
    assert.equal(t.license, 'CC BY 4.0', `${t.id} must be CC BY 4.0 to ship`);
    assert.ok(/^https:\/\//.test(t.sourceUrl), `${t.id} needs its source url`);
    assert.ok(t.url.startsWith('/music/') && t.url.endsWith('.mp3'), `${t.id} url ${t.url}`);
    // the file it points at must exist, be an mp3, and be a real track
    const bytes = fs.readFileSync(new URL(`../public${t.url}`, import.meta.url));
    assert.ok(bytes.length > 200_000, `${t.id} is only ${bytes.length} bytes`);
    assert.equal(bytes.subarray(0, 3).toString('latin1'), 'ID3', `${t.id} is not an mp3`);
    assert.equal(trackOf(t.url)?.id, t.id, 'a url resolves back to its track');
    if (t.map) {
      assert.ok(!maps.has(t.map), `two tracks claim map ${t.map}`);
      maps.add(t.map);
    }
  }
  assert.equal(trackOf('not-a-track'), null);
  // the five maps the game ships each bring exactly one track of their own
  const GAME_MAPS = ['coast', 'alpine', 'sakura', 'mesa', 'interlagos'];
  for (const m of GAME_MAPS) {
    assert.ok(trackForMap(m), `${m} has no track`);
    assert.equal(trackForMap(m).map, m, `${m}'s track is bound to it`);
  }
  assert.equal(trackForMap('not-a-map'), null, 'an unknown map falls back to the house track');
});

test('the credits file names every track, artist and licence', async () => {
  const credits = fs.readFileSync(new URL('../public/music/CREDITS.md', import.meta.url), 'utf8');
  assert.match(credits, /CC BY 4\.0/);
  assert.match(credits, /creativecommons\.org\/licenses\/by\/4\.0/);
  for (const t of TRACKS) {
    assert.ok(credits.includes(t.title), `${t.title} is missing from the credits`);
    assert.ok(credits.includes(t.artist), `${t.artist} is missing from the credits`);
    assert.ok(credits.includes(t.url.replace('/music/', '')), `${t.id}'s file is not listed`);
    assert.ok(credits.includes(t.sourceUrl), `${t.id}'s source is not listed`);
  }
  // CC BY needs the adaptation marked, not just the credit
  assert.match(credits, /Changes made/i);
});

/** a stand-in context: records the gain chain, the sources and the decodes */
function fakeMusicCtx() {
  const log = { gains: [], sources: [], connects: [], decoded: 0, resume: 0, stops: 0 };
  const param = (value = 0) => ({ value, setTargetAtTime(v) { this.value = v; }, setValueAtTime(v) { this.value = v; } });
  return {
    log,
    ctx: {
      kind: 'ctx',
      currentTime: 0,
      state: 'suspended',
      destination: { kind: 'destination' },
      resume() { log.resume++; return Promise.resolve(); },
      createGain() {
        const g = { kind: 'gain', gain: param(1), connect(n) { log.connects.push({ from: 'gain', to: n && n.kind }); return n; }, disconnect() {} };
        log.gains.push(g);
        return g;
      },
      createBufferSource() {
        const s = {
          kind: 'source', buffer: null, loop: false,
          connect(n) { log.connects.push({ from: 'source', to: n && n.kind }); return n; },
          start() {}, stop() { log.stops++; }, disconnect() {},
        };
        log.sources.push(s);
        return s;
      },
      async decodeAudioData(bytes) {
        log.decoded++;
        return { kind: 'buffer', duration: bytes.byteLength / 16000, sampleRate: 44100, length: bytes.byteLength / 4 };
      },
    },
  };
}

const mp3 = () => ({ ok: true, status: 200, arrayBuffer: async () => new ArrayBuffer(320_000) });

test('music keeps its own settings, in the repo key namespace', async () => {
  const store = installGlobals({ AudioContext: function () { return fakeMusicCtx().ctx; } });
  const m = new Music();
  assert.equal(m.enabled, true, 'music is on until the player says otherwise');
  assert.equal(m.volume, DEFAULT_VOLUME);
  assert.equal(m.setEnabled(false), false);
  assert.equal(store.get(MUSIC_KEY), '0', 'switching music off is remembered');
  assert.equal(m.setVolume(0.6), 0.6);
  assert.equal(store.get(MUSIC_VOLUME_KEY), '0.6');
  // next visit: the same preferences, beside the mute key in the same namespace
  const again = new Music();
  assert.equal(again.enabled, false);
  assert.equal(again.volume, 0.6);
  // a nonsense level falls back rather than silencing the tab forever
  assert.equal(m.setVolume(Number.NaN), DEFAULT_VOLUME);
  assert.equal(m.setVolume(9), 1);
  assert.equal(m.setVolume(-3), 0);
});

test('music plays one looping track, decoded once, on the game bus', async () => {
  const a = fakeMusicCtx();
  installGlobals({ AudioContext: function () { return a.ctx; } });
  const fetched = [];
  const m = new Music({
    context: () => a.ctx,
    destination: () => ({ kind: 'bus' }),
    fetchImpl: async (url) => { fetched.push(url); return mp3(); },
  });
  assert.equal(await m.play('chibi-ninja'), true);
  assert.equal(m.trackId, 'chibi-ninja');
  assert.equal(a.log.sources.length, 1);
  assert.equal(a.log.sources[0].loop, true, 'the track loops');
  assert.equal(a.log.decoded, 1);
  assert.deepEqual(fetched, ['/music/chibi-ninja.mp3'], 'it fetched the table url');
  assert.ok(a.log.connects.some((c) => c.from === 'gain' && c.to === 'bus'), 'music lands on the sound bus');
  assert.ok(a.log.resume > 0, 'a suspended context is resumed, like the engine');
  // the second play reuses the decode and replaces the source, never stacks it
  assert.equal(await m.play('chibi-ninja'), true);
  assert.equal(a.log.decoded, 1);
  assert.equal(a.log.stops, 1);
  m.stop();
  assert.equal(m.playing, false);
  assert.equal(a.log.stops, 2);
  assert.deepEqual(a.log.connects.filter((c) => c.to === 'destination'), [], 'never straight to the speakers');
});

test('the pause ducks the music instead of killing it', async () => {
  const a = fakeMusicCtx();
  installGlobals({ AudioContext: function () { return a.ctx; } });
  const m = new Music({ context: () => a.ctx, destination: () => ({ kind: 'bus' }), fetchImpl: async () => mp3() });
  await m.play('crypto');
  const [vol, duck] = a.log.gains;
  assert.equal(vol.gain.value, m.volume, 'the player level on the first gain');
  m.duck();
  assert.equal(duck.gain.value, DUCKED);
  assert.equal(m.state.ducked, true);
  assert.equal(m.playing, true, 'ducked, not stopped: it comes back');
  m.unduck();
  assert.equal(duck.gain.value, 1);
  assert.equal(m.state.ducked, false);
});

test('music switched off, or with no context, schedules nothing', async () => {
  const a = fakeMusicCtx();
  const store = installGlobals({ AudioContext: function () { return a.ctx; } });
  store.set(MUSIC_KEY, '0');
  const off = new Music({ context: () => a.ctx, fetchImpl: async () => mp3() });
  assert.equal(await off.play('crypto'), false);
  assert.equal(a.log.sources.length, 0);
  assert.equal(a.log.decoded, 0, 'not even a decode while it is off');

  // the game has not made its context yet: stay silent rather than open a second
  let opened = 0;
  installGlobals({ AudioContext: function () { opened++; return fakeMusicCtx().ctx; } });
  const late = new Music({ context: () => null, fetchImpl: async () => mp3() });
  assert.equal(await late.play('crypto'), false);
  assert.equal(opened, 0, 'no AudioContext of its own');
  assert.equal(late.playing, false);
  // and an unknown track is a no, not a throw
  assert.equal(await late.load('does-not-exist'), null);
});
