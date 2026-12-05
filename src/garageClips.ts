import { assetPath } from './assets';

type WindowRect = { x: number; y: number; w: number; h: number };

/** Real, muted gameplay films, below the UI canvas rather than over its modals.
 * Regenerate with scripts/record-power-clips.mjs when cars or powers change. */
export class GaragePowerClips {
  private readonly sources = ['pearl-drift-defined', 'thunderclap-defined', 'tunnel-defined']
    .map(name => new URL(assetPath(`/clips/${name}.webm`), location.href).href);
  private readonly panel = document.createElement('div');
  private readonly video = document.createElement('video');
  private readonly status = document.createElement('span');
  private selected = -1;
  private fallback = false;
  private active = false;
  private readonly canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.panel.id = 'garage-power-clip';
    this.panel.setAttribute('aria-hidden', 'true');
    this.panel.style.cssText = 'position:fixed;display:none;overflow:hidden;pointer-events:none;' +
      'z-index:1;background:#292e36 center/cover no-repeat;color:#f2eee1;';
    this.video.id = 'garage-power-video';
    this.video.muted = this.video.defaultMuted = true;
    this.video.autoplay = this.video.loop = this.video.playsInline = true;
    this.video.disablePictureInPicture = true;
    this.video.preload = 'auto';
    this.video.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;';
    this.status.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center;' +
      'font-family:Silkscreen,monospace;';
    this.video.addEventListener('loadeddata', () => {
      if (this.video.currentSrc !== this.source()) return;
      this.video.style.visibility = 'visible';
      this.status.textContent = '';
    });
    this.video.addEventListener('error', () => {
      this.video.style.visibility = 'hidden';
      if (!this.fallback) {
        this.fallback = true;
        this.video.src = this.source();
        this.video.load();
        this.play();
      } else this.status.textContent = 'VIDEO UNAVAILABLE';
    });
    this.panel.append(this.video, this.status);
    document.body.append(this.panel);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.video.pause();
      else if (this.active) this.play();
    });
    // A gesture can resume playback on browsers that restrict muted autoplay.
    for (const event of ['pointerdown', 'keydown']) {
      addEventListener(event, () => { if (this.active && this.video.paused) this.play(); });
    }
  }

  private play() {
    void this.video.play().catch(() => { /* a later user gesture retries */ });
  }

  private source() {
    return this.fallback ? this.sources[this.selected].replace(/\.webm$/, '.mp4') : this.sources[this.selected];
  }

  place(rect: WindowRect | null, variant: number) {
    if (!rect) {
      if (this.active) this.video.pause();
      this.active = false;
      this.panel.style.display = 'none';
      return;
    }
    const wasActive = this.active;
    this.active = true;
    const box = this.canvas.getBoundingClientRect();
    const sx = box.width / this.canvas.width, sy = box.height / this.canvas.height;
    Object.assign(this.panel.style, {
      left: `${box.left + rect.x * sx}px`, top: `${box.top + rect.y * sy}px`,
      width: `${rect.w * sx}px`, height: `${rect.h * sy}px`,
      fontSize: `${8 * sy}px`, display: 'block',
    });
    const ci = ((variant % this.sources.length) + this.sources.length) % this.sources.length;
    if (ci !== this.selected) {
      this.selected = ci;
      this.fallback = !this.video.canPlayType('video/webm; codecs="vp9"');
      this.video.style.visibility = 'hidden';
      this.status.textContent = 'LOADING VIDEO';
      this.video.poster = this.sources[ci].replace(/\.webm$/, '.jpg');
      this.panel.style.backgroundImage = `url("${this.video.poster}")`;
      this.video.src = this.source();
      this.video.load();
      this.play();
    } else if (!wasActive) this.play();
  }
}
