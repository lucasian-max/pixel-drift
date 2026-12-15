import type { RailSound } from './passRail';

type Listener = { x: number; z: number; groundY: number; heading: number; vx: number; vz: number };

export function trainMix(train: RailSound, car: Listener) {
  const dx = train.x - car.x, dz = train.z - car.z;
  const distance = Math.hypot(dx, dz, (train.y - car.groundY) * 0.75);
  const fade = Math.min(1, Math.max(0, (126 - distance) / 33));
  const pan = Math.max(-0.88, Math.min(0.88, (dx * Math.cos(car.heading) - dz * Math.sin(car.heading)) / 32));
  const radial = (dx * (train.vx - car.vx) + dz * (train.vz - car.vz)) / Math.max(1, distance);
  return {
    gain: 0.68 * fade / (1 + (distance / 31) ** 2) * (train.inTunnel ? 0.72 : 1),
    pan,
    doppler: 1 - Math.max(-0.09, Math.min(0.09, radial / 343)),
    cutoff: train.inTunnel ? 410 : train.underBridge && Math.abs(dx) < 28 && Math.abs(dz) < 15 ? 620 : 1950,
  };
}

export class TrainAudio {
  private readonly ctx: AudioContext;
  private readonly noise: AudioBuffer;
  private readonly level: GainNode;
  private readonly pan: StereoPannerNode;
  private readonly filter: BiquadFilterNode;
  private readonly steam: GainNode;
  private readonly rumble: OscillatorNode;
  private lastJoint = -1;
  private lastHorn = 0;

  constructor(ctx: AudioContext, output: AudioNode, noise: AudioBuffer) {
    this.ctx = ctx;
    this.noise = noise;
    this.level = ctx.createGain();
    this.level.gain.value = 0;
    this.pan = ctx.createStereoPanner();
    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 1950;
    this.filter.connect(this.pan).connect(this.level).connect(output);

    this.rumble = ctx.createOscillator();
    this.rumble.type = 'triangle';
    this.rumble.frequency.value = 51;
    const bass = ctx.createGain();
    bass.gain.value = 0.26;
    this.rumble.connect(bass).connect(this.filter);
    this.rumble.start();

    const hiss = ctx.createBufferSource();
    hiss.buffer = noise;
    hiss.loop = true;
    const exhaust = ctx.createBiquadFilter();
    exhaust.type = 'bandpass';
    exhaust.frequency.value = 415;
    exhaust.Q.value = 0.52;
    this.steam = ctx.createGain();
    this.steam.gain.value = 0;
    hiss.connect(exhaust).connect(this.steam).connect(this.filter);
    hiss.start();
  }

  update(train: RailSound, car: Listener, silent: boolean) {
    const t = this.ctx.currentTime;
    const mix = trainMix(train, car);
    const joint = Math.floor(train.distance / 3.3);
    const horn = this.lastHorn !== train.horn;
    this.lastHorn = train.horn;
    this.level.gain.setTargetAtTime(silent ? 0 : mix.gain, t, 0.075);
    this.pan.pan.setTargetAtTime(mix.pan, t, 0.065);
    this.filter.frequency.setTargetAtTime(mix.cutoff, t, 0.12);
    this.rumble.frequency.setTargetAtTime((mix.cutoff === 620 ? 45 : 58 + train.speed * 0.59) * mix.doppler, t, 0.1);
    this.steam.gain.setTargetAtTime(train.speed > 0.5 ? 0.12 + 0.34 * Math.sin(train.distance * 0.82) ** 4 : 0.08, t, 0.025);
    if (!silent && mix.gain > 0.012) {
      if (joint > this.lastJoint && train.speed > 0.7) {
        this.clack(t, 1110 * mix.doppler, 0.45);
        this.clack(t + 0.055, 690 * mix.doppler, 0.29);
      }
      if (horn) this.horn(t, mix.doppler);
    }
    this.lastJoint = joint;
  }

  silence() {
    this.level.gain.setTargetAtTime(0, this.ctx.currentTime, 0.075);
  }

  private clack(t: number, centre: number, level: number) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), gain = ctx.createGain();
    src.buffer = this.noise;
    band.type = 'bandpass';
    band.frequency.value = centre;
    band.Q.value = 0.83;
    gain.gain.setValueAtTime(level, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    src.connect(band).connect(gain).connect(this.filter);
    src.start(t);
    src.stop(t + 0.12);
  }

  private horn(t: number, pitch: number) {
    const ctx = this.ctx;
    for (const [frequency, level] of [[218, 0.63], [291, 0.39], [436, 0.15]]) {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(frequency * pitch, t);
      osc.frequency.linearRampToValueAtTime(frequency * pitch * 0.976, t + 0.92);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(level, t + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.96);
      osc.connect(gain).connect(this.filter);
      osc.start(t);
      osc.stop(t + 0.98);
    }
  }
}
