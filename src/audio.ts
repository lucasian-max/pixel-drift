/* Pixel Drift's audio numbers, as data.
 *
 * Everything the game plays is described here first: the per-car engine
 * voices (each one a stack of partials over a firing note, tuned per car and
 * capped in the midrange), the low wide tyre scrub, the layered impacts, and
 * the note sequences the power stingers play. The mix is the engine under the
 * powers, with the scrub and the hits as the physics the driver feels.
 * sound.ts does nothing but wire nodes and push these numbers into them,
 * which means the tuning can be read, reviewed and tested without a speaker.
 *
 * Pure: no AudioContext, no window, no side effects. scripts/audio.check.mjs
 * holds that line.
 */

export type Wave = 'sine' | 'square' | 'sawtooth' | 'triangle';

/* ---------------------------------------------------------------- the engine */

/** the HUD's gear band in km/h (pixelui.ts prints `1 + floor(kmh / 22)`) */
export const GEAR_KMH = 22;
/** the top gear the HUD will show */
export const TOP_GEAR = 6;
/** at or past this fraction of a gearband the engine is on the limiter */
export const LIMITER_FRAC = 0.94;

export interface GearState {
  /** the number the HUD prints; 1..6, or the reverse gear */
  readonly gear: number;
  readonly reverse: boolean;
  /** how far through its band the needle sits, 0..1 */
  readonly frac: number;
  readonly kmh: number;
}

/**
 * The gear the dashboard shows and the fraction of it the car is pulling.
 * The HUD derives its number from speed alone, so the engine does the same
 * thing from the same speed: the note can never show a gear the HUD doesn't.
 */
export function gearOf(speed: number): GearState {
  // the dashboard rounds before dividing, so the engine rounds the same way:
  // at 21.6 km/h the HUD already reads gear 2, and the note must agree
  const kmh = Math.round(Math.abs(speed) * 3.6);
  const reverse = speed < -0.5;
  const gear = Math.min(TOP_GEAR, 1 + Math.floor(kmh / GEAR_KMH));
  const lo = (gear - 1) * GEAR_KMH;
  const frac = Math.max(0, Math.min(1, (kmh - lo) / GEAR_KMH));
  return { gear, reverse, frac, kmh };
}

/** crank revolutions for a position inside a gear: this car's idle at the
 *  bottom, this car's redline at the top — the range is the voice's own */
export const revsOf = (frac: number, v: EngineVoice) =>
  v.idle + Math.max(0, Math.min(1, frac)) * (v.redline - v.idle);

/** a four-stroke crank, in hertz: revolutions per minute over sixty */
export const crankHz = (revs: number) => revs / 60;

/**
 * One partial of the generic engine: an oscillator at a multiple of the
 * car's firing note. The orders are kept low and the gains decaying, so the
 * whole voice lives in the midrange — the character comes from the waveform
 * mix (smooth triangles, rough saws, a half-order lope), never from
 * brightness.
 */
export interface StackSpec {
  /** the partial's frequency, in multiples of the firing note */
  readonly order: number;
  readonly type: Wave;
  readonly gain: number;
}

/** a turbo. The whistle needs sustained throttle to wind up and lets go when
 *  the throttle shuts, which is where the wastegate flutter and the anti-lag
 *  crackle come from. */
export interface TurboSpec {
  /** hertz at rest, before it spools */
  readonly from: number;
  /** hertz fully spooled */
  readonly to: number;
  /** how narrow the whistle is — a whistle, never a hiss */
  readonly q: number;
  /** its level against the engine's */
  readonly gain: number;
  /** seconds of sustained throttle to reach full boost */
  readonly spool: number;
  /** seconds off the throttle to lose it again */
  readonly bleed: number;
  /** hertz the wastegate barks at when the throttle shuts */
  readonly flutter: number;
  /** peak gain of one overrun crackle */
  readonly crackle: number;
}

/** how the rev limiter bites: a sung warble, or a hard cut */
export interface LimiterSpec {
  readonly wave: Wave;
  readonly hz: number;
  /** how much of the engine level the chop swings */
  readonly depth: number;
}

/** Everything a car does around its note. The harmonic stack above is the
 *  pitch; this is the identity: the air it breathes, the limiter, the whistle
 *  or the whine on top, what it does when the throttle shuts, and how its tyres
 *  and its sheet metal sound. */
export interface VoiceCharacter {
  /** intake and exhaust air: a level multiplier on the shared hiss band, and a
   *  hertz offset — positive is a bright intake, negative a deep exhaust */
  readonly intake: number;
  readonly intakeHz: number;
  /** how far the filter sits from the shared curve: the pearl opens up, the
   *  truck stays dark */
  readonly cutoffHz: number;
  readonly limiter: LimiterSpec;
  /** null for a car with no turbo */
  readonly turbo: TurboSpec | null;
  /** how hard the off-throttle texture lands; 0 is a car with none at all */
  readonly lift: number;
  /** tyre scrub: a hertz offset, a Q offset, and a level multiplier */
  readonly scrub: { readonly hz: number; readonly q: number; readonly level: number };
  /** the collision thud: a frequency multiplier and a level multiplier */
  readonly thud: { readonly hz: number; readonly level: number };
}

/** one car's engine: its idle, its stop, the firing note's voice, and the
 *  partials that give it a body. The gear bands are shared (the HUD owns
 *  them), so what differs per car is the character: where the note starts,
 *  where it stops, and how the generic engine is coloured. */
export interface EngineVoice {
  readonly idle: number;
  readonly redline: number;
  /** the firing note, in multiples of the crank: how many firing events the
   *  ear hears per crank turn — more cylinders, higher voice */
  readonly fire: number;
  /** the partials over the firing note, lowest first */
  readonly stack: readonly StackSpec[];
  readonly character: VoiceCharacter;
}

/* PEARL GT — the smooth six: a high-revving voice that stays civil. The
   firing note sits higher than the other two (a six hears more events per
   turn), and the stack is all triangles and sines — the brightness of a
   saw is deliberately absent, so the pearl wails without ever rasping.
   Its air is the brightest of the three and its limiter is a sung warble
   rather than a cut. Nothing happens off the throttle: a clean engine has
   nothing to burble. */
const PEARL_ENGINE: EngineVoice = {
  idle: 1000, redline: 7800, fire: 2.6,
  character: {
    intake: 1.18, intakeHz: 40, cutoffHz: 180,
    limiter: { wave: 'sine', hz: 17, depth: 0.20 },
    turbo: null,
    lift: 0,
    scrub: { hz: 40, q: 0.18, level: 0.92 },
    thud: { hz: 1.0, level: 1.0 },
  },
  stack: [
    { order: 1, type: 'triangle', gain: 0.45 },
    { order: 2, type: 'triangle', gain: 0.34 },
    { order: 3, type: 'triangle', gain: 0.18 },
    { order: 4, type: 'sine', gain: 0.10 },
  ],
};

/* GROUP B — the rally bark: a mid-revving voice built out of saws, so the
   note is rough the way a competition engine is rough, with a half-order
   square lope under it for the uneven-fire menace. The partials stop at the
   third order, so the bark lives below a kilohertz at the very stop — the
   identity is the rasp and the lope, never the shriek. The turbo is a low
   breathy whistle, the wastegate barks when the throttle shuts, and a few
   dry anti-lag ticks sit behind it. The limiter is a hard cut, because a
   Group B car is not polite about it. */
const GROUPB_ENGINE: EngineVoice = {
  idle: 850, redline: 6600, fire: 2.2,
  character: {
    intake: 0.86, intakeHz: -200, cutoffHz: 0,
    limiter: { wave: 'square', hz: 34, depth: 0.5 },
    turbo: { from: 700, to: 1100, q: 7, gain: 0.055, spool: 0.55, bleed: 0.35, flutter: 800, crackle: 0.09 },
    lift: 1,
    scrub: { hz: -25, q: -0.15, level: 1.15 },
    thud: { hz: 0.90, level: 1.05 },
  },
  stack: [
    { order: 0.5, type: 'square', gain: 0.16 },
    { order: 1, type: 'sawtooth', gain: 0.42 },
    { order: 2, type: 'sawtooth', gain: 0.24 },
    { order: 3, type: 'triangle', gain: 0.12 },
  ],
};

/* DUNE RUNNER — the torque truck: the lowest firing note of the three and the
   heaviest half-order lope, a sine so the big engine rocks instead of
   buzzing. The stack's top order is a quiet triangle — the truck's voice is
   the bottom of it. The filter is the darkest of the three, so it feels like
   torque rather than revs. */
const DUNE_ENGINE: EngineVoice = {
  idle: 750, redline: 5800, fire: 1.8,
  character: {
    intake: 1.05, intakeHz: -260, cutoffHz: -140,
    limiter: { wave: 'square', hz: 22, depth: 0.34 },
    turbo: null,
    lift: 0.35,
    scrub: { hz: -75, q: -0.1, level: 1.05 },
    thud: { hz: 0.72, level: 1.22 },
  },
  stack: [
    { order: 0.5, type: 'sine', gain: 0.28 },
    { order: 1, type: 'sawtooth', gain: 0.46 },
    { order: 2, type: 'sine', gain: 0.30 },
    { order: 3, type: 'triangle', gain: 0.16 },
  ],
};

/** the three cars, in variant order (PEARL GT, GROUP B, DUNE RUNNER) */
export const ENGINE_VOICES: readonly EngineVoice[] = [PEARL_ENGINE, GROUPB_ENGINE, DUNE_ENGINE];

/** the voice for a car variant; an out-of-range variant still gets an engine */
export function engineVoice(variant: number): EngineVoice {
  return ENGINE_VOICES[Math.max(0, Math.min(ENGINE_VOICES.length - 1, Math.round(variant)))] ?? PEARL_ENGINE;
}

/**
 * Where the lowpass sits. Off the throttle the note is a dull rumble; on it,
 * the filter opens and the top end comes through — the on-load / off-load
 * split that engine audio lives on. The floor passes the stack's body at
 * idle, and the top keeps every partial under ~1.6 kHz even at the stop: a
 * saw stretched past that stops sounding like an engine and starts sounding
 * like a buzzer, and the owner has ears.
 */
export const engineCutoff = (frac: number, load: number) =>
  420 + Math.max(0, Math.min(1, frac)) * 550 + Math.max(0, Math.min(1, load)) * 560;

/** the same curve, moved by the car: the pearl opens up, the truck stays dark */
export const voiceCutoff = (v: EngineVoice, frac: number, load: number) =>
  Math.max(200, engineCutoff(frac, load) + v.character.cutoffHz);

/** exhaust and induction: a thin band of noise under the notes — company, not
 *  a wash. The recordings carry their own air now, so this only adds a whisper
 *  of presence for the small speakers, and it stays in the low mids where it
 *  reads as breath rather than as a hiss over the engine */
export const hissCentre = (frac: number, load: number) =>
  400 + Math.max(0, Math.min(1, frac)) * 380 + Math.max(0, Math.min(1, load)) * 160;

/** the shared air band, coloured by the car: a bright intake or a deep exhaust */
export const voiceHissCentre = (v: EngineVoice, frac: number, load: number) =>
  Math.max(220, hissCentre(frac, load) + v.character.intakeHz);

/** the firing note, in hertz: the crank's own rate times the car's `fire`.
 *  This is the fundamental the stack's partials sit on — a four-stroke's
 *  events per crank turn, as the ear hears them */
export const firingHz = (revs: number, v: EngineVoice) => crankHz(revs) * v.fire;

/** engine level 0..1 of the master: idle is quiet, flat out and loaded is not.
 *  A real recording at a whisper is just noise, so this sits high enough to
 *  be an engine — but still under the power stingers, which stay the loudest
 *  thing in the game. */
export const engineLevel = (kmh: number, throttle: number) =>
  0.05 + Math.abs(throttle) * 0.045 + Math.min(1, kmh / 130) * 0.025;

/** the hiss layer's own level, as a share of the engine's: a fifth of it at
 *  most, so the stack stays the voice and the band stays underneath */
export const hissLevel = (load: number) => 0.10 + Math.max(0, Math.min(1, load)) * 0.12;

/* ----------------------------------------------------------------- tyre scrub */

/**
 * The squeal the owner asked back, rebuilt so it is not the old whistle: no
 * sung partial at all (that was the shriek), and the band sits low and wide
 * instead of high and narrow. Tyre scrub in the good arcade racers is a
 * textured hiss that leans on you as the slide builds — rubber on road, not
 * a kettle. Centre stays under ~1 kHz, the band never tightens past 2.2.
 */
export const squealCentre = (slip: number, kmh: number) => {
  const s = Math.max(0, Math.min(1, slip / 6));
  return 560 + s * 320 + Math.min(120, kmh * 0.7);
};

/** wide, always: a scrub, never a focused shriek */
export const squealQ = (slip: number) => 1.1 + Math.max(0, Math.min(1, slip / 6)) * 1.1;

/* the same scrub, coloured by the car: the pearl's tyres are tight and bright,
   the rally car's are wider and grainer, the truck's are fat and dull — the
   sound of what is under the car, not a different effect */

export const voiceSquealCentre = (v: EngineVoice, slip: number, kmh: number) =>
  Math.max(420, squealCentre(slip, kmh) + v.character.scrub.hz);

export const voiceSquealQ = (v: EngineVoice, slip: number) =>
  Math.max(1.0, Math.min(2.4, squealQ(slip) + v.character.scrub.q));

/* --------------------------------------------------------- one-shot vocabulary
   One shape for every one-shot: a tone that may glide, or a burst of filtered
   noise. sound.ts renders both; nothing else knows what a stinger is. */

export interface Tone {
  readonly k: 'tone';
  readonly at: number;      // seconds from the cue's start
  readonly f: number;       // hertz
  readonly to?: number;     // glide target, when it is not a steady note
  readonly dur: number;
  readonly type: Wave;
  readonly gain: number;    // peak, inside the fx bus
}

export interface Noise {
  readonly k: 'noise';
  readonly at: number;
  readonly centre: number;  // bandpass centre
  readonly to?: number;     // sweep target
  readonly q: number;
  readonly dur: number;
  readonly gain: number;
  readonly rate?: number;   // playback rate of the shared noise buffer
}

export type Event = Tone | Noise;

const tone = (at: number, f: number, dur: number, type: Wave, gain: number, to?: number): Tone =>
  to == null ? { k: 'tone', at, f, dur, type, gain } : { k: 'tone', at, f, to, dur, type, gain };
const noise = (at: number, centre: number, q: number, dur: number, gain: number, to?: number, rate?: number): Noise =>
  to == null ? { k: 'noise', at, centre, q, dur, gain, rate } : { k: 'noise', at, centre, to, q, dur, gain, rate };

/** how long a cue runs, for tests and for the renderer's stop times */
export const cueLength = (events: readonly Event[]) =>
  events.reduce((end, e) => Math.max(end, e.at + e.dur), 0);

/* -------------------------------------------------------------------- impact */

/**
 * A hit is layered, and the layers switch on with the hit: a low thud that
 * carries the weight, a body knock for the sheet metal, a short crack for the
 * transient, and — past a quarter strength — a spray of debris on top.
 * The owner kept these when the rest of the cue layer went. The car moves the
 * thud: the pearl is a light fibreglass tick, the truck is a deep slam.
 */
export function impactEvents(strength: number, variant = 0): Event[] {
  const s = Math.max(0, Math.min(1, strength));
  const thud = engineVoice(variant).character.thud;
  const out: Event[] = [
    tone(0, 130 * thud.hz, 0.22 + (1 - thud.hz) * 0.08, 'triangle',
      Math.min(0.34, (0.10 + s * 0.26) * thud.level), 40 * thud.hz),
    noise(0, 620 + s * 420, 0.9, 0.10, 0.06 + s * 0.10),
    noise(0, 3200, 0.7, 0.035, 0.035 + s * 0.045),
  ];
  if (s > 0.25) {
    // debris: a spray that scatters, so a second, slower grain follows the first
    out.push(noise(0.01, 2400, 0.6, 0.12 + s * 0.20, 0.10 * s, 1200));
    out.push(noise(0.07, 1700, 0.7, 0.10 + s * 0.16, 0.06 * s, 900, 0.8));
  }
  return out;
}

/* --------------------------------------------------------------- the overrun
   What a car does when the throttle shuts. Only two of the three have anything
   to say: the Group B's wastegate barks and its anti-lag ticks behind it, the
   truck lets out one heavy chuff, and the pearl is simply quiet. sound.ts plays
   these from the event tables like every other one-shot. */

/** the lift itself: the wastegate letting go, or a heavy off-throttle chuff */
export function liftEvents(variant: number): Event[] {
  const ch = engineVoice(variant).character;
  if (ch.lift <= 0) return [];
  const flutter = ch.turbo ? ch.turbo.flutter : 900;
  const out: Event[] = [
    noise(0, flutter, 1.4, 0.09, 0.11 * ch.lift, flutter * 0.55),
    noise(0.045, flutter * 0.6, 1.1, 0.07, 0.07 * ch.lift, flutter * 0.33, 0.9),
  ];
  // anti-lag: a few dry ticks behind the air, never a machine gun
  if (ch.turbo) {
    out.push(noise(0.10, flutter * 2.1, 2.2, 0.03, ch.turbo.crackle));
    out.push(noise(0.19, flutter * 1.7, 2.4, 0.028, ch.turbo.crackle * 0.8));
    out.push(noise(0.30, flutter * 2.4, 2.6, 0.025, ch.turbo.crackle * 0.62));
  }
  return out;
}

/** the overrun burble: one soft filtered puff, played now and then on a closed
 *  throttle, quieter than the lift itself so it never turns into a cue */
export function burbleEvents(variant: number): Event[] {
  const ch = engineVoice(variant).character;
  if (ch.lift <= 0) return [];
  const centre = ch.turbo ? ch.turbo.flutter * 0.45 : 420;
  return [noise(0, centre, 1.6, 0.06 + 0.02 * ch.lift, 0.05 * ch.lift, centre * 0.62, 0.85)];
}

/* ------------------------------------------------------------------ powers */

export interface Stinger {
  readonly name: string;
  readonly events: readonly Event[];
}

/* PEARL DRIFT — the orb shimmer. A struck bell: inharmonic partials, long
   decay, and one soft gliss underneath as the rear lets go. Loud enough to be
   heard over the engine it fires on top of, which is the whole point. */
const pearl: Stinger = {
  name: 'PEARL DRIFT',
  events: [
    tone(0, 1318.5, 0.9, 'sine', 0.10),
    tone(0, 2637, 0.55, 'sine', 0.038),
    tone(0, 3730, 0.35, 'sine', 0.026),
    tone(0, 660, 0.28, 'sine', 0.062, 990),
    noise(0, 6000, 0.8, 0.45, 0.026, 9000),
  ],
};

/* THUNDERCLAP — the burst. A crack on the transient, a falling square for the
   shove, a sub thump under it and a noise sweep for the air being pushed. */
const thunder: Stinger = {
  name: 'THUNDERCLAP',
  events: [
    tone(0, 1800, 0.06, 'square', 0.055, 1200),
    tone(0.01, 420, 0.28, 'square', 0.10, 90),
    tone(0, 150, 0.24, 'triangle', 0.14, 48),
    noise(0.005, 3500, 0.7, 0.30, 0.085, 400),
  ],
};

/* TUNNEL — the phase. Time stops: an upward shimmer under a whoosh as the
   world goes still. The snap when the car re-appears is POWER_LAND_EVENTS,
   because the player aims between the two and that can take a moment. */
const tunnel: Stinger = {
  name: 'TUNNEL',
  events: [
    tone(0, 400, 0.35, 'sine', 0.11, 1500),
    tone(0.002, 404, 0.35, 'sine', 0.062, 1516),
    noise(0, 600, 1.2, 0.38, 0.082, 2400),
  ],
};

/** ...and the snap: the car is simply somewhere else */
export const POWER_LAND_EVENTS: readonly Event[] = [
  tone(0, 1400, 0.12, 'sine', 0.09, 180),
  tone(0, 120, 0.14, 'triangle', 0.07, 58),
  noise(0, 1800, 2.0, 0.05, 0.06),
];

export const STINGERS: readonly Stinger[] = [pearl, thunder, tunnel];

/** the stinger for a power name; an unknown power still gets a voice */
export function stingerFor(name: string): Stinger {
  return STINGERS.find((s) => s.name === name) ?? {
    name: name || 'POWER',
    events: [tone(0, 520, 0.09, 'square', 0.06, 780), tone(0.09, 780, 0.14, 'square', 0.045, 1040)],
  };
}

/* ------------------------------------------------------------- game feel ----
   The lap chimes, the start lift, the UI clicks and the gravel scuffs are gone:
   the owner listened and kept exactly one voice of the cue layer — the powers.
   The engine above is the other voice, and it is the whole soundtrack. */
