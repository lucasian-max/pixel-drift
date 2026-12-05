import { assetPath } from './assets';

type WindowRect = { x: number; y: number; w: number; h: number };

/** Real, muted gameplay films, composited into the UI rather than DOM overlays.
 * Regenerate with scripts/record-power-clips.mjs when cars or powers change. */
export class GaragePowerClips {
  private readonly sources = ['pearl-drift-defined', 'thunderclap-defined', 'tunnel-defined']
    .map(name => new URL(assetPath(`/clips/${name}.webm`), location.href).href);
  private readonly video = document.createElement('video');
  private readonly poster = new Image();
  private selected = -1;
  private fallback = false;
  private active = false;
  private failed = false;

  constructor() {
    // Keep the decoder off-DOM: direct video overlays can punch an inverted
    // rectangle through a WebGL canvas on software compositors.
    this.video.muted = this.video.defaultMuted = true;
    this.video.autoplay = this.video.loop = this.video.playsInline = true;
    this.video.disablePictureInPicture = true;
    this.video.preload = 'auto';
    this.video.addEventListener('error', () => {
      if (!this.fallback) {
        this.fallback = true;
        this.video.src = this.source();
        this.video.load();
        this.play();
      } else this.failed = true;
    });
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

  select(variant: number | null) {
    if (variant === null) {
      if (this.active) this.video.pause();
      this.active = false;
      return;
    }
    const wasActive = this.active;
    this.active = true;
    const ci = ((variant % this.sources.length) + this.sources.length) % this.sources.length;
    if (ci !== this.selected) {
      this.selected = ci;
      this.fallback = !this.video.canPlayType('video/webm; codecs="vp9"');
      this.failed = false;
      this.poster.src = this.sources[ci].replace(/\.webm$/, '.jpg');
      this.video.src = this.source();
      this.video.load();
      this.play();
    } else if (!wasActive) this.play();
  }

  /** A video frame, not a live simulation or hand-drawn animation. The UI's
   * own canvas supplies scaling, modal layering and checker wipes. */
  draw(c: CanvasRenderingContext2D, rect: WindowRect): string {
    const ready = this.video.readyState >= 2 && this.video.currentSrc === this.source();
    const posterReady = this.poster.complete && this.poster.naturalWidth > 0;
    if (ready || posterReady) {
      const image = ready ? this.video : this.poster;
      const sw = ready ? this.video.videoWidth : this.poster.naturalWidth;
      const sh = ready ? this.video.videoHeight : this.poster.naturalHeight;
      const scale = Math.max(rect.w / sw, rect.h / sh);
      const cw = rect.w / scale, ch = rect.h / scale;
      c.drawImage(image, (sw - cw) / 2, (sh - ch) / 2, cw, ch, rect.x, rect.y, rect.w, rect.h);
    }
    return ready ? '' : this.failed ? 'VIDEO UNAVAILABLE' : 'LOADING VIDEO';
  }
}
