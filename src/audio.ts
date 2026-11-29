/* Pixel Drift's audio numbers, as data.
 *
 * Everything the game plays is described here first: the per-car engine
 * voices (each one a ladder of recorded loops, cut from a real onboard
 * recording of the car it stands for), the low wide tyre scrub, the layered
 * impacts, and the note sequences the power stingers play. The mix is the
 * engine under the powers, with the scrub and the hits as the physics the
 * driver feels. sound.ts does nothing but wire nodes and push these numbers
 * into them, which means the tuning can be read, reviewed and tested without
 * a speaker.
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
 * One recorded layer of an engine. Each car carries a ladder of these, cut
 * from a real onboard recording (see public/engines/CREDITS.md for where they
 * came from) and pitch-normalised so every layer's fundamental sits on the
 * same series rooted at the voice idle: at any needle position all audible
 * layers produce the same firing frequency, so a crossfade blends one engine
 * instead of beating two against each other. The top rungs are the loudest
 * steady take pitched up where the recording holds no real high-rpm plateau.
 */
export interface SampleSpec {
  /** served from public/engines; a loop cut at a whole number of firing periods */
  readonly url: string;
  /** the voice rpm this layer's pitch is true at: playback rate 1 */
  readonly revs: number;
}

/** the extra partial at the top of the box: a shimmer (Pearl) or a gear whine
 *  (Dune). The order is where it sits against the crank; a non-integer order
 *  reads as mesh and body noise rather than as a valve event. */
export interface HighSpec {
  readonly order: number;
  readonly type: Wave;
  readonly gain: number;
  /** the fraction of a gearband it starts to appear at, 0..1 */
  readonly from: number;
  /** seconds to open and close: a slow bloom is a shimmer, a tight one is mesh */
  readonly bloom: number;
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
  /** the 0.5-order knock's extra weight under load — torque, heard */
  readonly knock: number;
  readonly limiter: LimiterSpec;
  /** null for a car with no turbo */
  readonly turbo: TurboSpec | null;
  /** null for a car with nothing on top */
  readonly high: HighSpec | null;
  /** how hard the off-throttle texture lands; 0 is a car with none at all */
  readonly lift: number;
  /** tyre scrub: a hertz offset, a Q offset, and a level multiplier */
  readonly scrub: { readonly hz: number; readonly q: number; readonly level: number };
  /** the collision thud: a frequency multiplier and a level multiplier */
  readonly thud: { readonly hz: number; readonly level: number };
}

/** one car's engine: its idle, its stop, and the ladder of recorded loops that
 *  gives it a voice. The gear bands are shared (the HUD owns them), so what
 *  differs per car is the character: where the note starts, where it stops, and
 *  which real car the recordings were made of. */
export interface EngineVoice {
  readonly idle: number;
  readonly redline: number;
  readonly samples: readonly SampleSpec[];
  readonly character: VoiceCharacter;
}

/* PEARL GT — the smooth screamer: a Porsche 911 SC's own exhaust, an air-cooled
   flat six that chugs at idle and hardens as it climbs. The two top rungs are
   the loudest steady pull pitched up, because no road take holds a real
   high-rpm plateau. Its air is bright, its limiter is a sung warble rather
   than a cut, and the last fifth of every band blooms into a high shimmer
   over the recording. Nothing happens off the throttle: a clean engine has
   nothing to burble. */
const PEARL_ENGINE: EngineVoice = {
  idle: 1000, redline: 7800,
  character: {
    intake: 1.18, intakeHz: 40, cutoffHz: 180, knock: 0.15,
    limiter: { wave: 'sine', hz: 17, depth: 0.20 },
    turbo: null,
    high: { order: 12, type: 'sine', gain: 0.024, from: 0.78, bloom: 0.16 },
    lift: 0,
    scrub: { hz: 40, q: 0.18, level: 0.92 },
    thud: { hz: 1.0, level: 1.0 },
  },
  samples: [
    { url: '/engines/pearl-1000.ogg', revs: 1000 },
    { url: '/engines/pearl-1032.ogg', revs: 1032 },
    { url: '/engines/pearl-1452.ogg', revs: 1452 },
    { url: '/engines/pearl-2226.ogg', revs: 2226 },
    { url: '/engines/pearl-3935.ogg', revs: 3935 },
    { url: '/engines/pearl-5258.ogg', revs: 5258 },
  ],
};

/* GROUP B — the rally bark: a Toyota Corolla rally car outside, idling and
   free-revving on its own exhaust, the whole ladder an octave below the
   recording's series (the car is a race engine that idles at 1500 rpm — at
   face value the game played "7000 rpm" at half throttle) and the upper rungs
   tone-shaped so the top of the box barks instead of rasping. A Group B car
   is midrange and menace: the turbo is a low breathy whoosh, not a whistle,
   the wastegate barks when the throttle shuts, and a few dry anti-lag ticks
   sit behind it. The limiter is a hard cut, because a Group B car is not
   polite about it. */
const GROUPB_ENGINE: EngineVoice = {
  idle: 850, redline: 6600,
  character: {
    intake: 0.86, intakeHz: -200, cutoffHz: 0, knock: 0.5,
    limiter: { wave: 'square', hz: 34, depth: 0.5 },
    turbo: { from: 700, to: 1100, q: 7, gain: 0.055, spool: 0.55, bleed: 0.35, flutter: 800, crackle: 0.09 },
    high: null,
    lift: 1,
    scrub: { hz: -25, q: -0.15, level: 1.15 },
    thud: { hz: 0.90, level: 1.05 },
  },
  samples: [
    { url: '/engines/groupb-850.ogg', revs: 850 },
    { url: '/engines/groupb-981.ogg', revs: 981 },
    { url: '/engines/groupb-1635.ogg', revs: 1635 },
    { url: '/engines/groupb-2419.ogg', revs: 2419 },
    { url: '/engines/groupb-3662.ogg', revs: 3662 },
    { url: '/engines/groupb-4838.ogg', revs: 4838 },
  ],
};

/* DUNE RUNNER — the torque truck: a 1971 Hemi Cuda's V8, an engine that
   never met a torque band it didn't like, and it stops lowest of the three.
   The top rung is the big mid plateau pitched up half an octave, because the
   take's own top is all blips. The knock is its voice — the lope swells
   hardest under load — with a mechanical whine at a high mesh order over it
   and the darkest filter of the three, so it feels like torque rather than
   revs. */
const DUNE_ENGINE: EngineVoice = {
  idle: 750, redline: 5800,
  character: {
    intake: 1.05, intakeHz: -260, cutoffHz: -140, knock: 1.4,
    limiter: { wave: 'square', hz: 22, depth: 0.34 },
    turbo: null,
    high: { order: 11.3, type: 'sine', gain: 0.034, from: 0.5, bloom: 0.05 },
    lift: 0.35,
    scrub: { hz: -75, q: -0.1, level: 1.05 },
    thud: { hz: 0.72, level: 1.22 },
  },
  samples: [
    { url: '/engines/dune-750.ogg', revs: 750 },
    { url: '/engines/dune-1159.ogg', revs: 1159 },
    { url: '/engines/dune-2523.ogg', revs: 2523 },
    { url: '/engines/dune-2830.ogg', revs: 2830 },
    { url: '/engines/dune-4261.ogg', revs: 4261 },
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
 * split that engine audio lives on. The floor is high enough to pass a
 * recording's body (a loop is already the real thing; muffling it below 700 Hz
 * just buries it), and the top stays under the hiss band.
 */
export const engineCutoff = (frac: number, load: number) =>
  700 + Math.max(0, Math.min(1, frac)) * 2600 + Math.max(0, Math.min(1, load)) * 800;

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

/** how fast a layer spins for a needle position: its rate is 1 at its own
 *  revs and follows the needle between anchors, never straying past an
 *  octave either way — a slowed or hurried recording, not a new one */
export const sampleRateOf = (s: SampleSpec, revs: number) =>
  Math.max(0.5, Math.min(2, revs / s.revs));

/**
 * The crossfade, as data: each layer is a tent that spans from its neighbour
 * on one side to its neighbour on the other — full at its own revs, fading to
 * silence at the next anchor across, equal-power so the handover keeps its
 * loudness everywhere (at a midpoint both neighbours play at sqrt(1/2)).
 * The bottom layer owns everything below it and the top layer everything
 * above, so idle and redline are never silent.
 */
export function voiceSampleGains(v: EngineVoice, revs: number): number[] {
  const L = v.samples;
  return L.map((s, i) => {
    if (i === 0 && revs <= s.revs) return 1;
    if (i === L.length - 1 && revs >= s.revs) return 1;
    const lo = i === 0 ? v.idle : L[i - 1].revs;
    const hi = i === L.length - 1 ? v.redline : L[i + 1].revs;
    if (revs <= lo || revs >= hi) return 0;
    const t = revs <= s.revs
      ? (revs - lo) / (s.revs - lo)
      : (hi - revs) / (hi - s.revs);
    return Math.sqrt(Math.max(0, Math.min(1, t)));
  });
}

/** engine level 0..1 of the master: idle is quiet, flat out and loaded is not.
 *  A real recording at a whisper is just noise, so this sits high enough to
 *  be an engine — but still under the power stingers, which stay the loudest
 *  thing in the game. */
export const engineLevel = (kmh: number, throttle: number) =>
  0.05 + Math.abs(throttle) * 0.045 + Math.min(1, kmh / 130) * 0.025;

/** the hiss layer's own level, as a share of the engine's: a fifth of it at
 *  most, so the recording stays the voice and the band stays underneath */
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
