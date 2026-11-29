import type { Car } from './car';
import type { Features, TimeEntry, User } from './account';
import { CAR_POWERS, powerColour } from './powers';
/* the map cards draw every circuit's shape, not just the one you are on: the
   control polygons are the only thing this needs, and they are already loaded */
import { MAPS } from './world';
/* each circuit's medal targets and what has been earned on it: local records,
   so the cards stamp and the toast fires without asking the server anything */
import { MEDAL_COLOUR, MEDALS, earnedMedal, liveMedalToast } from './medals';
import type { Medal } from './medals';

const CREAM = '#f2eee1';
const INK = '#14161a';
const ACCENT = '#e0513f';

/* One accent per circuit, lifted from the identity each map already wears in
   its palette — the coast's lake, the pass's ice, the circuit's blossom — and
   brought to the red's own weight (the same mid lightness and saturation, only
   the hue moved) so a coloured card still sits inside the cream/ink/red family.
   They have to work three ways: cream text on them as a fill, as text on ink,
   and as a stroke on the slab, which is why none of them is the pale source
   colour itself. The yellow of Interlagos' flag pair stays in the map's kerbs
   and boards: at this size two accents on one tile reads as noise, and the
   green is the flag's field. */
const MAP_ACCENTS: Record<string, string> = {
  coast: '#1fb5a8',       // Saltmarsh Coast: turquoise — the lake's shallows, green side of the cyan
  alpine: '#4a7fd6',      // Frostbite Pass: glacier blue, well clear of the coast's green-cyan
  sakura: '#d4547e',      // Sakura Circuit: petal pink, the blossom tint given weight
  mesa: '#d0803a',        // Mirage Mesa: baked dust between the terracotta kerbs and the sand sky
  interlagos: '#2f9e55',  // Interlagos: the flag green its kerbs and boards fly
};
const mapAccent = (id: string | undefined) => (id && MAP_ACCENTS[id]) || ACCENT;
export { mapAccent };

const DIM = 'rgba(242,238,225,0.55)';
const INKD = 'rgba(20,22,26,0.55)';
const SLAB = 'rgba(43,43,51,0.88)';
const LINE = 'rgba(242,238,225,0.22)';
const SEG_OFF = 'rgba(242,238,225,0.14)';
const SEG_RED_OFF = 'rgba(224,81,63,0.22)';
const RULE = 'rgba(20,22,26,0.18)';
const SHADOW = 'rgba(8,10,12,0.8)';
const HINT = 'rgba(242,238,225,0.58)';
const ASPHALT = '#2b2b33';
/* the other half of the state coding the game already speaks: red is behind or
   against you, this teal — the coast accent's own hue — is ahead of your best */
const AHEAD = '#3fc7a8';

export interface AccountView {
  user: User | null;
  times: TimeEntry[];
  offline: boolean;
  busy: boolean;
  /** the board's first answer is still on the wire: the panel shows the
      loading dots, never a "NO TIMES YET" it is about to contradict */
  loading?: boolean;
  /** the map's rank-1 lap, when the server sent one: the title board only
      promises a ghost that actually exists to race */
  ghost?: { username: string } | null;
  /** public availability of the gated features; `requests` switches the
      temporary wishlist chip in and out of the corner menu */
  features?: Features | null;
}

/** Will the ghost car actually race this map? The title board sells the ghost,
    so the promise has to agree with the two gates src/main.ts applies: the
    server making the feature public (or an admin session), and the player's own
    SETTINGS switch, which is stored rather than passed. `?ghost=0` is the
    owner's kill switch and outranks both. */
function ghostRaceable(acct: AccountView): boolean {
  if (!acct.ghost) return false;
  if (acct.features?.ghost !== true && acct.user?.role !== 'admin') return false;
  try {
    if (localStorage.getItem('sprite-drift:ghost') === '0') return false;
  } catch { /* private mode: the toggle reads as on */ }
  return new URLSearchParams(location.search).get('ghost') !== '0';
}

export interface UiState {
  car: Car;
  lapTime: number;
  bestTime: number;
  started: boolean;
  paused: boolean;
  laps: number;
  /** parked on the line before the lap timer starts: C may swap cars */
  atLine?: boolean;
  /** chase camera lock state: false means the player orbited away */
  camLocked?: boolean;
  /** TUNNEL aim mode: the sim is frozen, the player is placing the car */
  aiming?: boolean;
  maps?: { id: string; name: string }[];
  mapIndex?: number;
  mapName?: string;
  carNames?: string[];
  /** garage ratings for the selected car, from ./carStats: 1..10 per axis */
  carStatRows?: { label: string; rating: number; best: boolean }[];
  power?: {
    name: string; active: boolean; ready: boolean;
    cd: number; time: number; duration: number; cooldown: number; color: string; charge?: number;
  };
  garage?: boolean;
  powerInfo?: boolean;
  /** the player's own settings modal, from the title's SETTINGS button */
  settings?: boolean;
  /** one chip row per player-tunable thing, hit id setting-${name}; a row
      with `value` is a cycler (chip shows the value, click advances it) */
  settingsRows?: { name: string; label: string; on: boolean; value?: string }[];
  /** lifetime + personal numbers for the modal's stats block: seconds and ms
      per field, 0 best = none yet */
  stats?: {
    maps: { map: string; best: number }[];
    pbAvg: number;          // mean of the bests that exist
    laps: number;           // completed laps, lifetime
    driveMs: number;        // summed lap clocks, lifetime
    favCar: string;         // the car with the most laps, '—' before any
  };
  /** the full-board modal: one map per page, every ranked player, the whole
      username. Pages flip with the tabs or A/D; the wheel scrolls rows. */
  fullBoard?: {
    maps: { id: string; name: string; rows: { rank: number; username: string; ms: number }[] }[];
    page: number;            // which map is on show (index into maps)
    scroll: number;          // rows scrolled past, clamped by the caller
    offline: boolean;
    loading?: boolean;      // the hierarchy is still on the wire
    me: string;             // uppercase own username, '' when signed out
  };
  /** the title leaderboard panel is a choice now: false hides it */
  board?: boolean;
  /** the feature-competition card (temporary: delete at submission): the
      owner's announcement, first thing on the title, centered. Present means
      show; `endsAt` is the deadline in ms off the server's one constant, and
      drives the red countdown pill. Title-only furniture — no modal, no key
      trapping; X, click-away, Escape or starting a run dismisses it, and it
      is back next visit while the competition is live */
  contest?: { endsAt: number };
  /** the announcement card itself: raised once per browser session, not on
   *  every map switch. The countdown box above draws on `contest` alone, so
   *  the deadline stays on screen after the card is dismissed or skipped */
  contestCard?: boolean;
  powerBlurb?: string;
  powerEffect?: string;
  powerDuration?: number;
  powerCooldown?: number;
  adminPanel?: boolean;
  adminConfirm?: boolean;
  adminUpload?: string;
  warning?: string;
  notice?: string;
  /** the lap just completed, in a small bar at the bottom: ms is the lap
      time, pb a new personal best, delta the gap to the old best */
  lapBar?: { ms: number; pb: boolean; delta: number | null; a: number };
  /** how far round the circuit the live lap is, 0..1: the PB chip samples the
      clock against the stored best's pace once per tenth */
  lapProgress?: number;
  /** the settled gap to the best on the lap that just ended, ms, positive
      behind: the PB chip's reading at the line, whether or not the lap bar's
      own gate is on */
  lapDelta?: number | null;
  offTrack?: boolean;
  /** the ghost car is inside one of the record's power windows: the power's
      name, shown in a chip so the burst on the ghost reads as an event */
  ghostPower?: string;
  bestFlash?: boolean;
  account?: AccountView;
}

const fmt = (t: number) => {
  if (!isFinite(t) || t <= 0) return '--:--.--';
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  const cs = Math.floor((t * 100) % 100);
  return `${m}:${s.toString().padStart(2, '0')}.${cs.toString().padStart(2, '0')}`;
};

/** hours:minutes:seconds, minutes:seconds under an hour — lifetime driving time */
const fmtDur = (ms: number) => {
  if (!Number.isFinite(ms) || ms <= 0) return '0:00';
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
};

const fmtMs = (ms: number) => {
  if (!isFinite(ms) || ms <= 0) return '--:--.--';
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const cs = Math.floor((ms % 1000) / 10);
  return `${m}:${s.toString().padStart(2, '0')}.${cs.toString().padStart(2, '0')}`;
};

/** a gap in seconds, always signed: +1.24 behind, -0.38 ahead, +0.00 level */
const signed = (sec: number) => {
  const r = Math.round(sec * 100) / 100;
  return `${r >= 0 ? '+' : ''}${r.toFixed(2)}`;
};

function pxRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string) {
  c.fillStyle = fill;
  c.fillRect(x + 1, y, w - 2, h);
  c.fillRect(x, y + 1, w, h - 2);
}
function pxBorder(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string) {
  c.fillStyle = col;
  c.fillRect(x + 1, y, w - 2, 1);
  c.fillRect(x + 1, y + h - 1, w - 2, 1);
  c.fillRect(x, y + 1, 1, h - 2);
  c.fillRect(x + w - 1, y + 1, 1, h - 2);
}

export type HitId = 'prev-car' | 'next-car' | 'solo' | 'login' | 'logout'
  | 'power-info' | 'garage' | 'garage-back' | 'menu'
  | 'admin' | 'admin-close' | 'admin-clear' | 'admin-dashboard' | 'admin-upload' | `admin-del-${number}`
  | 'settings' | `setting-${string}` | 'requests'
  | 'contest-write' | 'contest-close'
  | 'retry'
  | 'board-all' | 'fullboard-close' | `fb-map-${string}` | `pick-map-${string}`;

interface Button { id: HitId; x: number; y: number; w: number; h: number; label: string }

export class PixelUI {
  private ctx: CanvasRenderingContext2D;
  private w = 576;
  private h = 360;

  private mapPts: Float32Array;
  private mapCX = 0; private mapCZ = 0; private mapExt = 1;
  private tickX = 0; private tickZ = 0; private tickNX = 0; private tickNZ = 0;

  private bCarPrev: Button = { id: 'prev-car', x: 0, y: 0, w: 24, h: 24, label: '<' };
  private bCarNext: Button = { id: 'next-car', x: 0, y: 0, w: 24, h: 24, label: '>' };
  private bInfo: Button = { id: 'power-info', x: 0, y: 0, w: 70, h: 12, label: 'POWER INFO' };
  private bGarage: Button = { id: 'garage', x: 0, y: 0, w: 64, h: 12, label: 'VIEW CAR' };
  private bGarageBack: Button = { id: 'garage-back', x: 0, y: 0, w: 48, h: 14, label: 'BACK' };
  private bSettings: Button = { id: 'settings', x: 0, y: 0, w: 66, h: 14, label: 'SETTINGS' };
  /** the temporary wishlist chip: canvas side is only the way in — the board
      itself is a DOM overlay in src/main.ts */
  private bRequests: Button = { id: 'requests', x: 0, y: 0, w: 66, h: 14, label: 'REQUESTS' };
  /** the feature-competition card's two buttons: into the board, or away.
   *  (temporary: delete with the card at submission) */
  private bContestWrite: Button = { id: 'contest-write', x: 0, y: 0, w: 74, h: 16, label: 'WRITE ONE' };
  private bContestClose: Button = { id: 'contest-close', x: 0, y: 0, w: 16, h: 14, label: 'X' };
  private bSolo: Button = { id: 'solo', x: 0, y: 0, w: 148, h: 28, label: 'SOLO' };
  private bMenu: Button = { id: 'menu', x: 0, y: 0, w: 66, h: 18, label: 'M MENU' };
  private bLogin: Button = { id: 'login', x: 0, y: 0, w: 72, h: 14, label: 'SIGN IN' };
  private bLogout: Button = { id: 'logout', x: 0, y: 0, w: 72, h: 14, label: 'SIGN OUT' };
  private bAdmin: Button = { id: 'admin', x: 0, y: 0, w: 62, h: 14, label: 'ADMIN' };
  private bAdminClear: Button = { id: 'admin-clear', x: 0, y: 0, w: 104, h: 16, label: 'CLEAR BOARD' };
  private bAdminDash: Button = { id: 'admin-dashboard', x: 0, y: 0, w: 104, h: 16, label: 'DASHBOARD' };
  private bAdminUpload: Button = { id: 'admin-upload', x: 0, y: 0, w: 120, h: 16, label: 'UPLOAD RUNS' };
  private bAdminClose: Button = { id: 'admin-close', x: 0, y: 0, w: 58, h: 16, label: 'CLOSE' };
  private buttons: Button[] = [];
  /** the panels' one way out of OFFLINE — the same chip on the title panel
      and in the full board, so the way back is the same gesture everywhere */
  private bRetry: Button = { id: 'retry', x: 0, y: 0, w: 50, h: 14, label: 'RETRY' };

  private lastBest = -1;
  private bestUntil = -1;
  /** the tenth of the circuit the PB chip last sampled, and the gap it read */
  private paceMark = -1;
  private paceDelta: number | null = null;

  /** when the title's entrance timeline started, and the last clock seen */
  private titleAt = -1;
  private now = 0;
  /** pressed chip and the frame it went down: three frames down, one past */
  private pressId: string | null = null;
  private pressAt = -1;
  /** pointer in client space, resolved to a hit id at the end of each draw */
  private hx = -1;
  private hy = -1;
  private hoverId: string | null = null;
  /** the corner menu (account, admin, settings, power) is the UI's own state */
  private menuOpen = false;
  /** the settings modal's second page: the keybindings reference */
  settingsKeys = false;
  /** the gear digit flashes when the band rolls over — a shift you can see */
  private lastGear = '';
  private gearFlash = 0;
  private menuAt = -1;
  private wasStarted = false;
  private wasGarage = false;
  /** the checker wipe between the title and the race */
  private wipeAt = -1;
  /** a circuit switch: close the field, hold it shut, hand the page over under it */
  private wipeCb: (() => void) | null = null;
  /** booted behind the curtain (?cover): the first frame starts the reveal, not a fresh close */
  private bootCover = false;
  /** each circuit's outline, normalised, built once for the map cards */
  private outlines = new Map<string, { pts: Float32Array; ext: number; dot: boolean }>();
  /** when the feature-competition card dropped in; -1 when it is away.
   *  (temporary: delete with the card at submission) */
  private contestAt = -1;

  /** the garage's power-demo window, in canvas pixels, or null when no demo is
      on screen. src/main.ts parks the power clip over exactly this rect, so the
      film and the animation it falls back to cover the same ground. */
  demoWindow: { x: number; y: number; w: number; h: number } | null = null;

  /** the garage band's top edge in canvas pixels, or 0 when no band is up.
      src/main.ts centres the studio shot in the space above it, so the car is
      never sliced by the spec sheet at a short board. */
  garageBandTop = 0;

  onAction?: (a: HitId) => void;

  /** The handler table lives with the handlers (src/main.ts); this side only
      insists that every id it draws answers to one. A dev build installs the
      table's own test, and the first chip that draws with nothing behind it
      throws here instead of shipping dead — the competition card's X was
      drawn, hoverable and inert for exactly that reason. A player-facing build
      never installs the test and pays a null check per frame. */
  private actionTest: ((id: string) => boolean) | null = null;
  /** ids that drew with no handler: recorded so the verdict is readable from a
      probe or the console long after the frame went by */
  private deadIds = new Set<string>();
  setActionTest(test: (id: string) => boolean) { this.actionTest = test; }
  get deadButtons(): string[] { return [...this.deadIds]; }
  private audit() {
    const test = this.actionTest;
    if (!test) return;
    for (const b of this.buttons) {
      if (test(b.id) || this.deadIds.has(b.id)) continue;
      this.deadIds.add(b.id);
      /* Thrown out of band: the frame finishes, the game stays on screen, and
         the error still lands in the console uncaught. A throw from inside the
         frame would come up through boot()'s catch and replace the whole title
         with a stack trace — loud, but it hides the chip it is reporting. */
      const msg = `ui: "${b.id}" is drawn but no handler answers to it (see ACTIONS in src/main.ts)`;
      setTimeout(() => { throw new Error(msg); }, 0);
    }
  }

  constructor(private canvas: HTMLCanvasElement, track: { x: number; z: number }[], start?: { x: number; z: number }) {
    this.ctx = canvas.getContext('2d')!;

    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of track) {
      if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z; if (p.z > maxZ) maxZ = p.z;
    }
    this.mapCX = (minX + maxX) / 2;
    this.mapCZ = (minZ + maxZ) / 2;
    this.mapExt = Math.max(maxX - minX, maxZ - minZ, 1);

    this.mapPts = new Float32Array(track.length * 2);
    for (let i = 0; i < track.length; i++) {
      this.mapPts[i * 2] = (track[i].x - this.mapCX) / this.mapExt;
      this.mapPts[i * 2 + 1] = (track[i].z - this.mapCZ) / this.mapExt;
    }

    const sp = start ?? track[0];
    let si = 0, sbd = Infinity;
    for (let i = 0; i < track.length; i++) {
      const d = (track[i].x - sp.x) ** 2 + (track[i].z - sp.z) ** 2;
      if (d < sbd) { sbd = d; si = i; }
    }
    const a = track[si], b = track[(si + 1) % track.length] ?? a;
    let dx = b.x - a.x, dz = b.z - a.z;
    const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
    this.tickX = (a.x - this.mapCX) / this.mapExt;
    this.tickZ = (a.z - this.mapCZ) / this.mapExt;
    this.tickNX = -dz; this.tickNZ = dx;

    this.resize();

    /* hover and press are the UI's own business: #ui is pointer-events:none, so
       the probes ride the window, and they only ever read this.buttons — the
       same rects the frame was drawn with, never a second guess at them */
    addEventListener('pointermove', (e) => { this.hx = e.clientX; this.hy = e.clientY; });
    addEventListener('pointerdown', (e) => {
      this.hx = e.clientX; this.hy = e.clientY;
      const id = this.hitIdAt(e.clientX, e.clientY);
      if (!id) { this.menuOpen = false; return; }
      this.pressId = id;
      this.pressAt = -1;
      if (id !== 'menu') this.menuOpen = false;
    }, true);
  }

  /** the corner menu is drawn and hit-tested here: main.ts only forwards the
      press, so nothing about it can touch the race */
  toggleMenu() {
    this.menuOpen = !this.menuOpen;
    this.menuAt = this.now;
  }

  resize() {
    this.w = this.canvas.width;
    this.h = this.canvas.height;
    this.ctx.imageSmoothingEnabled = false;
  }

  private font(size: number, weight = 400) {
    this.ctx.font = `${weight} ${size}px Silkscreen, ui-monospace, monospace`;
  }

  /** glyph width at the spacing the text will actually be drawn with */
  private measure(s: string, size: number, weight: number, spacing = 0) {
    const c = this.ctx;
    this.font(size, weight);
    c.letterSpacing = `${spacing}px`;
    const wide = c.measureText(s).width;
    c.letterSpacing = '0px';
    return Math.ceil(wide);
  }

  private text(s: string, x: number, y: number, o: {
    size?: number; weight?: number; color?: string; align?: CanvasTextAlign; baseline?: CanvasTextBaseline;
    spacing?: number;
  } = {}) {
    const c = this.ctx;
    this.font(o.size ?? 8, o.weight ?? 400);
    c.letterSpacing = `${o.spacing ?? 0}px`;
    c.fillStyle = o.color ?? CREAM;
    c.textAlign = o.align ?? 'left';
    c.textBaseline = o.baseline ?? 'top';
    c.fillText(s, x, y);
    c.letterSpacing = '0px';
  }

  /** The one truncation policy: a string that does not fit loses its tail and
      wears an ellipsis. The title's fifth card used to read INTERLAGO and a
      long name IMSOAWESOMECO — the first looks like a typo, the second like a
      second player. A cut string says it was cut, everywhere. */
  private fit(s: string, maxW: number, size: number, weight = 400, spacing = 0) {
    if (this.measure(s, size, weight, spacing) <= maxW) return s;
    let cut = s;
    while (cut.length > 1 && this.measure(`${cut}…`, size, weight, spacing) > maxW) {
      cut = cut.slice(0, -1);
    }
    return `${cut}…`;
  }

  /** the pre-data state: three dots lighting in turn, so a panel that is still
      waiting says so instead of announcing an empty board it will contradict a
      breath later. Purely visual, like every other cue here. */
  private skeleton(cx: number, y: number) {
    const c = this.ctx;
    const phase = Math.floor((this.now * 2.4) % 3);
    for (let i = 0; i < 3; i++) {
      c.fillStyle = i === phase ? 'rgba(242,238,225,0.6)' : 'rgba(242,238,225,0.16)';
      c.fillRect(Math.round(cx) - 10 + i * 8, Math.round(y), 3, 3);
    }
  }

  /** the way out of OFFLINE: a small chip, centred on the column it belongs
      to. The panels used to sit there until the tab was focused again. */
  private retryChip(cx: number, y: number) {
    const c = this.ctx;
    const b = this.bRetry;
    b.w = this.measure('RETRY', 8, 700) + 18;
    b.h = 14;
    b.x = Math.round(cx - b.w / 2);
    b.y = Math.round(y);
    const hot = this.hoverId === b.id;
    pxRect(c, b.x, b.y, b.w, b.h, hot ? 'rgba(242,238,225,0.18)' : SLAB);
    pxBorder(c, b.x, b.y, b.w, b.h, hot ? CREAM : 'rgba(242,238,225,0.55)');
    this.text(b.label, b.x + b.w / 2, b.y + 3, {
      size: 8, weight: 700, color: CREAM, align: 'center',
    });
    this.buttons.push({ ...b });
  }

  /** the id under a client-space point, against the rects the last frame drew */
  private hitIdAt(clientX: number, clientY: number): HitId | null {
    const r = this.canvas.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    const x = ((clientX - r.left) / r.width) * this.w;
    const y = ((clientY - r.top) / r.height) * this.h;
    for (const b of this.buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
    }
    return null;
  }

  hit(clientX: number, clientY: number): HitId | null {
    return this.hitIdAt(clientX, clientY);
  }

  draw(state: UiState, time: number) {
    this.paint(state, time);
    this.audit();
  }

  /** the frame itself. draw() wraps it, because every path through it leaves
      the frame's buttons behind and those are what the audit reads. */
  private paint(state: UiState, time: number) {
    const c = this.ctx;
    this.now = time;
    this.demoWindow = null;
    this.garageBandTop = 0;
    c.clearRect(0, 0, this.w, this.h);
    c.imageSmoothingEnabled = false;

    /* arrived behind the boot curtain: start at the moment the field is fully
       closed, so the first thing the player sees of the new circuit is the
       chequers opening off it — never a half-built world */
    if (this.bootCover) {
      this.wipeAt = time - 0.62 * 0.46;
      this.bootCover = false;
    }

    /* crossing between the title and the race is a change of screen, not a
       fade: the checker wipe runs out and the entrance replays behind it.
       The garage is the same crossing: without the wipe, the flat band
       paints a beat before the studio camera finishes its dolly and the
       screen reads as the pixel UI alone on cream, the car arriving late.
       A wipe the boot curtain already armed is never overridden */
    if ((state.started !== this.wasStarted || !!state.garage !== this.wasGarage) && this.wipeAt < 0) {
      this.wipeAt = time;
      this.menuOpen = false;
      this.titleAt = -1;
    }
    if (state.started !== this.wasStarted) this.wasStarted = state.started;
    if (!!state.garage !== this.wasGarage) {
      this.titleAt = -1;
      this.wasGarage = !!state.garage;
    }

    if (state.adminPanel) {
      this.drawAdminPanel(state);
      this.drawWipe(time);
      return;
    }

    if (!state.started) {
      if (state.garage) this.drawGarage(state);
      else this.drawTitle(time, state);
      this.drawWipe(time);
      /* a clip over the demo window would sit on top of the wipe's chequers */
      if (this.wipeAt >= 0) this.demoWindow = null;
      return;
    }
    this.buttons.length = 0;

    const car = state.car;
    const kmh = Math.round(Math.abs(car.speed) * 3.6);
    const gear = car.speed < -0.5 ? 'R' : Math.min(6, 1 + Math.floor(kmh / 22)).toString();

    // NEW BEST: auto-detected from bestTime drops, or forced via bestFlash.
    const best = state.bestTime;
    if (this.lastBest < 0) this.lastBest = best;
    else {
      if (isFinite(best) && best > 0 && (this.lastBest <= 0 || best < this.lastBest - 1e-6)) {
        this.bestUntil = time + 2.6;
      }
      this.lastBest = best;
    }
    if (state.bestFlash) this.bestUntil = Math.max(this.bestUntil, time + 2.6);

    const tx = 8, ty = 16, tw = 136, th = 46;
    pxRect(c, tx, ty, tw, th, CREAM);
    c.fillStyle = ACCENT;
    c.fillRect(tx, ty + 3, 3, th - 6);
    const lapLabel = 'LAP ' + Math.min(99, state.laps + 1).toString().padStart(2, '0');
    this.font(8, 700);
    const lapW = Math.ceil(c.measureText(lapLabel).width) + 14;
    pxRect(c, tx + 2, ty - 9, lapW, 11, ACCENT);
    this.text(lapLabel, tx + 2 + lapW / 2, ty - 7, { size: 8, weight: 700, color: CREAM, align: 'center' });
    this.text('TIME', tx + 10, ty + 7, { size: 8, color: INKD });
    this.text(fmt(state.lapTime), tx + tw - 8, ty + 4, { size: 16, weight: 700, color: INK, align: 'right' });
    c.fillStyle = RULE;
    c.fillRect(tx + 8, ty + 27, tw - 14, 1);
    this.text('BEST', tx + 10, ty + 31, { size: 8, color: INKD });
    this.text(fmt(state.bestTime), tx + tw - 8, ty + 31, { size: 8, color: INK, align: 'right' });
    this.drawPaceChip(state);

    const dw = 88, dh = 38, dx = this.w - dw - 8, dy = 34;
    const drifting = car.drifting;
    pxRect(c, dx, dy, dw, dh, drifting ? ACCENT : SLAB);
    pxBorder(c, dx, dy, dw, dh, drifting
      ? ((time * 9) % 2 < 1 ? 'rgba(242,238,225,1)' : 'rgba(242,238,225,0.45)')
      : 'rgba(242,238,225,0.25)');
    this.text('DRIFT', dx + 6, dy + 4, { size: 8, color: drifting ? CREAM : DIM });
    this.text(String(Math.round(car.driftScore)), dx + dw - 6, dy + 12, {
      size: 16, weight: 700, color: CREAM, align: 'right',
    });
    const bw = dw - 12;
    c.fillStyle = drifting ? 'rgba(242,238,225,0.2)' : SEG_OFF;
    c.fillRect(dx + 6, dy + 30, bw, 3);
    const slipFrac = Math.min(1, car.slip / 8);
    if (slipFrac > 0) {
      c.fillStyle = drifting ? CREAM : DIM;
      c.fillRect(dx + 6, dy + 30, Math.max(1, Math.round(bw * slipFrac)), 3);
    }

    /* the banner and the key chips share the top edge: the chips are right
       aligned and may not reach back over the banner, so they measure against
       its right edge before deciding how much they can say */
    const bannerW = Math.min(180, this.w - 230);
    const bannerRight = Math.round((this.w - bannerW) / 2) + bannerW + 10;

    const pw = state.power;
    if (pw) {
      /* top banner, centred: the right edge used to stack five boxes — drift,
         power, menu, cam, sound — so nothing on that side could breathe */
      const pwW = bannerW, pwH = 34;
      const pwX = Math.round((this.w - pwW) / 2), pwY = 8;
      const active = pw.active;
      const darkText = active && pw.color === '#ffe14a';
      pxRect(c, pwX, pwY, pwW, pwH, active ? pw.color : SLAB);
      pxBorder(c, pwX, pwY, pwW, pwH, active ? 'rgba(242,238,225,0.9)' : LINE);
      this.text(pw.name, pwX + 6, pwY + 4, {
        size: 8, weight: 700, color: active ? (darkText ? INK : CREAM) : CREAM,
      });
      /* while the aim disc is open the power is mid-use: "READY / PRESS SHIFT" would be
         telling the player to fire the thing they are already placing */
      const status = state.aiming ? 'AIMING'
        : active ? 'ACTIVE' : pw.ready ? 'READY' : `${Math.ceil(pw.cd)}s`;
      this.text(status, pwX + pwW - 6, pwY + 4, {
        size: 8, weight: 700, align: 'right',
        color: active ? (darkText ? INK : CREAM) : pw.ready ? ACCENT : DIM,
      });
      const chargeFrac = active && pw.charge !== undefined ? Math.min(1, pw.charge) : undefined;
      const frac = chargeFrac !== undefined
        ? chargeFrac
        : active
          ? Math.min(1, pw.time / pw.duration)
          : 1 - Math.min(1, pw.cd / pw.cooldown);
      c.fillStyle = active ? 'rgba(20,22,26,0.28)' : SEG_OFF;
      c.fillRect(pwX + 6, pwY + pwH - 8, pwW - 12, 3);
      c.fillStyle = active ? (darkText ? INK : CREAM) : pw.color;
      c.fillRect(pwX + 6, pwY + pwH - 8, Math.max(1, Math.round((pwW - 12) * frac)), 3);
      const hint = state.aiming
        ? 'POSITION SHIFTED · CLICK TO PLACE'
        : active
          ? (pw.charge !== undefined ? 'SLIDE TO CHARGE' : 'ACTIVE')
          : 'PRESS SHIFT TO SHIFT';
      this.text(this.fit(hint, pwW - 12, 8), pwX + 6, pwY + 16, { size: 8, color: active ? (darkText ? INK : CREAM) : DIM });
    }

    {
      this.font(8, 700);
      const bw = Math.ceil(c.measureText('M MENU').width) + 22;
      const bh = 18;
      const bx = this.w - bw - 8, by = 8;
      pxRect(c, bx, by, bw, bh, SLAB);
      pxBorder(c, bx, by, bw, bh, LINE);
      this.text('M MENU', bx + bw / 2, by + 5, { size: 8, weight: 700, color: CREAM, align: 'center' });
      this.bMenu.x = bx; this.bMenu.y = by; this.bMenu.w = bw; this.bMenu.h = bh;
      this.buttons.push(this.bMenu);

      const unlocked = state.camLocked === false;
      const camInk = unlocked ? 'T RELOCK CAM' : 'T UNLOCK CAM';
      // measure with the weight that gets drawn: bold text is wider, and a
      // regular-weight measure used to run the label out of its own box
      this.font(8, unlocked ? 700 : 400);
      /* longest label that still stops short of the banner: the car key first,
         then the full cam label, then the bare key at 4:3 widths */
      const room = bx - 6 - bannerRight;
      const candidates = state.atLine ? [`C CAR   ${camInk}`, camInk, 'T CAM'] : [camInk, 'T CAM'];
      let keys = candidates[candidates.length - 1];
      let kw = 0;
      for (const cand of candidates) {
        const wid = Math.ceil(c.measureText(cand).width) + 12;
        if (wid <= room) { keys = cand; kw = wid; break; }
      }
      if (kw === 0) kw = Math.ceil(c.measureText(keys).width) + 12;
      const kx = Math.max(8, bx - kw - 6), ky = 11;
      pxRect(c, kx, ky, kw, 13, unlocked ? ACCENT : SLAB);
      pxBorder(c, kx, ky, kw, 13, unlocked ? CREAM : LINE);
      this.text(keys, kx + 6, ky + 3, {
        size: 8, weight: unlocked ? 700 : 400,
        color: unlocked ? CREAM : HINT,
      });
    }

    if (state.warning) this.drawToast(state.warning, 78);
    else if (state.offTrack) {
      this.drawOffChip(time);
    } else if (state.notice) {
      this.drawNotice(state.notice, 78);
    }
    if (state.ghostPower) this.drawGhostChip(time, state.ghostPower);
    this.drawMedalToast(state);

    if (time < this.bestUntil) {
      const bbw = 118, bbh = 22;
      const bx = Math.round(this.w / 2 - bbw / 2);
      const by = 50;
      pxRect(c, bx, by, bbw, bbh, ACCENT);
      pxBorder(c, bx, by, bbw, bbh, (time * 10) % 2 < 1 ? 'rgba(242,238,225,1)' : 'rgba(242,238,225,0.3)');
      this.text('NEW BEST', this.w / 2, by + 3, { size: 16, weight: 700, color: CREAM, align: 'center' });
      for (let j = 0; j < 2; j++) {
        for (let k = 0; k < 2; k++) {
          c.fillStyle = (j + k) % 2 === 0 ? CREAM : 'rgba(242,238,225,0.35)';
          c.fillRect(bx + 6 + j * 3, by + 6 + k * 3, 3, 3);
          c.fillRect(bx + bbw - 9 - j * 3, by + 6 + k * 3, 3, 3);
        }
      }
    }

    /* the map is as wide as its longest stage name and no wider: the name sits
       in a tab under it, and a tab that overhangs its own box by 32 CSS px
       reads as a piece of the HUD that has come loose. A narrow board caps the
       map instead — the strip between the map and the speedo is the only room
       the key legend has, and the legend matters more than the last letters of
       the circuit's name */
    let stage = (state.mapName ?? state.maps?.[state.mapIndex ?? 0]?.name ?? 'PIXEL DRIFT').toUpperCase();
    this.font(8, 700);
    const stageW = Math.ceil(c.measureText(stage).width);
    const ms = this.w < 480 ? 80 : Math.max(96, Math.min(112, stageW + 12));
    const mx = 8, my = this.h - ms - 26;
    pxRect(c, mx, my, ms, ms, SLAB);
    pxBorder(c, mx, my, ms, ms, LINE);
    this.drawMap(car, mx + 5, my + 5, ms - 10, mapAccent(state.maps?.[state.mapIndex ?? 0]?.id));
    stage = this.fit(stage, ms - 10, 8, 700);
    pxRect(c, mx, my + ms + 6, ms, 14, CREAM);
    this.text(stage, mx + ms / 2, my + ms + 8, { size: 8, weight: 700, color: INK, align: "center" });

    const sw = 150, sh = 82, sx = this.w - sw - 8, sy = this.h - sh - 8;
    pxRect(c, sx, sy, sw, sh, SLAB);
    pxBorder(c, sx, sy, sw, sh, LINE);
    this.text('KM/H', sx + sw - 8, sy + 5, { size: 8, color: DIM, align: 'right' });
    const sp = String(kmh);
    const big = sp.length >= 3 ? 40 : 48;
    this.text(sp, sx + sw - 10, sy + (sp.length >= 3 ? 19 : 14), {
      size: big, weight: 700, color: CREAM, align: 'right',
    });
    // the flash is the shift itself: the band rolled over, the digit inverts
    if (gear !== this.lastGear) { this.lastGear = gear; this.gearFlash = 7; }
    else if (this.gearFlash > 0) this.gearFlash--;
    c.fillStyle = this.gearFlash > 0 ? CREAM : ACCENT;
    c.fillRect(sx + 10, sy + 26, 22, 22);
    this.text(gear, sx + 21, sy + 30, { size: 16, weight: 700, color: this.gearFlash > 0 ? INK : CREAM, align: 'center' });
    this.text('GEAR', sx + 10, sy + 52, { size: 8, color: DIM });
    const iw = sw - 16, gap = 3;
    const segw = Math.floor((iw - gap * 13) / 14);
    const barW = segw * 14 + gap * 13;
    let segX = sx + 8 + ((iw - barW) >> 1);
    const segY = sy + sh - 11;
    const lit = Math.round(Math.min(1, kmh / 120) * 14);
    for (let i = 0; i < 14; i++) {
      const red = i >= 11;
      if (i < lit) c.fillStyle = red ? ACCENT : CREAM;
      else c.fillStyle = red ? SEG_RED_OFF : SEG_OFF;
      c.fillRect(segX + i * (segw + gap), segY, segw, 5);
    }

    if (state.aiming) {
      const msg = 'AIM · CLICK TO PLACE · ESC CANCELS';
      this.font(8, 700);
      const hw = Math.ceil(c.measureText(msg).width) + 16;
      const hx = Math.round(this.w / 2 - hw / 2), hy = this.h - 18;
      pxRect(c, hx, hy, hw, 14, CREAM);
      pxBorder(c, hx, hy, hw, 14, (time * 3) % 1 < 0.5 ? INK : 'rgba(21,24,26,0.35)');
      this.text(msg, this.w / 2, hy + 3, { size: 8, weight: 700, color: INK, align: 'center' });
    } else if (state.laps === 0) {
      /* every hint the race has, in the strip between the minimap and the
         speedo, wrapped before a single key is dropped: at 4:3 the old line
         lost exactly POWER and RESET, which are the two keys a beached beginner
         needs most. Three rows or more go on one plate instead of three loose
         chips, so a narrow board reads as a legend rather than a stack. */
      const parts = ['WASD DRIVE', 'SPACE DRIFT', 'SHIFT/F POWER', 'R RESET'];
      const pad = this.w < 480 ? 12 : 16;
      const gapL = mx + ms + 8, gapR = this.w - 158 - 8;
      const rows = this.fitRows(parts, gapR - gapL, pad);
      this.font(8);
      const hw = Math.max(...rows.map((r) => Math.ceil(c.measureText(r).width))) + pad;
      /* the strip sits centred on the board, unless that would run under one of
         the instruments — then it is centred in the gap it has */
      const mid = this.w / 2;
      const cx0 = mid - hw / 2 >= gapL && mid + hw / 2 <= gapR ? mid : (gapL + gapR) / 2;
      const hx = Math.round(cx0 - hw / 2);
      const top = this.h - 18 - (rows.length - 1) * 16;
      const ph = 14 + (rows.length - 1) * 16;
      pxRect(c, hx, top, hw, ph, SLAB);
      pxBorder(c, hx, top, hw, ph, LINE);
      rows.forEach((row, i) => this.text(row, cx0, this.h - 18 - (rows.length - 1 - i) * 16 + 3,
        { size: 8, color: 'rgba(242,238,225,0.8)', align: 'center' }));
    }

    if (state.lapBar && !state.aiming) {
      const lb = state.lapBar;
      const left = `LAP ${fmtMs(lb.ms)}`;
      const tag = lb.pb ? 'NEW PB' : lb.delta == null ? '' : `+${(lb.delta / 1000).toFixed(2)}`;
      const lw = this.measure(left, 8, 700);
      const tw = tag ? this.measure(tag, 8, 700) + 12 : 0;
      const bw = lw + tw + 26;
      const bx = Math.round(this.w / 2 - bw / 2), by = this.h - 18;
      c.globalAlpha = lb.a;
      pxRect(c, bx, by, bw, 14, SLAB);
      pxBorder(c, bx, by, bw, 14, lb.pb ? ACCENT : LINE);
      this.text(left, bx + 13, by + 3, { size: 8, weight: 700, color: CREAM });
      if (tag) {
        this.text(tag, bx + 13 + lw + 12, by + 3, {
          size: 8, weight: 700, color: lb.pb ? ACCENT : DIM,
        });
      }
      c.globalAlpha = 1;
    }

    if (state.paused) this.drawPause(state);

    this.drawWipe(time);
  }

  /** close the chequer field over whatever is on screen and hand the page over
      once it is shut — a circuit switch navigates from under the curtain */
  cover(then: () => void) {
    this.wipeAt = performance.now() / 1000;
    this.wipeCb = then;
  }

  /** this page booted behind the curtain (?cover): reveal, don't close */
  startCovered() {
    this.bootCover = true;
  }

  /** the curtain at full close, painted straight onto the canvas before the
      world exists — the new circuit loads behind chequers, never behind a
      half-built scene */
  static checkerField(canvas: HTMLCanvasElement) {
    const c = canvas.getContext('2d');
    if (!c) return;
    const cell = 8;
    for (let i = 0; i * cell < canvas.width; i++) {
      for (let j = 0; j * cell < canvas.height; j++) {
        c.fillStyle = (i + j) % 2 === 0 ? CREAM : ASPHALT;
        c.fillRect(i * cell, j * cell, cell, cell);
      }
    }
  }

  /** the checker wipe: a field of 8px cells that closes in from the left and
      opens out again, on the same beat as the edges. Seven steps each way, so
      it reads as a curtain of chequers rather than a dissolve. */
  private drawWipe(time: number) {
    if (this.wipeAt < 0) return;
    const u = (time - this.wipeAt) / 0.46;
    /* a circuit switch: close and HOLD shut. The handover fires from under the
       full field; if the navigation somehow stalls, the wipe runs past u = 1
       and clears itself, so a stuck curtain can never brick the screen */
    if (this.wipeCb) {
      if (u < 0) return;
      const out = u < 0.62 ? Math.round(Math.min(1, u / 0.62) * 7) / 7 : 1;
      this.wipeField(out);
      if (out >= 1) { const cb = this.wipeCb; this.wipeCb = null; cb(); }
      if (u >= 1) this.wipeAt = -1;
      return;
    }
    if (u < 0 || u >= 1) { this.wipeAt = -1; return; }
    const quant = (p: number) => Math.round(Math.min(1, Math.max(0, p)) * 7) / 7;
    const out = u < 0.62 ? quant(u / 0.62) : 1 - quant((u - 0.62) / 0.38);
    this.wipeField(out);
  }

  /** the chequer field itself: closed at 1, a red leading edge while it runs */
  private wipeField(out: number) {
    const c = this.ctx;
    const cell = 8;
    const cols = Math.ceil(this.w / cell), rows = Math.ceil(this.h / cell);
    const edge = Math.round(cols * out);
    for (let i = 0; i < edge; i++) {
      for (let j = 0; j < rows; j++) {
        c.fillStyle = (i + j) % 2 === 0 ? CREAM : ASPHALT;
        c.fillRect(i * cell, j * cell, cell, cell);
      }
    }
    if (edge > 0 && edge < cols) {
      c.fillStyle = ACCENT;
      c.fillRect(edge * cell - cell, 0, cell, this.h);
    }
  }

  private drawAdminPanel(state: UiState) {
    const c = this.ctx;
    this.buttons.length = 0;
    c.fillStyle = 'rgba(10,12,16,0.72)';
    c.fillRect(0, 0, this.w, this.h);

    const w = Math.min(430, this.w - 20);
    const h = 296;
    const x = Math.round((this.w - w) / 2);
    const y = Math.round((this.h - h) / 2);
    pxRect(c, x, y, w, h, SLAB);
    pxBorder(c, x, y, w, h, ACCENT);

    this.text('ADMIN', x + 14, y + 11, { size: 16, weight: 700, color: ACCENT, spacing: 1 });
    this.text((state.mapName ?? 'LEADERBOARD').toUpperCase(), x + w - 14, y + 13, {
      size: 8, weight: 700, color: CREAM, align: 'right', spacing: 1,
    });
    this.text('DELETE A TIME OR CLEAR THE BOARD', x + 14, y + 30, { size: 8, color: DIM });

    c.fillStyle = LINE;
    c.fillRect(x + 12, y + 42, w - 24, 1);
    this.text('RK', x + 14, y + 48, { size: 8, color: DIM });
    this.text('PLAYER', x + 38, y + 48, { size: 8, color: DIM });
    this.text('TIME', x + w - 46, y + 48, { size: 8, color: DIM, align: 'right' });

    const acct = state.account;
    const rows = acct?.times ?? [];
    const n = Math.min(10, rows.length);
    for (let i = 0; i < n; i++) {
      const t = rows[i];
      const ry = y + 62 + i * 15;
      this.text(String(t.rank).padStart(2, '0'), x + 14, ry, { size: 8, color: DIM });
      let name = t.username.toUpperCase();
      this.font(8);
      while (name.length > 1 && c.measureText(name).width > w - 120) name = name.slice(0, -1);
      this.text(name, x + 38, ry, { size: 8, color: CREAM });
      this.text(fmtMs(t.ms), x + w - 46, ry, { size: 8, color: CREAM, align: 'right' });
      const bx = x + w - 32, by = ry - 2;
      pxRect(c, bx, by, 18, 11, 'rgba(224,81,63,0.18)');
      pxBorder(c, bx, by, 18, 11, 'rgba(224,81,63,0.75)');
      this.text('X', bx + 9, by + 1, { size: 8, weight: 700, color: ACCENT, align: 'center' });
      this.buttons.push({ id: `admin-del-${i}`, x: bx, y: by, w: 18, h: 11, label: 'X' });
    }
    if (n === 0) {
      this.text('NO TIMES ON THIS BOARD', x + w / 2, y + 80, {
        size: 8, color: DIM, align: 'center', spacing: 1,
      });
    }

    this.bAdminClear.label = state.adminConfirm ? 'SURE? CLEAR' : 'CLEAR BOARD';
    this.bAdminClear.x = x + 12;
    this.bAdminClear.y = y + h - 30;
    pxRect(c, this.bAdminClear.x, this.bAdminClear.y, this.bAdminClear.w, this.bAdminClear.h,
      state.adminConfirm ? ACCENT : SLAB);
    pxBorder(c, this.bAdminClear.x, this.bAdminClear.y, this.bAdminClear.w, this.bAdminClear.h,
      state.adminConfirm ? CREAM : 'rgba(242,238,225,0.55)');
    this.text(this.bAdminClear.label, this.bAdminClear.x + this.bAdminClear.w / 2,
      this.bAdminClear.y + 4, { size: 8, weight: 700, color: CREAM, align: 'center' });
    this.buttons.push(this.bAdminClear);

    this.bAdminDash.x = x + 124;
    this.bAdminDash.y = y + h - 30;
    pxRect(c, this.bAdminDash.x, this.bAdminDash.y, this.bAdminDash.w, this.bAdminDash.h, SLAB);
    pxBorder(c, this.bAdminDash.x, this.bAdminDash.y, this.bAdminDash.w, this.bAdminDash.h,
      'rgba(242,238,225,0.55)');
    this.text(this.bAdminDash.label, this.bAdminDash.x + this.bAdminDash.w / 2,
      this.bAdminDash.y + 4, { size: 8, color: CREAM, align: 'center' });
    this.buttons.push(this.bAdminDash);

    this.bAdminClose.x = x + w - this.bAdminClose.w - 12;
    this.bAdminClose.y = y + h - 30;
    pxRect(c, this.bAdminClose.x, this.bAdminClose.y, this.bAdminClose.w, this.bAdminClose.h, SLAB);
    pxBorder(c, this.bAdminClose.x, this.bAdminClose.y, this.bAdminClose.w, this.bAdminClose.h,
      'rgba(242,238,225,0.55)');
    this.text(this.bAdminClose.label, this.bAdminClose.x + this.bAdminClose.w / 2,
      this.bAdminClose.y + 4, { size: 8, color: CREAM, align: 'center' });
    this.buttons.push(this.bAdminClose);

    this.text(state.adminUpload ?? "UPLOAD THIS BROWSER'S 60 HZ RUNS", x + w / 2, y + h - 68, {
      size: 8, color: state.adminUpload ? ACCENT : HINT, align: 'center',
    });

    this.bAdminUpload.x = Math.round(x + w / 2 - this.bAdminUpload.w / 2);
    this.bAdminUpload.y = y + h - 52;
    pxRect(c, this.bAdminUpload.x, this.bAdminUpload.y, this.bAdminUpload.w, this.bAdminUpload.h, SLAB);
    pxBorder(c, this.bAdminUpload.x, this.bAdminUpload.y, this.bAdminUpload.w, this.bAdminUpload.h,
      'rgba(242,238,225,0.55)');
    this.text(this.bAdminUpload.label, this.bAdminUpload.x + this.bAdminUpload.w / 2,
      this.bAdminUpload.y + 4, { size: 8, color: CREAM, align: 'center' });
    this.buttons.push(this.bAdminUpload);
  }

  private drawPowerInfo(state: UiState) {
    const c = this.ctx;
    this.buttons.length = 0;
    c.fillStyle = 'rgba(10,12,16,0.62)';
    c.fillRect(0, 0, this.w, this.h);
    const w = Math.min(330, this.w - 24), h = 146;
    const x = Math.round((this.w - w) / 2), y = Math.round((this.h - h) / 2);
    pxRect(c, x, y, w, h, SLAB);
    pxBorder(c, x, y, w, h, 'rgba(242,238,225,0.75)');
    const name = state.power?.name ?? 'POWER';
    this.text(name, x + w / 2, y + 10, { size: 16, weight: 700, color: ACCENT, align: 'center' });
    this.text('CAR POWER', x + w / 2, y + 32, { size: 8, color: DIM, align: 'center', spacing: 2 });
    const blurb = state.powerBlurb ?? '';
    this.font(8);
    const words = blurb.split(' ');
    const lines: string[] = [];
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (c.measureText(test).width > w - 28 && line) {
        lines.push(line);
        line = word;
      } else line = test;
    }
    if (line) lines.push(line);
    lines.forEach((l, i) => {
      this.text(l, x + w / 2, y + 48 + i * 11, { size: 8, color: CREAM, align: 'center' });
    });
    if (state.powerEffect) {
      this.text(state.powerEffect, x + w / 2, y + 78, {
        size: 8, weight: 700, color: ACCENT, align: 'center', spacing: 1,
      });
    }
    this.text('PRESS SHIFT TO ACTIVATE', x + w / 2, y + 92, {
      size: 8, weight: 700, color: CREAM, align: 'center', spacing: 1,
    });
    this.text(`${(state.powerDuration ?? 0).toFixed(1)}s ACTIVE   ${state.powerCooldown ?? 0}s COOLDOWN`,
      x + w / 2, y + 106, { size: 8, color: DIM, align: 'center' });
    this.bInfo.label = 'CLOSE';
    // reset the width: the corner menu last used this button at row width,
    // and the CLOSE chip here is the 70-wide original again
    this.bInfo.w = 70;
    this.bInfo.x = Math.round(x + w / 2 - 35);
    this.bInfo.y = y + h - 22;
    pxRect(c, this.bInfo.x, this.bInfo.y, this.bInfo.w, this.bInfo.h, SLAB);
    pxBorder(c, this.bInfo.x, this.bInfo.y, this.bInfo.w, this.bInfo.h, 'rgba(242,238,225,0.6)');
    this.text(this.bInfo.label, this.bInfo.x + this.bInfo.w / 2, this.bInfo.y + 2,
      { size: 8, color: CREAM, align: 'center' });
    this.buttons.push(this.bInfo);
  }

  private drawGarage(state: UiState) {
    const c = this.ctx;
    this.buttons.length = 0;
    const w = this.w;
    const cx = Math.round(w / 2);
    const rows = state.carStatRows ?? [];
    const names = state.carNames ?? ['CAR'];
    const ci = ((state.car.variant % names.length) + names.length) % names.length;
    const nm = (names[ci] ?? 'CAR').toUpperCase();
    const pw = CAR_POWERS[ci] ?? CAR_POWERS[0];
    const accent = powerColour(ci);

    /* The band is a spec sheet now, in three cells that each own their space:
       the ratings column on the left, the car's name over its arrows across the
       top, and the power plate — name in display type, the effect in a driver's
       words, a live demo of it running — on the right, under the rule.

       POWER INFO and BACK left the band completely. They were the two chips
       sitting in its corner, and at narrow widths the POWER INFO lettering ran
       under BACK's box; they are the screen's own header now — BACK top-left,
       POWER INFO top-right — corners the car never reaches at any aspect. */
    const compact = w < 600;
    const bandH = compact ? 104 : 100;
    const by = this.h - 8 - bandH;
    pxRect(c, 8, by, w - 16, bandH, SLAB);
    pxBorder(c, 8, by, w - 16, bandH, LINE);
    /* the studio shot behind this band frames itself above it: the band is
       where the car's rear bumper used to be cut off at a short board */
    this.garageBandTop = by;

    /* the ratings keep their ten segments at every board: the whole point of
       the column is that 6 and 7 read apart, so the segments narrow instead of
       the count. A 400-wide board (800x600 at 2x) has room for them only at
       3 px a segment — before the integer scale it had 480 and never noticed */
    const narrow = w < 440;
    const rLabelX = narrow ? 10 : compact ? 14 : 18;
    const rBarX = narrow ? 60 : compact ? 66 : 78;
    const rSegW = narrow ? 3 : compact ? 4 : 6;
    const rEdge = rBarX + 10 * (rSegW + 1) + 22;
    const ratings = rows.length > 0 && cx - 34 - rEdge - 6 >= (narrow ? 24 : 40);
    const maxHalf = ratings ? cx - 34 - (rEdge + 6) : Math.round((w - 96) / 2);

    let nameSize = 16;
    let nmW = this.measure(nm, nameSize, 700);
    while (nameSize > 8 && nmW > maxHalf * 2) {
      nameSize -= 4;
      nmW = this.measure(nm, nameSize, 700);
    }
    this.text(nm, cx, by + 6 + (16 - nameSize) / 2, {
      size: nameSize, weight: 700, color: CREAM, align: 'center',
    });

    /* the arrows sit outside the measured name, like the title chooser: a fixed
       offset put them on top of longer names (DUNE RUNNER is 151px at 16px) */
    this.bCarPrev.x = Math.max(12, Math.round(cx - nmW / 2 - 34));
    this.bCarPrev.y = by + 4;
    this.bCarNext.x = Math.min(w - 36, Math.round(cx + nmW / 2 + 10));
    this.bCarNext.y = by + 4;
    for (const [b, dir] of [[this.bCarPrev, -1], [this.bCarNext, 1]] as [Button, number][]) {
      pxRect(c, b.x, b.y, b.w, b.h, SLAB);
      pxBorder(c, b.x, b.y, b.w, b.h, 'rgba(242,238,225,0.55)');
      this.pixelArrow(b.x + 6, b.y + 7, dir);
      this.buttons.push(b);
    }

    // the rule that hands the lower tier to the power plate
    c.fillStyle = LINE;
    c.fillRect(12, by + 32, w - 24, 1);

    /* ---- the plate: what the power is called, and what it does ----------- */
    const tx = ratings ? rEdge + 12 : 16;
    const dw = Math.max(96, Math.min(compact ? 148 : 210, w - tx - 118));
    const dx = w - 14 - dw;
    const dh = 54;
    const dy = by + 36;
    const colW = Math.max(70, dx - 12 - tx);
    /* the plate tier's top. Every tagline is written to land in two lines at
       the narrower column, so the block never grows a stray third line */
    const py = by + 38;

    // a signature bar in the power's own colour, down the plate's edge
    c.fillStyle = accent;
    c.fillRect(tx - 6, py, 2, 48);

    /* the header names the block and the car's identity in one phrase: two
       labels at opposite ends of the row read as two unrelated things */
    const head = 'CAR POWER';
    this.text(head, tx, py, { size: 8, color: DIM, spacing: 1 });

    let pwSize = compact ? 16 : 20;
    let pwW = this.measure(pw.name, pwSize, 700);
    while (pwSize > 12 && pwW > colW) {
      pwSize -= 4;
      pwW = this.measure(pw.name, pwSize, 700);
    }
    this.text(pw.name, tx, py + 12, { size: pwSize, weight: 700, color: accent });

    /* the effect in a driver's words, never the multipliers — those stay on the
       POWER INFO card for anyone who wants them */
    const lines = this.wrap(pw.tagline ?? '', colW, 8, 400).slice(0, 3);
    lines.forEach((l, i) => {
      this.text(l, tx, py + 30 + i * 10, { size: 8, color: CREAM });
    });

    this.drawPowerDemo(ci, dx, dy, dw, dh, accent);

    // ratings under the rule: ten hard segments per axis so 6 and 7 read apart
    if (ratings) {
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const ry = py + i * 10;
        this.text(row.label, rLabelX, ry, { size: 8, color: row.best ? ACCENT : DIM });
        const segs = 10, gap = 1;
        for (let s = 0; s < segs; s++) {
          c.fillStyle = s < row.rating ? ACCENT : SEG_OFF;
          c.fillRect(rBarX + s * (rSegW + gap), ry + 1, rSegW, 4);
        }
        this.text(String(row.rating), rBarX + segs * (rSegW + gap) + 5, ry, {
          size: 8, weight: 700, color: row.best ? ACCENT : CREAM,
        });
      }
    }

    /* ---- the header's two chips ----------------------------------------- */
    const hot = this.hoverId;
    const chip = (b: Button, label: string, x: number, paint: (on: boolean) => void) => {
      const press = this.press(b.id);
      b.label = label;
      b.x = x;
      b.y = 10 + press.dy;
      b.h = 16 + press.dh;
      const on = hot === b.id;
      pxRect(c, b.x, b.y, b.w, b.h, SLAB);
      pxBorder(c, b.x, b.y, b.w, b.h, on ? CREAM : 'rgba(242,238,225,0.55)');
      paint(on);
      this.buttons.push({ ...b });
    };
    this.bGarageBack.w = 60;
    chip(this.bGarageBack, 'BACK', 10, () => {
      this.pixelArrow(this.bGarageBack.x + 6, this.bGarageBack.y + 4, -1);
      this.text('BACK', this.bGarageBack.x + 18, this.bGarageBack.y + 4,
        { size: 8, color: CREAM });
    });
    this.bInfo.w = 70;
    chip(this.bInfo, 'POWER INFO', w - 10 - this.bInfo.w, (on) => {
      this.text('POWER INFO', this.bInfo.x + this.bInfo.w / 2, this.bInfo.y + 4,
        { size: 8, color: CREAM, align: 'center', weight: on ? 700 : 400 });
    });
    if (state.powerInfo) this.drawPowerInfo(state);
    /* POWER INFO dims the screen and drops a card across the band, so the clip
       steps aside for as long as it is up */
    this.demoWindow = state.powerInfo ? null : { x: dx + 1, y: dy + 1, w: dw - 2, h: dh - 2 };
    this.hoverId = this.hitIdAt(this.hx, this.hy);
  }

  /** greedy wrap against a pixel width, measured at the spacing it draws with */
  private wrap(s: string, maxW: number, size: number, weight: number, spacing = 0): string[] {
    const c = this.ctx;
    this.font(size, weight);
    c.letterSpacing = `${spacing}px`;
    const out: string[] = [];
    let line = '';
    for (const word of s.split(' ')) {
      const test = line ? `${line} ${word}` : word;
      if (line && c.measureText(test).width > maxW) { out.push(line); line = word; }
      else line = test;
    }
    if (line) out.push(line);
    c.letterSpacing = '0px';
    return out;
  }

  /** Key hints packed into a strip: one line while the widest separator still
      fits, then two, and only then a narrower separator. Nothing is dropped
      while a form of the whole set fits — the race legend lost POWER and RESET
      exactly where a beginner needed them. `pad` is what the plate adds to the
      text. */
  private fitRows(parts: string[], budget: number, pad: number): string[] {
    const wide = (r: string) => this.measure(r, 8, 400) + pad;
    for (const maxRows of [1, 2]) {
      for (const sep of ['   ', '  ', ' ']) {
        const rows: string[] = [];
        let fits = true;
        for (const p of parts) {
          if (!rows.length) { rows.push(p); continue; }
          const joined = `${rows[rows.length - 1]}${sep}${p}`;
          if (wide(joined) <= budget) rows[rows.length - 1] = joined;
          else if (rows.length < maxRows) rows.push(p);
          else { fits = false; break; }
        }
        if (fits && rows.every((r) => wide(r) <= budget)) return rows;
      }
    }
    return parts;   // narrower than every form: one key per line, still all of them
  }

  /** The plate's live demo: a strip of road, the car, and the power doing what
      the plate says it does. Stepped at ten cells a second off the draw clock,
      every position a whole pixel — animation cells, never an alpha fade. The
      window is a mid grey on purpose: the car's glass and tyres are near-black
      and its body is cream, so both read only against something between them. */
  private drawPowerDemo(ci: number, x: number, y: number, w: number, h: number, accent: string) {
    const c = this.ctx;
    pxRect(c, x, y, w, h, '#363943');
    pxBorder(c, x, y, w, h, accent + '66');

    /* the window is a window: the launch's speed lines start behind the car and
       would otherwise print straight onto the plate at the start of its run */
    c.save();
    c.beginPath();
    c.rect(x + 1, y + 1, w - 2, h - 2);
    c.clip();

    /* each power gets the loop its action needs, so no demo ever parks at the
       end of its own film: ten cells a second, always a whole count of them */
    const loop = [2.4, 2.4, 2.0][ci] ?? 2.4;
    const cells = Math.round(loop * 10);
    const f = Math.floor(((this.now % loop) / loop) * cells);
    const ground = y + h - 12;
    const gx = x + 6;
    const gw = w - 12;

    // the road: one hard edge, then a run of kerb cells
    c.fillStyle = 'rgba(20,22,26,0.55)';
    c.fillRect(gx, ground, gw, 9);
    c.fillStyle = 'rgba(242,238,225,0.55)';
    c.fillRect(gx, ground, gw, 1);
    c.fillStyle = 'rgba(242,238,225,0.10)';
    for (let i = 0; i < gw; i += 8) c.fillRect(gx + i, ground + 4, 4, 1);

    const drawCar = (at: number, gy: number, o: { slant?: number; keep?: (i: number) => boolean } = {}) => {
      const slant = o.slant ?? 0;
      // the demo car wears the car on the turntable's own paint
      const body = ['#f1e4bc', '#e8b02c', '#ead5a6'][ci] ?? '#f1e4bc';
      const stripe = ci === 0 ? accent : '#f2eee1';
      const put = (rx: number, ry: number, rw: number, rh: number, col: string) => {
        c.fillStyle = col;
        if (!o.keep) { c.fillRect(rx, ry, rw, rh); return; }
        for (let i = 0; i < rw; i++) if (o.keep(rx + i)) c.fillRect(rx + i, ry, 1, rh);
      };
      // wheels first, so the body covers the top of them: rounded, so they read
      // as wheels and not as squares at this size
      const wheel = (wx: number) => {
        put(wx + 1, gy - 13, 9, 13, '#0e1013');
        put(wx, gy - 12, 11, 11, '#0e1013');
        put(wx + 3, gy - 9, 5, 5, '#c49a2c');
      };
      wheel(at + 5);
      wheel(at + 41);
      put(at, gy - 18, 58, 10, body);
      put(at + 2, gy - 20, 54, 2, body);
      put(at + 14 + slant, gy - 26, 24, 8, '#12141a');
      put(at + 15 + slant, gy - 26, 22, 1, body);
      put(at + 1, gy - 14, 56, 1, stripe);
      put(at + 54, gy - 19, 4, 4, '#f7f2d8');
      put(at, gy - 16, 2, 4, '#d02a2a');
    };

    const span = gw - 72;                      // 58px of car, plus air at the kerb
    const at = (p: number) => gx + 2 + Math.round(p * span);

    if (ci === 0) {
      /* the slide, then the pay-out: the car leans in and lays two skid marks,
         and at the exit those marks flash in the power's colour as it steps on */
      const lean = f >= 3 && f < 16;
      const p = f < 3 ? 0
        : f < 15 ? ((f - 3) / 12) * 0.42
        : f < 17 ? 0.42 + (f - 15) * 0.27
        : 0.96;
      const flash = f >= 15 && f < 21;
      for (let i = 3; i <= Math.min(f, 15); i++) {
        const q = ((i - 3) / 12) * 0.42;
        c.fillStyle = flash ? accent : 'rgba(242,238,225,0.50)';
        c.fillRect(at(q) + 10, ground + 1, 7, 2);
        c.fillRect(at(q) + 43, ground + 1, 7, 2);
      }
      // dust off the locked rear wheel while it slides
      if (lean && f % 2 === 0) {
        c.fillStyle = 'rgba(242,238,225,0.45)';
        c.fillRect(at(p) - 2, ground - 3, 2, 2);
        c.fillRect(at(p) - 5, ground - 1, 2, 2);
      }
      if (f >= 16 && f < 22) {
        c.fillStyle = accent;
        c.fillRect(at(p) - 14, ground - 22, 9, 1);
        c.fillRect(at(p) - 11, ground - 17, 6, 1);
      }
      drawCar(at(p), ground - (f >= 15 && f < 21 ? 1 : 0), { slant: lean ? 4 : 0 });
    } else if (ci === 1) {
      /* the shove: it sits and spits, then it is gone — three speed lines and a
         bolt over the roof while the launch lasts */
      const p = f < 6 ? 0 : Math.min(1, (f - 6) / 14);
      const firing = f >= 6 && f < 21;
      if (f < 6 && f % 2 === 0) {
        c.fillStyle = accent;
        c.fillRect(at(0) - 5, ground - 13, 3, 3);
        c.fillRect(at(0) - 10, ground - 9, 3, 2);
      }
      if (firing) {
        const len = Math.max(3, 20 - (f - 6));
        for (let k = 0; k < 3; k++) {
          c.fillStyle = k === 0 ? accent : 'rgba(242,238,225,0.55)';
          c.fillRect(at(p) - 10 - k * 6 - len, ground - 9 - k * 5, len, 1);
        }
      }
      drawCar(at(p), ground - (firing ? 1 : 0));
      if (firing && f % 2 === 0) {
        c.fillStyle = accent;
        const bx = at(p) + 6, bt = ground - 34;
        for (let i = 0; i < 6; i++) c.fillRect(bx + i * 3, bt + (i % 2 === 0 ? 0 : 3), 3, 2);
      }
    } else {
      /* the blink: a post opens where the car will land, the car comes apart
         into pixels, and the arrival ring flares — two hard radii, no fade */
      const mx = at(1);
      const armed = f >= 3 && f < 11;
      c.fillStyle = armed ? accent : accent + '77';
      for (let i = 0; i < 4; i++) c.fillRect(mx + 24, ground - 2 - i * 4, 2, 2);
      this.text('22 M', mx + 56, ground - 32, { size: 8, color: accent, align: 'right' });
      if (f < 5 || f >= 11) {
        drawCar(f < 5 ? at(0) : mx, ground);
      } else if (f < 9) {
        const keep = f < 7
          ? (i: number) => (i + f * 3) % 3 !== 0
          : (i: number) => i % 3 !== 1;
        drawCar(at(0), ground, { keep });
        for (let i = 0; i < 6; i++) {
          c.fillStyle = accent;
          c.fillRect(at(0) + 2 + ((i * 9 + f * 5) % 50), ground - 8 - ((i * 5 + f * 3) % 20), 2, 1);
        }
      }
      if (f >= 11 && f < 18) {
        /* the arrival lands on the road, not around the roof: two sparks walk
           out from under the wheels, and the dust it kicked up rises */
        const r = f < 13 ? 12 : f < 15 ? 20 : 28;
        c.fillStyle = f < 13 ? CREAM : accent;
        c.fillRect(mx + 29 - r, ground, 4, 2);
        c.fillRect(mx + 29 + r, ground, 4, 2);
        for (let i = 0; i < 3; i++) {
          c.fillRect(mx + 10 + i * 18, ground - 4 - (f - 11) * 2, 2, 2);
        }
      }
    }

    // a blinking cell so the window reads as running, not as a picture
    if (f % 5 < 3) {
      c.fillStyle = accent;
      c.fillRect(x + w - 9, y + 5, 3, 3);
    }
    c.restore();
  }

  private drawNotice(text: string, y: number) {
    const c = this.ctx;
    this.font(8, 700);
    const w = Math.ceil(c.measureText(text).width) + 22;
    const x = Math.round(this.w / 2 - w / 2);
    pxRect(c, x, y, w, 16, CREAM);
    pxBorder(c, x, y, w, 16, INK);
    this.text(text, this.w / 2, y + 4, { size: 8, weight: 700, color: INK, align: 'center' });
  }

  private drawToast(text: string, y: number) {
    const c = this.ctx;
    this.font(8, 700);
    const w = Math.ceil(c.measureText(text).width) + 18;
    const x = Math.round((this.w - w) / 2);
    pxRect(c, x, y, w, 15, ACCENT);
    pxBorder(c, x, y, w, 15, 'rgba(242,238,225,0.85)');
    this.text(text, this.w / 2, y + 4, { size: 8, weight: 700, color: CREAM, align: 'center' });
  }

  /* OFF TRACK: a chip docked in the left HUD column under the mute chip — the
     old centred toast read as a red banner floating over the world. The base
     chip holds still so the warning never vanishes while the car is off the
     road; only the border and lettering pulse, on the beat the toast blinked */
  private drawOffChip(time: number) {
    const c = this.ctx;
    const label = 'OFF TRACK';
    const w = this.measure(label, 8, 700) + 22;
    const x = 8, y = 84, h = 15;
    const on = (time * 2) % 1 < 0.7;
    pxRect(c, x, y, w, h, SLAB);
    pxBorder(c, x, y, w, h, on ? ACCENT : SEG_RED_OFF);
    c.fillStyle = ACCENT;
    c.fillRect(x + 1, y + 3, 3, h - 6);
    this.text(label, x + 10, y + 4, { size: 8, weight: 700, color: on ? ACCENT : DIM });
  }

  /* GHOST POWER: the record fired its power, and the ghost rig is lit. The
     burst on the body can be missed mid-corner, so the left column carries a
     filled chip naming the power — red fill, pulsing cream border, same
     station as OFF TRACK so the eye knows where to look */
  private drawGhostChip(time: number, power: string) {
    const c = this.ctx;
    const label = 'GHOST · ' + power.toUpperCase();
    const w = this.measure(label, 8, 700) + 22;
    const x = 8, y = 104, h = 15;
    const on = (time * 2) % 1 < 0.7;
    pxRect(c, x, y, w, h, ACCENT);
    pxBorder(c, x, y, w, h, on ? CREAM : 'rgba(242,238,225,0.45)');
    c.fillStyle = CREAM;
    c.fillRect(x + 1, y + 3, 3, h - 6);
    this.text(label, x + 10, y + 4, { size: 8, weight: 700, color: CREAM });
  }

  /* LIVE PB: the lap clock against the stored best's pace, one chip in the left
     column under the lap block. Sampled once per tenth of the circuit rather
     than every frame — per frame the number jitters by whatever the frame did —
     and it settles to the lap's own final gap when the line is crossed. The
     teal/red pair is the game's existing ahead/behind language. */
  private drawPaceChip(state: UiState) {
    const c = this.ctx;
    const best = state.bestTime;
    const p = Math.max(0, Math.min(1, state.lapProgress ?? 0));
    /* the tenth we are in: the sample is taken as each milestone is passed, so
       the reading is this lap's clock there against the best's own time there */
    const mark = Math.floor(p * 10 + 1e-6);
    if (mark !== this.paceMark) {
      this.paceMark = mark;
      this.paceDelta = best > 0 && mark > 0 ? state.lapTime - (best * mark) / 10 : null;
    }

    const settled = state.lapDelta != null && !state.lapBar;
    const label = settled ? 'FINAL' : 'PB';
    const value = best <= 0 && !settled
      ? 'NEW'
      : settled
        ? signed(state.lapDelta! / 1000)
        : this.paceDelta == null ? '–' : signed(this.paceDelta);
    const ahead = settled ? state.lapDelta! <= 0 : (this.paceDelta ?? 1) <= 0;
    const ink = best <= 0 && !settled ? CREAM
      : settled || this.paceDelta != null ? (ahead ? AHEAD : ACCENT) : DIM;

    const lw = this.measure(label, 8, 700);
    const vw = this.measure(value, 8, 700);
    const x = 8, y = 66, h = 15;
    const w = 22 + lw + 8 + vw;
    pxRect(c, x, y, w, h, SLAB);
    pxBorder(c, x, y, w, h, LINE);
    c.fillStyle = ink;
    c.fillRect(x + 1, y + 3, 3, h - 6);
    this.text(label, x + 10, y + 4, { size: 8, weight: 700, color: DIM });
    this.text(value, x + 10 + lw + 8, y + 4, { size: 8, weight: 700, color: ink });
  }

  /* a fresh medal, in the game's toast shape with the metal in the border and
     the lettering: the lap bar owns the bottom, NEW BEST the top centre, so the
     medal takes the row under the notice — and steps below the GHOST chip when
     the record is mid-power. Purely visual, like every other cue here. */
  private drawMedalToast(state: UiState) {
    const t = liveMedalToast();
    if (!t) return;
    const c = this.ctx;
    const col = MEDAL_COLOUR[t.medal];
    const w = this.measure(t.text, 8, 700) + 22;
    const x = Math.round((this.w - w) / 2);
    const y = state.ghostPower ? 124 : 96;
    pxRect(c, x, y, w, 15, INK);
    pxBorder(c, x, y, w, 15, col);
    c.fillStyle = col;
    c.fillRect(x + 1, y + 3, 3, 9);
    this.text(t.text, this.w / 2, y + 4, { size: 8, weight: 700, color: col, align: 'center' });
  }

  /* a circuit's earned medal as one to three pips in the metal: the count says
     which one, so the grade survives a player who cannot separate the colours */
  private medalPips(x: number, y: number, medal: Medal) {
    const c = this.ctx;
    const n = MEDALS.indexOf(medal) + 1;
    c.fillStyle = MEDAL_COLOUR[medal];
    for (let i = 0; i < n; i++) c.fillRect(x + i * 3, y, 2, 4);
  }

  /* the rank-1 row's crown, struck at 8x5: three fat points on a band, because
     the font's own glyphs go soft at this size and a crown drawn out of thin
     strokes reads as a squiggle */
  private crown(x: number, y: number, col: string) {
    const c = this.ctx;
    c.fillStyle = col;
    c.fillRect(x, y, 2, 2);          // the three points
    c.fillRect(x + 3, y, 2, 2);
    c.fillRect(x + 6, y, 2, 2);
    c.fillRect(x, y + 2, 8, 2);      // the band under them
    c.fillRect(x + 1, y + 4, 6, 1);  // and its base
  }

  /* the marker the signed-in player's own row wears: a small solid arrow in the
     left gutter, legible on the leader's accent fill and on the slab alike */
  private selfMark(x: number, y: number, col: string) {
    const c = this.ctx;
    c.fillStyle = col;
    for (let i = 0; i < 3; i++) c.fillRect(x + i, y + i, 1, 5 - i * 2);
  }

  /* PAUSED: the race stops and a real panel takes the middle — the circuit, its
     current best, and the three things you can do about it. Every row names the
     key that fires it and none of them is a chip: this is a keyboard surface, so
     it cannot draw a button that does nothing when it is clicked. */
  private drawPause(state: UiState) {
    const c = this.ctx;
    c.fillStyle = 'rgba(10,12,16,0.68)';
    c.fillRect(0, 0, this.w, this.h);

    const rows: [string, string][] = [
      ['RESUME', 'ESC / P'],
      ['RESTART', 'R'],
      ['EXIT TO TITLE', 'M'],
    ];
    const w = 180, pad = 12;
    const rowsY = 50, rowH = 15;
    const h = rowsY + rows.length * rowH + 8;
    const x = Math.round((this.w - w) / 2), y = Math.round((this.h - h) / 2);
    pxRect(c, x + 3, y + 3, w, h, SHADOW);
    pxRect(c, x, y, w, h, SLAB);
    pxBorder(c, x, y, w, h, 'rgba(242,238,225,0.78)');
    c.fillStyle = INK;
    c.fillRect(x + 1, y + 1, w - 2, 14);
    c.fillStyle = ACCENT;
    c.fillRect(x + 5, y + 4, 2, 8);
    this.text('PAUSED', x + 12, y + 3, { size: 8, weight: 700, color: CREAM, spacing: 2 });

    /* the circuit you are about to resume, and what it owes you: the same best
       the settings modal's YOUR BESTS block reads (the server's when signed in,
       the local record otherwise) */
    const mid = state.maps?.[state.mapIndex ?? 0]?.id ?? '';
    let track = (state.mapName ?? 'THIS CIRCUIT').toUpperCase();
    this.font(8, 700);
    while (track.length > 1 && c.measureText(track).width > w - pad * 2) track = track.slice(0, -1);
    this.text(track, x + pad, y + 19, { size: 8, weight: 700, color: mapAccent(mid), spacing: 1 });
    const best = state.stats?.maps.find((m) => m.map === mid.toUpperCase())?.best ?? state.bestTime;
    const has = best > 0;
    this.text('CURRENT BEST', x + pad, y + 31, { size: 8, color: DIM });
    this.text(has ? fmtMs(best * 1000) : '—', x + w - pad, y + 31, {
      size: 8, weight: has ? 700 : 400, color: has ? CREAM : DIM, align: 'right',
    });
    c.fillStyle = LINE;
    c.fillRect(x + pad, y + 43, w - pad * 2, 1);

    for (let i = 0; i < rows.length; i++) {
      const ry = y + rowsY + i * rowH;
      this.text(rows[i][0], x + pad, ry, { size: 8, weight: 700, color: CREAM });
      this.text(rows[i][1], x + w - pad, ry, { size: 8, weight: 700, color: ACCENT, align: 'right' });
    }
  }

  /** the route stroked in the map's own accent, so the panel belongs to the
      circuit it names; the player's wedge stays the game's red on top of it */
  private drawMap(car: Car, x: number, y: number, size: number, accent: string) {
    const c = this.ctx;

    let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
    for (let i = 0; i < this.mapPts.length; i += 2) {
      minX = Math.min(minX, this.mapPts[i]); maxX = Math.max(maxX, this.mapPts[i]);
      minZ = Math.min(minZ, this.mapPts[i + 1]); maxZ = Math.max(maxZ, this.mapPts[i + 1]);
    }
    const span = Math.max(maxX - minX, maxZ - minZ, 0.001);
    const inner = size - 6;
    const sc = inner / span;
    const ox = x + size / 2 - ((minX + maxX) / 2) * sc;
    const oz = y + size / 2 - ((minZ + maxZ) / 2) * sc;
    const px = (v: number) => ox + v * sc;
    const pz = (v: number) => oz + v * sc;

    const path = () => {
      c.beginPath();
      for (let i = 0; i < this.mapPts.length; i += 2) {
        if (i === 0) c.moveTo(px(this.mapPts[0]), pz(this.mapPts[1]));
        else c.lineTo(px(this.mapPts[i]), pz(this.mapPts[i + 1]));
      }
      c.closePath();
    };
    c.lineJoin = 'round';
    c.lineCap = 'round';
    path();
    c.strokeStyle = 'rgba(10,12,16,0.85)';
    c.lineWidth = 4;
    c.stroke();
    path();
    c.strokeStyle = accent;
    c.lineWidth = 2;
    c.stroke();

    if (this.tickX || this.tickZ) {
      c.strokeStyle = 'rgba(242,238,225,0.55)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(px(this.tickX - this.tickNX * 0.05), pz(this.tickZ - this.tickNZ * 0.05));
      c.lineTo(px(this.tickX + this.tickNX * 0.05), pz(this.tickZ + this.tickNZ * 0.05));
      c.stroke();
    }

    // A filled wedge pointing where the car faces.
    const cx = px((car.x - this.mapCX) / this.mapExt);
    const cz = pz((car.z - this.mapCZ) / this.mapExt);
    const fx = -Math.sin(car.heading), fz = -Math.cos(car.heading);
    const rx = Math.cos(car.heading), rz = -Math.sin(car.heading);
    c.beginPath();
    c.moveTo(cx + fx * 4.2, cz + fz * 4.2);
    c.lineTo(cx - fx * 2.4 + rx * 2.6, cz - fz * 2.4 + rz * 2.6);
    c.lineTo(cx - fx * 1.0, cz - fz * 1.0);
    c.lineTo(cx - fx * 2.4 - rx * 2.6, cz - fz * 2.4 - rz * 2.6);
    c.closePath();
    c.fillStyle = ACCENT;
    c.fill();
    c.strokeStyle = '#f2eee1';
    c.lineWidth = 1;
    c.stroke();
  }

  /* ======================================================================
     TITLE
     ----------------------------------------------------------------------
     LOGO → TRACK → CAR → PLAY in one centre column, nothing else in it:

       ┌ MENU ┐                              ┌ LEADERBOARD ┐
       │           P I X E L   D R I F T     │  rows       │
       │  TRACK          SALTMARSH COAST     │             │
       │  [▣][▣][▣]    one card per map,     └─────────────┘
       │  [▣][▣]       its own outline       [ ALL MAPS · L ]
       │  CAR            02/05
       │  < DUNE RUNNER >
       │      view car
       │    [  P L A Y  ]
       │      or press space
       └ WASD DRIVE  SPACE DRIFT  SHIFT/F POWER  Q E LOOK  R RESET  N MUTE ┘

     The old title stacked nine things in that column and ran out of width at
     five maps: the tab row measured ~430px and broke at eight. The grid is
     the only element that grows with the map list, the account/admin/settings
     cluster lives behind one corner button, and the column itself is laid out
     from block heights so extra rows push the gaps down, not the design off
     the canvas.
     ====================================================================== */

  /** stepped progress: 0 before `at`, 1 after at+dur, quantised so motion lands
      on whole pixels instead of sliding there (the BTD6 snap, no fades) */
  private stage(t: number, at: number, dur = 0.12, steps = 4) {
    const p = (t - at) / dur;
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    return Math.round(p * steps) / steps;
  }

  /** the squash and spring of a pressed chip: three frames down, then one past */
  private press(id: string): { dy: number; dh: number } {
    if (this.pressId !== id || this.pressAt < 0) return { dy: 0, dh: 0 };
    const p = this.now - this.pressAt;
    if (p < 0.07) return { dy: 2, dh: -3 };
    if (p < 0.16) return { dy: 0, dh: 2 };
    this.pressId = null;
    this.pressAt = -1;
    return { dy: 0, dh: 0 };
  }

  /** the map cards' outlines: the shape at 20px, from each circuit's own
      control polygon. Built once per map, so a new circuit is a new tile. */
  private outline(id: string) {
    const had = this.outlines.get(id);
    if (had) return had;
    const def = MAPS.find((m) => m.id === id);
    if (!def) return null;
    const ctrl = def.ctrl;
    const raw: [number, number][] = [];
    if (def.smooth === false) {
      for (const [x, z] of ctrl) raw.push([x, z]);
    } else {
      const n = ctrl.length;
      for (let i = 0; i < n; i++) {
        const a = ctrl[(i - 1 + n) % n], b = ctrl[i];
        const d = ctrl[(i + 1) % n], e = ctrl[(i + 2) % n];
        for (let k = 0; k < 5; k++) {
          const s = k / 5, s2 = s * s, s3 = s2 * s;
          const f = (p0: number, p1: number, p2: number, p3: number) => 0.5 * (
            2 * p1 + (-p0 + p2) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s2
            + (-p0 + 3 * p1 - 3 * p2 + p3) * s3);
          raw.push([f(a[0], b[0], d[0], e[0]), f(a[1], b[1], d[1], e[1])]);
        }
      }
    }
    /* card icons are small: a survey-grade centreline (interlagos carries 160
       control points) overdraws into a noisy blob at tile size, so the shape
       is resampled by arc length to one fixed budget — every circuit strokes
       at the same fidelity, and the silhouette reads instead of the density */
    const BUDGET = 128;
    if (raw.length > BUDGET) {
      let total = 0;
      for (let i = 1; i < raw.length; i++) total += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
      const step = total / (BUDGET - 1);
      const even: [number, number][] = [raw[0]];
      let carry = 0;
      for (let i = 1; i < raw.length && even.length < BUDGET - 1; i++) {
        const ax = raw[i - 1][0], az = raw[i - 1][1];
        const dx = raw[i][0] - ax, dz = raw[i][1] - az;
        const d = Math.hypot(dx, dz);
        while (carry + d >= step && even.length < BUDGET - 1) {
          const t = (step - carry) / d;
          even.push([ax + dx * t, az + dz * t]);
          carry -= step;
        }
        carry += d;
      }
      even.push(raw[raw.length - 1]);
      raw.length = 0;
      raw.push(...even);
    }
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const [x, z] of raw) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
    const mx = (minX + maxX) / 2, mz = (minZ + maxZ) / 2;
    const ext = Math.max(maxX - minX, maxZ - minZ, 1);
    const pts = new Float32Array(raw.length * 2);
    for (let i = 0; i < raw.length; i++) {
      pts[i * 2] = raw[i][0] - mx;
      pts[i * 2 + 1] = raw[i][1] - mz;
    }
    const art = { pts, ext, dot: raw.length < 3 };
    this.outlines.set(id, art);
    return art;
  }

  /** one circuit, stroked inside a box: the minimap's own outline, at tile size */
  private miniOutline(id: string, x: number, y: number, w: number, h: number,
    color: string, lw: number) {
    const o = this.outline(id);
    if (!o || o.dot) return false;
    const c = this.ctx;
    const sc = (Math.min(w, h) * 0.94) / o.ext;
    const mx = x + w / 2, my = y + h / 2;
    c.beginPath();
    for (let i = 0; i < o.pts.length; i += 2) {
      if (i === 0) c.moveTo(mx + o.pts[i] * sc, my + o.pts[i + 1] * sc);
      else c.lineTo(mx + o.pts[i] * sc, my + o.pts[i + 1] * sc);
    }
    c.closePath();
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.strokeStyle = color;
    c.lineWidth = lw;
    c.stroke();
    return true;
  }

  /**
   * A map tile: the circuit's outline over its short name, painted in the
   * map's own accent when it is the map you are on. `hot` is the hover state
   * (lifted one pixel and a brighter border), `inset` is the entrance/press
   * squash. `best` is the player's best on the circuit in seconds — 0 means
   * none yet, undefined means nobody counted (no account state at all).
   */
  private drawMapCard(x: number, y: number, cw: number, ch: number, o: {
    id: string; label: string; digit: string; on: boolean; hot: boolean;
    accent: string; best?: number;
  }) {
    const c = this.ctx;
    pxRect(c, x, y, cw, ch, o.on ? o.accent : SLAB);
    pxBorder(c, x, y, cw, ch, o.on ? CREAM : o.hot ? 'rgba(242,238,225,0.85)' : LINE);
    const boxY = y + 3;
    const boxH = ch - 14;
    /* the track itself carries the accent on every tile, so the five read as
       five places before any of them is picked; on the selected tile the fill
       already says it, so the outline goes back to ink to keep its shape */
    const ink = o.on ? INK : o.hot ? o.accent : o.accent + 'cc';
    if (!this.miniOutline(o.id, x + 3, boxY, cw - 6, boxH, ink, o.on ? 2 : 1)) {
      // a map with no polygon yet: a centred dot, so the tile still reads
      c.fillStyle = ink;
      c.fillRect(x + cw / 2 - 1, boxY + boxH / 2 - 1, 2, 2);
    }
    this.text(o.digit, x + 4, y + 2, {
      size: 8, color: o.on ? 'rgba(20,22,26,0.55)' : 'rgba(242,238,225,0.35)',
    });
    /* the medal this circuit has already paid out, opposite the index: one to
       three pips in the metal, so the grid reads as a ladder of targets and the
       grade survives a player who cannot tell the three colours apart */
    const medal = o.id ? earnedMedal(o.id) : null;
    if (medal) this.medalPips(x + cw - 4 - (MEDALS.indexOf(medal) * 3 + 2), y + 4, medal);
    /* the name and the player's best share the foot row, the best right-aligned
       like a table's number: a time there is a call to play, and the dash when
       there is none is the same dim "not yet" the settings modal prints. The
       name gives way to it, and if the tile gets too narrow the whole best
       drops out before the row ever crowds */
    const has = (o.best ?? 0) > 0;
    const bestTxt = o.best === undefined ? null : has ? fmtMs(o.best * 1000) : '–';
    if (bestTxt && cw >= 64) {
      const bestW = this.measure(bestTxt, 8, has ? 700 : 400);
      // INTERLAGOS is four pixels too long for the fifth card: it loses its
      // tail to an ellipsis rather than reading as a typo
      const label = this.fit(o.label, cw - bestW - 12, 8, 700);
      this.text(label, x + 4, y + ch - 11, {
        size: 8, weight: 700, color: o.on ? CREAM : o.hot ? CREAM : DIM,
      });
      this.text(bestTxt, x + cw - 4, y + ch - 11, {
        size: 8, weight: has ? 700 : 400, align: 'right',
        color: o.on
          ? (has ? CREAM : 'rgba(20,22,26,0.55)')
          : has ? CREAM : DIM,
      });
    } else {
      const label = this.fit(o.label, cw - 8, 8, 700);
      this.text(label, x + cw / 2, y + ch - 11, {
        size: 8, weight: 700, color: o.on ? CREAM : o.hot ? CREAM : DIM, align: 'center',
      });
    }
  }

  private drawTitle(time: number, state: UiState) {
    const c = this.ctx;
    const { w, h } = this;
    this.buttons.length = 0;
    if (this.titleAt < 0) this.titleAt = time;
    const t = time - this.titleAt;
    if (this.pressId && this.pressAt < 0) this.pressAt = time;
    const hot = this.hoverId;
    if (state.garage || state.powerInfo || state.settings || state.fullBoard) this.menuOpen = false;

    c.fillStyle = 'rgba(12,14,18,0.74)';
    c.fillRect(0, 0, w, h);
    this.checkerEdge(0, time, -1);
    this.checkerEdge(h - 16, time, 1);

    const maps = state.maps && state.maps.length
      ? state.maps
      : [{ id: '', name: state.mapName ?? 'Pixel Drift' }];
    const mi = Math.max(0, Math.min(maps.length - 1, state.mapIndex ?? 0));
    const names = state.carNames ?? ['CAR'];
    const ci = ((state.car.variant % names.length) + names.length) % names.length;
    const carName = (names[ci] ?? 'CAR').toUpperCase();

    /* ---- geometry -------------------------------------------------------
       One grid, wrapping: 3 - 6 maps sit 3 across, 7+ go 4 across, and every
       extra four is a new row. The column is laid out from the block heights
       and the slack is shared between the four groups, so the breathing room
       is a consequence of the layout, not a hand-tuned y. */
    const cols = maps.length <= 3 ? Math.max(1, maps.length) : maps.length <= 6 ? 3 : 4;
    const rows = Math.ceil(maps.length / cols);
    const colW = Math.min(248, w - 56);
    const ggap = 8;
    const cardW = Math.floor((colW - ggap * (cols - 1)) / cols);
    // a fourth row of tiles costs its height, so the tile shrinks with the list
    // a 300-line board (800x600 at 2x) is the tightest the letterbox can ask
    // for, and there the logo and the tiles give up the room instead of the
    // column running off the bottom
    const short = h < 340;
    const cardH = rows >= 4 ? 26 : short ? 28 : rows === 3 ? 30 : 36;
    const gridH = rows * cardH + (rows - 1) * ggap;
    const compact = rows > 2;
    const logoSize = rows >= 4 ? 30 : short ? 28 : compact ? 36 : 48;
    const logoH = logoSize * 2 + 2;
    const carRowH = 24;
    const linkH = 11;
    const playH = 28;
    const hintH = 9;

    /* the slack is not shared evenly: a group is a caption and its content, so
       the gaps inside a group stay tight and the gaps between groups take the
       space — that is what makes it read as four things instead of eight */
    const blocks = [logoH, 10, gridH, 10, carRowH, linkH, playH, hintH];
    const weights = [2.2, 0.4, 1.8, 0.35, 0.6, 1.9, 0.7];
    const top = 22, bottom = h - 34;
    const sum = blocks.reduce((a, b) => a + b, 0);
    const slack = Math.max(0, (bottom - top) - sum);
    const unit = slack / weights.reduce((a, b) => a + b, 0);
    const gaps = weights.map((g) => Math.max(2, Math.min(18, Math.round(unit * g))));
    const lead = Math.max(0, Math.floor((slack - gaps.reduce((a, b) => a + b, 0)) / 2));
    const y: number[] = [];
    for (let i = 0, cy = top + lead; i < blocks.length; i++) {
      y.push(cy);
      cy += blocks[i] + (gaps[i] ?? 2);
    }
    const cx = Math.round(w / 2);
    const gx = Math.round((w - colW) / 2);
    const gridRight = gx + colW;

    /* ---- LOGO: two lines drop in, one after the other -------------------- */
    const l1 = this.stage(t, 0.02, 0.10, 3);
    const l2 = this.stage(t, 0.10, 0.10, 3);
    if (l1 > 0) {
      const dy = Math.round((1 - l1) * 12);
      this.text('PIXEL', cx + 3, y[0] + 3 + dy, { size: logoSize, weight: 700, color: SHADOW, align: 'center' });
      this.text('PIXEL', cx, y[0] + dy, { size: logoSize, weight: 700, color: CREAM, align: 'center' });
    }
    if (l2 > 0) {
      const dy = Math.round((1 - l2) * 12);
      this.text('DRIFT', cx + 3, y[0] + logoSize + 5 + dy, { size: logoSize, weight: 700, color: SHADOW, align: 'center' });
      this.text('DRIFT', cx, y[0] + logoSize + 2 + dy, { size: logoSize, weight: 700, color: ACCENT, align: 'center' });
    }
    /* the theme line: one wink under the wordmark, only where the layout has
       the air for it — a tight title is not made tighter for a tagline */
    if (l2 >= 1) {
      const tagY = y[0] + logoSize * 2 + 13;
      if (this.h >= 340 && tagY + 8 < y[1] - 1) {
        this.text('PRESS SHIFT TO SHIFT', cx, tagY, { size: 8, color: DIM, align: 'center', spacing: 1 });
      }
    }

    /* ---- TRACK: caption row + the tile grid ------------------------------ */
    const capA = this.stage(t, 0.20, 0.12, 5);
    if (capA > 0) {
      c.save();
      c.beginPath();
      c.rect(gx - 2, y[1] - 1, Math.round((colW + 4) * capA), 13);
      c.clip();
      this.text('TRACK', gx, y[1] + 1, { size: 8, color: HINT, spacing: 2 });
      const full = (maps[mi]?.name ?? 'Pixel Drift').toUpperCase();
      const label = this.fit(full, colW * 0.62, 8, 700);
      /* the caption name wears the same accent as the selected tile below it,
         so the caption and the grid read as one TRACK block in the map's colours */
      this.text(label, gridRight, y[1] + 1, {
        size: 8, weight: 700, color: mapAccent(maps[mi]?.id), align: 'right', spacing: 1,
      });
      c.restore();
    }

    /* the player's own bests, the same source the settings modal's YOUR BESTS
       rows read: the account's validated times when signed in, the local lap
       records otherwise, keyed by the map's uppercased id */
    const bests = new Map((state.stats?.maps ?? []).map((m) => [m.map, m.best]));
    for (let i = 0; i < maps.length; i++) {
      const a = this.stage(t, 0.24 + i * 0.045, 0.09, 3);
      if (a <= 0) continue;
      const r = Math.floor(i / cols), col = i % cols;
      // a short last row sits centred under the full rows above it
      const inRow = Math.min(cols, maps.length - r * cols);
      const rowShift = Math.round(((cols - inRow) * (cardW + ggap)) / 2);
      const inset = Math.round((1 - a) * 2);
      const on = i === mi;
      // the selected tile settles one pixel low, then snaps level: two steps
      const settle = on ? Math.round((1 - a) * 1) : 0;
      const lift = hot === `pick-map-${i}` && !on ? -1 : 0;
      const press = on ? { dy: 0, dh: 0 } : this.press(`pick-map-${i}`);
      const bx = gx + rowShift + col * (cardW + ggap) + inset;
      const by = y[2] + r * (cardH + ggap) + inset + settle + lift + press.dy;
      const bw = cardW - inset * 2;
      const bh = cardH - inset * 2 + press.dh;
      this.drawMapCard(bx, by, bw, bh, {
        id: maps[i].id,
        label: (maps[i].id || maps[i].name).toUpperCase(),
        digit: i < 9 ? String(i + 1) : '',
        on,
        hot: hot === `pick-map-${i}`,
        accent: mapAccent(maps[i].id),
        best: bests.get(maps[i].id.toUpperCase()),
      });
      this.buttons.push({
        id: `pick-map-${i}` as HitId, x: Math.round(bx), y: Math.round(by),
        w: bw, h: bh, label: maps[i].id,
      });
    }

    /* ---- CAR: caption row, arrows, big name, the garage link ------------- */
    const carCapA = this.stage(t, 0.34, 0.10, 4);
    if (carCapA > 0) {
      this.text('CAR', gx, y[3] + 1, { size: 8, color: HINT, spacing: 2 });
      const idx = `${String(ci + 1).padStart(2, '0')}/${String(names.length).padStart(2, '0')}`;
      this.text(idx, gridRight, y[3] + 1, {
        size: 8, weight: 700, color: names.length > 1 ? CREAM : DIM, align: 'right', spacing: 1,
      });
    }

    const carA = this.stage(t, 0.40, 0.10, 4);
    if (carA > 0) {
      const slide = Math.round((1 - carA) * -6);
      /* the name has to hold up as cars arrive: 16px while it fits the band
         between the arrows, then 12, then 8, then it clips — the arrows never
         move past the column edge, so a fifth long name cannot push them out */
      const band = colW - 64;
      let size = compact ? 12 : 16;
      let nmW = this.measure(carName, size, 700);
      while (size > 8 && nmW > band) {
        size -= 4;
        nmW = this.measure(carName, size, 700);
      }
      let shown = carName;
      this.font(size, 700);
      while (shown.length > 1 && c.measureText(shown).width > band) shown = shown.slice(0, -1);
      this.font(size, 700);
      nmW = Math.ceil(c.measureText(shown).width);
      const ny = y[4] + 1;
      this.text(shown, cx + 2 + slide, ny + 3, { size, weight: 700, color: SHADOW, align: 'center' });
      this.text(shown, cx + slide, ny, { size, weight: 700, color: CREAM, align: 'center' });
      for (const [b, dir] of [[this.bCarPrev, -1], [this.bCarNext, 1]] as [Button, number][]) {
        const press = this.press(b.id);
        b.x = dir < 0
          ? Math.max(gx, Math.round(cx + slide - nmW / 2 - 30))
          : Math.min(gridRight - 24, Math.round(cx + slide + nmW / 2 + 6));
        b.y = ny + press.dy;
        b.w = 24;
        b.h = 22 + press.dh;
        const hovered = hot === b.id;
        pxRect(c, b.x, b.y, b.w, b.h, hovered ? 'rgba(242,238,225,0.18)' : SLAB);
        pxBorder(c, b.x, b.y, b.w, b.h, hovered ? CREAM : 'rgba(242,238,225,0.55)');
        this.pixelArrow(b.x + 6, b.y + 7, dir);
        this.buttons.push({ ...b });
      }
    }

    const linkA = this.stage(t, 0.50, 0.10, 3);
    if (linkA > 0) {
      const press = this.press(this.bGarage.id);
      const label = 'VIEW CAR';
      const lw = this.measure(label, 8, 700) + 12;
      this.bGarage.x = Math.round(cx - lw / 2);
      this.bGarage.y = y[5] + press.dy;
      this.bGarage.w = lw;
      this.bGarage.h = linkH + press.dh;
      const hovered = hot === this.bGarage.id;
      this.text(label, cx, this.bGarage.y + 1, {
        size: 8, weight: hovered ? 700 : 400, color: hovered ? CREAM : HINT, align: 'center',
      });
      c.fillStyle = hovered ? CREAM : 'rgba(242,238,225,0.32)';
      c.fillRect(this.bGarage.x + 3, this.bGarage.y + 9, lw - 6, 1);
      this.buttons.push({ ...this.bGarage });
    }

    /* ---- PLAY: a key, not a chip. It idles with a one-pixel breath ------ */
    const playA = this.stage(t, 0.56, 0.12, 3);
    if (playA > 0) {
      const press = this.press(this.bSolo.id);
      const settle = Math.round((1 - playA) * 8);
      const breath = (time * 1.8) % 2 < 1 ? 0 : 1;
      const hovered = hot === this.bSolo.id;
      this.bSolo.label = 'PLAY';
      this.bSolo.w = 128;
      this.bSolo.h = playH + press.dh;
      this.bSolo.x = Math.round(cx - this.bSolo.w / 2);
      this.bSolo.y = y[6] + settle + press.dy - breath;
      const b = this.bSolo;
      const shadow = hovered ? 4 : 2 + breath;
      pxRect(c, b.x + shadow, b.y + shadow, b.w, b.h, SHADOW);
      pxRect(c, b.x, b.y, b.w, b.h, hovered ? '#e6604e' : ACCENT);
      c.fillStyle = CREAM;
      c.fillRect(b.x, b.y, b.w, 1);
      c.fillRect(b.x, b.y + b.h - 1, b.w, 1);
      c.fillRect(b.x, b.y + 1, 1, b.h - 2);
      c.fillRect(b.x + b.w - 1, b.y + 1, 1, b.h - 2);
      this.text(b.label, b.x + b.w / 2, b.y + 7, {
        size: 16, weight: 700, color: CREAM, align: 'center',
      });
      this.buttons.push({ ...b });
    }

    const hintA = this.stage(t, 0.70, 0.1, 2);
    if (hintA > 0) {
      const on = (time % 1.2) < 0.85;
      this.text('OR PRESS SPACE', cx, y[7], {
        size: 8, color: on ? CREAM : 'rgba(242,238,225,0.15)', align: 'center', spacing: 1,
      });
    }

    /* ---- the leaderboard keeps the top-right corner ---------------------- */
    const acct = state.account;
    const boardW = 188;
    const boardLx = Math.max(w - boardW, gridRight + 10);
    const boardGutter = w - 8 - boardLx;
    /* A 4:3 board is 512 or 400 wide and the column eats most of it, so the
       panel used to vanish and leave a monitor with no board and no hint that
       one existed. It narrows instead: the full table while it fits, then a
       three-row strip in whatever gutter is left, and the chip names the board
       out loud when even that will not fit. Silence is worse than a smaller
       board. */
    const boardOn = !!acct && state.board !== false;
    const boardFull = boardOn && w >= 560 && boardGutter >= 116;
    const boardMini = boardOn && !boardFull && boardGutter >= 96;
    let chipY = 20;
    if (boardFull) chipY = 20 + this.drawBoardPanel(state, boardLx, 20, boardGutter) + 6;
    else if (boardMini) chipY = 20 + this.drawBoardMini(state, boardLx, 20, boardGutter) + 6;
    {
      const label = boardFull || boardMini ? 'ALL MAPS · L' : 'BOARDS · L';
      const aw = this.measure(label, 8, 700) + 18;
      const ax = w - aw - 8;
      pxRect(c, ax, chipY, aw, 13, hot === 'board-all' ? 'rgba(242,238,225,0.18)' : SLAB);
      pxBorder(c, ax, chipY, aw, 13, hot === 'board-all' ? CREAM : 'rgba(242,238,225,0.55)');
      this.text(label, ax + aw / 2, chipY + 2.5, { size: 8, weight: 700, color: CREAM, align: 'center' });
      this.buttons.push({ id: 'board-all', x: ax, y: chipY, w: aw, h: 13, label: 'ALL MAPS' });

      /* the wishlist rides beside ALL MAPS on the title itself, not only in
         the corner menu: the board is how players shape the game, so it is
         first-screen furniture whenever the flag has it on */
      if (acct?.features?.requests === true) {
        const rl = 'REQUESTS';
        const rw = this.measure(rl, 8, 700) + 18;
        const rx = ax - rw - 6;
        if (rx > w * 0.5) {
          pxRect(c, rx, chipY, rw, 13, hot === 'requests' ? 'rgba(242,238,225,0.18)' : SLAB);
          pxBorder(c, rx, chipY, rw, 13, hot === 'requests' ? CREAM : 'rgba(242,238,225,0.55)');
          this.text(rl, rx + rw / 2, chipY + 2.5, { size: 8, weight: 700, color: CREAM, align: 'center' });
          this.buttons.push({ id: 'requests', x: rx, y: chipY, w: rw, h: 13, label: 'REQUESTS' });
        }
      }
    }

    /* ---- ONE corner button for account, admin, settings and the power ---- */
    this.drawMenuButton(state, time, hot);
    if (this.menuOpen) this.drawMenuPanel(state, time, hot);

    /* ---- the competition's countdown: right column, under the chips ------ */
    const boardShown = boardFull || boardMini;
    /* the pill takes the panel's width only when the panel is the full table:
       a three-row strip is too narrow to carry TIME UNTIL MONDAY, so the pill
       keeps its own width instead of running off the board */
    if (state.contest) this.drawContestPill(state.contest.endsAt, chipY, boardFull ? boardLx : -1);

    /* the title's own key map, on one line while one line fits and on two
       after that, sitting clear of the chequer band rather than crowding it:
       at 8 px of type the old line had 2 px of air over the chequers and read
       as part of them */
    {
      const parts = ['WASD DRIVE', 'SPACE DRIFT', 'SHIFT/F POWER', 'Q E LOOK', 'R RESET', 'N MUTE'];
      const rows = this.fitRows(parts, w - 16, 0);
      rows.forEach((row, i) => {
        this.text(row, cx, h - 28 - (rows.length - 1 - i) * 11, {
          size: 8, color: HINT, align: 'center',
        });
      });
    }

    if (state.powerInfo) this.drawPowerInfo(state);
    if (state.settings) this.drawSettings(state);
    if (state.fullBoard) this.drawFullBoard(state);

    /* ---- the feature-competition card, centered over the title ---------
       (temporary: delete this whole block at submission) The owner's
       announcement is the first thing on the title while the competition is
       live: rules, guidelines, one way into the board, and the red countdown
       pill over its top-right corner. A card, not a modal: the game's keys
       stay live (Space still starts), and it steps aside for the title's own
       modals and the race itself. */
    if (state.contestCard && !state.powerInfo && !state.settings && !state.fullBoard) {
      /* the board column owns the top-right corner; the card is centered in
         what remains, so the announcement never covers a single rank row */
      this.drawContestCard(time, hot, boardShown ? boardLx - 8 : w + 1);
    } else {
      this.contestAt = -1;
    }

    this.hoverId = this.hitIdAt(this.hx, this.hy);
  }

  /** the feature-competition announcement card and its countdown pill — the
   *  owner's sketch in the game's pixel language. (temporary: delete this
   *  whole method at submission) A centered ink card: title + X, the three
   *  rules, the guidelines, one affordance into the wishlist board; the red
   *  pill above its top-right corner ticks to the server's one deadline. */
  private drawContestCard(time: number, hot: string | null, clearRight: number) {
    const c = this.ctx;
    const { w, h } = this;
    if (this.contestAt < 0) this.contestAt = time;
    const a = this.stage(time - this.contestAt, 0.02, 0.22, 4);
    const dy = Math.round((1 - a) * 10);

    /* wrap to the card's inner width at draw time, so the copy survives any
       canvas width the title can take */
    const wrap = (s: string, maxW: number, indent = 12): { t: string; x: number }[] => {
      const out: { t: string; x: number }[] = [];
      let line = '';
      for (const word of s.split(' ')) {
        const next = line ? `${line} ${word}` : word;
        if (!line || this.measure(next, 8, 400) <= maxW) line = next;
        else { out.push({ t: line, x: out.length ? indent : 0 }); line = word; }
      }
      if (line) out.push({ t: line, x: out.length ? indent : 0 });
      return out;
    };

    const rules = [
      'TOP 10 ON ANY MAP UNLOCKS YOUR VOTE. IT WEIGHS YOUR RANKS — 1ST IS 4, 2ND IS 3, 3RD IS 2, ANY OTHER TOP 10 IS 1, ALL ADDED UP.',
      'SUBMIT ONE FEATURE REQUEST, AND VOTE FOR UP TO THREE FEATURES.',
      'THE COMPETITION ENDS MONDAY 2PM — THE FEATURE WITH THE MOST VOTES GETS BUILT.',
    ];
    const guides = [
      'NOT JUST MAPS AND CARS — THINK THE GHOST CAR, THE LOCK-ON CAMERA.',
      'REQUESTING A CAR? STATE THE POWER, COLOUR AND TYPE.',
      'SUGGESTING A MAP? STATE THE THEME AND THE DIFFICULTY.',
    ];

    const pad = 14;
    const cardW = Math.min(312, w - 40);
    const inner = cardW - pad * 2;
    const lh = 11;
    const ruleLines: { t: string; x: number }[] = [];
    rules.forEach((text, i) => {
      for (const [j, ln] of wrap(text, inner).entries()) {
        ruleLines.push({ t: j === 0 ? `${i + 1}. ${ln.t}` : ln.t, x: ln.x });
      }
    });
    const guideLines = guides.flatMap((text) => wrap(text, inner));

    /* the height follows the wrapped copy, so the card is exactly as tall as
       its words: header, two captioned sections, a divider, one button */
    const headH = 26;
    const cardH = headH + 13 + ruleLines.length * lh + 3 + 1 + 7
      + 13 + guideLines.length * lh + 12 + 16 + 12;
    const x0 = Math.max(10, Math.min(Math.round((w - cardW) / 2), Math.round(clearRight - cardW)));
    const y0 = Math.max(18, Math.round((h - cardH) / 2) - 6) + dy;

    /* the card itself */
    pxRect(c, x0 + 3, y0 + 3, cardW, cardH, SHADOW);
    pxRect(c, x0, y0, cardW, cardH, SLAB);
    pxBorder(c, x0, y0, cardW, cardH, 'rgba(242,238,225,0.75)');
    c.fillStyle = ACCENT;
    c.fillRect(x0 + 1, y0 + 4, 3, 16);
    this.text('FEATURE COMPETITION', x0 + 10, y0 + 5, { size: 12, weight: 700, spacing: 1 });

    /* the X */
    const xb = this.bContestClose;
    const closeHot = hot === 'contest-close';
    const pc = this.press('contest-close');
    xb.x = x0 + cardW - 8 - 16;
    xb.y = y0 + 4 + pc.dy;
    xb.w = 16;
    xb.h = 14 + pc.dh;
    pxRect(c, xb.x, xb.y, xb.w, xb.h, closeHot ? 'rgba(242,238,225,0.18)' : INK);
    pxBorder(c, xb.x, xb.y, xb.w, xb.h, closeHot ? CREAM : 'rgba(242,238,225,0.55)');
    this.text('X', xb.x + xb.w / 2, xb.y + 3, {
      size: 8, weight: 700, color: closeHot ? CREAM : DIM, align: 'center',
    });
    this.buttons.push({ ...xb });

    /* the copy, section by section */
    let ty = y0 + headH;
    this.text('RULES', x0 + pad, ty, { size: 8, color: HINT, spacing: 2 });
    ty += 13;
    for (const ln of ruleLines) {
      this.text(ln.t, x0 + pad + ln.x, ty, { size: 8, color: CREAM });
      ty += lh;
    }
    ty += 3;
    c.fillStyle = LINE;
    c.fillRect(x0 + pad, ty, cardW - pad * 2, 1);
    ty += 8;
    this.text('GUIDELINES', x0 + pad, ty, { size: 8, color: HINT, spacing: 2 });
    ty += 13;
    for (const ln of guideLines) {
      this.text(ln.t, x0 + pad + ln.x, ty, { size: 8, color: DIM });
      ty += lh;
    }

    /* the one affordance: into the wishlist board */
    const bl = 'WRITE ONE / VIEW THE FEATURES';
    const bw = this.measure(bl, 8, 700) + 20;
    const pw = this.press('contest-write');
    const writeHot = hot === 'contest-write';
    this.bContestWrite.x = Math.round(x0 + cardW / 2 - bw / 2);
    this.bContestWrite.y = y0 + cardH - 12 - 16 + pw.dy;
    this.bContestWrite.w = bw;
    this.bContestWrite.h = 16 + pw.dh;
    pxRect(c, this.bContestWrite.x + 2, this.bContestWrite.y + 2, bw, this.bContestWrite.h, SHADOW);
    pxRect(c, this.bContestWrite.x, this.bContestWrite.y, bw, this.bContestWrite.h,
      writeHot ? '#e6604e' : ACCENT);
    pxBorder(c, this.bContestWrite.x, this.bContestWrite.y, bw, this.bContestWrite.h, CREAM);
    this.text(bl, this.bContestWrite.x + bw / 2, this.bContestWrite.y + 4, {
      size: 8, weight: 700, color: CREAM, align: 'center',
    });
    this.buttons.push({ ...this.bContestWrite });
  }

  /** the competition's countdown: a red box on the title's right side, under
   *  the board chips, ticking in plain hours — up whether or not the card is
   *  on screen, for as long as the competition is live. When the leaderboard
   *  is up, the box is exactly the panel's width, so its left edge lines up
   *  with the panel's; without the board it falls back to right-aligned.
   *  (temporary: deletes with the contest card). */
  private drawContestPill(endsAt: number, chipY: number, colLeft: number) {
    const c = this.ctx;
    const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    /* hours and minutes only — the box is the board panel's width, and the
       seconds ran it off the right edge */
    const count = `${String(Math.floor(left / 3600)).padStart(2, '0')}:`
      + `${String(Math.floor(left / 60) % 60).padStart(2, '0')}`;
    const countW = this.measure(count, 8, 700);
    const pad = 8, gap = 6;
    const pw = colLeft >= 0 ? this.w - 8 - colLeft
      : this.measure('TIME UNTIL MONDAY', 8, 700, 1) + countW + pad * 2 + gap;
    const x = colLeft >= 0 ? colLeft : this.w - pw - 8;
    const ph = 13;
    const y = chipY + 19;
    pxRect(c, x + 2, y + 2, pw, ph, SHADOW);
    pxRect(c, x, y, pw, ph, ACCENT);
    pxBorder(c, x, y, pw, ph, CREAM);
    /* the count anchors to the box's right pad, so it can never touch the
       border at any width; the label earns what is left — full wording
       letter-spaced, then plain, then shortened, then it gives way entirely */
    let txt = 'TIME UNTIL MONDAY';
    let sp = 1;
    const budget = pw - pad * 2 - gap - countW;
    if (this.measure(txt, 8, 700, sp) > budget) {
      sp = 0;
      txt = '';
      for (const t of ['TIME UNTIL MONDAY', 'UNTIL MONDAY', 'TO MONDAY']) {
        if (this.measure(t, 8, 700, 0) <= budget) { txt = t; break; }
      }
    }
    if (txt) this.text(txt, x + pad, y + 2.5, { size: 8, weight: 700, color: CREAM, spacing: sp });
    this.text(count, x + pw - pad, y + 2.5, { size: 8, weight: 700, color: CREAM, align: 'right' });
  }

  /** the leaderboard panel: an ink header naming the panel over the circuit it
      belongs to, then a real little table. Returns the height it took. */
  private drawBoardPanel(state: UiState, lx: number, py: number, pw: number) {
    const c = this.ctx;
    const acct = state.account!;
    const pad = 9;
    const right = lx + pw - pad;
    const hh = 26;
    const rh = 14;
    const n = acct.offline ? 0 : Math.min(10, acct.times.length);
    const labelH = n === 0 ? 0 : 13;
    /* the ghost line sits under the rows and only when there is a car to race:
       the panel sells the feature instead of leaving it to the README */
    const ghostUp = n > 0 && ghostRaceable(acct);
    const ghostH = ghostUp ? 24 : 0;
    const bh = n === 0 ? hh + 32 : hh + labelH + n * rh + 5 + ghostH;
    pxRect(c, lx, py, pw, bh, SLAB);
    pxRect(c, lx, py, pw, hh, INK);
    pxBorder(c, lx, py, pw, bh, 'rgba(242,238,225,0.45)');
    /* the bar and the subtitle wear the circuit's own accent, so the corner
       panel follows the map the way the TRACK block does; red only when the
       map somehow has none */
    const accent = mapAccent(state.maps?.[state.mapIndex ?? 0]?.id);
    c.fillStyle = accent;
    c.fillRect(lx + 5, py + 4, 2, 15);
    const track = this.fit((state.mapName ?? '').toUpperCase(), right - lx - 14, 8, 700);
    this.text('LEADERBOARD', lx + 12, py + 4, { size: 8, weight: 700, color: CREAM, spacing: 2 });
    this.text(track, lx + 12, py + 14, { size: 8, weight: 700, color: accent, spacing: 1 });

    const nameX = lx + 30;
    const rankX = nameX - 8;
    this.font(8, 700);
    const timeW = Math.ceil(c.measureText('00:00.00').width);
    const nameMax = right - timeW - 8 - nameX;

    if (n === 0) {
      /* three states, told apart: offline (a normal way to play — the itch
         build has no server — with the way back under it), still waiting (dots,
         never an empty state it will contradict), and a board that really is
         empty */
      const ecx = lx + pw / 2;
      if (acct.offline) {
        this.text('OFFLINE', ecx, py + hh + 6, {
          size: 8, weight: 700, color: ACCENT, align: 'center', spacing: 2,
        });
        this.retryChip(ecx, py + hh + 16);
      } else if (acct.loading) {
        this.skeleton(ecx, py + hh + 14);
      } else {
        this.text('NO TIMES YET', ecx, py + hh + 11, {
          size: 8, weight: 700, color: CREAM, align: 'center', spacing: 2,
        });
        this.text('BE THE FIRST', ecx, py + hh + 22, {
          size: 8, color: DIM, align: 'center',
        });
      }
    } else {
      this.text('RK', rankX, py + hh + 2, { size: 8, color: DIM, align: 'right' });
      this.text('PLAYER', nameX, py + hh + 2, { size: 8, color: DIM });
      this.text('TIME', right, py + hh + 2, { size: 8, color: DIM, align: 'right' });
      c.fillStyle = LINE;
      c.fillRect(lx + 6, py + hh + 11, pw - 12, 1);

      const me = (acct.user?.username ?? '').toUpperCase();
      for (let i = 0; i < n; i++) {
        const row = acct.times[i];
        const ry = py + hh + labelH + i * rh;
        const lead = row.rank === 1;
        const mine = me !== '' && row.username.toUpperCase() === me;
        if (lead) {
          /* the leader's row wears the circuit's own accent — the panel says
             SAKURA CIRCUIT in pink, so its crown is pink too, not the game red */
          pxRect(c, lx + 3, ry, pw - 6, rh, accent);
        } else if (mine) {
          c.fillStyle = 'rgba(242,238,225,0.1)';
          c.fillRect(lx + 3, ry, pw - 6, rh);
        } else if (i % 2 === 1) {
          c.fillStyle = 'rgba(242,238,225,0.045)';
          c.fillRect(lx + 3, ry, pw - 6, rh);
        }
        if (mine) {
          /* you, at a glance: an arrow in the gutter rather than a tint alone,
             so the row is findable down a column of strangers */
          this.selfMark(lx + 4, ry + 5, CREAM);
        }
        const ty = ry + 4;
        this.text(String(row.rank).padStart(2, '0'), rankX, ty, {
          size: 8, weight: lead ? 700 : 400, color: lead ? CREAM : DIM, align: 'right',
        });
        const weight = lead || mine ? 700 : 400;
        /* the leader's crown rides beside its name, so the truncation budget
           leaves it room instead of clipping it off the row */
        const room = nameMax - (lead ? 12 : 0);
        const name = this.fit(row.username.toUpperCase(), room, 8, weight);
        const nameW = this.measure(name, 8, weight);
        this.text(name, nameX, ty, { size: 8, weight, color: CREAM });
        if (lead) this.crown(nameX + nameW + 4, ty + 2, CREAM);
        this.text(fmtMs(row.ms), right, ty, { size: 8, weight: 700, color: CREAM, align: 'right' });
      }
    }

    if (ghostUp) {
      const gy = py + bh - 22;
      c.fillStyle = LINE;
      c.fillRect(lx + 6, gy, pw - 12, 1);
      this.text('GHOST ON', lx + 12, gy + 5, { size: 8, weight: 700, color: CREAM, spacing: 1 });
      this.text('THE #1 LINE RACES YOU', lx + 12, gy + 14, { size: 8, color: DIM });
    }
    return bh;
  }

  /** The board when the board has no room: a three-row strip in the gutter the
      title column leaves. No header names, no ghost line, ranks and times still
      real — at 4:3 this is the difference between "there is a leaderboard" and
      a page that looks like it never had one. Returns the height it took. */
  private drawBoardMini(state: UiState, lx: number, py: number, pw: number) {
    const c = this.ctx;
    const acct = state.account!;
    const pad = 6;
    const right = lx + pw - pad;
    const hh = 13;
    const rh = 12;
    const n = acct.offline ? 0 : Math.min(3, acct.times.length);
    const bh = hh + (n === 0 ? 22 : n * rh) + 4;
    pxRect(c, lx, py, pw, bh, SLAB);
    pxBorder(c, lx, py, pw, bh, 'rgba(242,238,225,0.45)');
    const accent = mapAccent(state.maps?.[state.mapIndex ?? 0]?.id);
    c.fillStyle = accent;
    c.fillRect(lx + 4, py + 3, 2, 7);
    this.text('TOP TIMES', lx + 10, py + 2.5, { size: 8, weight: 700, color: CREAM, spacing: 1 });

    const nameX = lx + pad + 12;
    this.font(8, 700);
    const timeW = Math.ceil(c.measureText('00:00.00').width);
    const nameMax = right - timeW - 4 - nameX;

    if (n === 0) {
      this.text(acct.offline ? 'OFFLINE' : 'NO TIMES YET', lx + pw / 2, py + hh + 5, {
        size: 8, weight: 700, color: acct.offline ? ACCENT : CREAM, align: 'center', spacing: 1,
      });
    } else {
      const me = (acct.user?.username ?? '').toUpperCase();
      for (let i = 0; i < n; i++) {
        const row = acct.times[i];
        const ry = py + hh + i * rh;
        const lead = row.rank === 1;
        const mine = me !== '' && row.username.toUpperCase() === me;
        if (lead) pxRect(c, lx + 3, ry, pw - 6, rh, accent);
        else if (mine) {
          c.fillStyle = 'rgba(242,238,225,0.1)';
          c.fillRect(lx + 3, ry, pw - 6, rh);
        }
        this.text(String(row.rank).padStart(2, '0'), lx + pad + 6, ry + 3, {
          size: 8, weight: lead ? 700 : 400, color: lead ? CREAM : DIM, align: 'right',
        });
        let name = row.username.toUpperCase();
        this.font(8, lead || mine ? 700 : 400);
        while (name.length > 1 && c.measureText(name).width > nameMax) name = name.slice(0, -1);
        this.text(name, nameX, ry + 3, { size: 8, weight: lead || mine ? 700 : 400, color: CREAM });
        this.text(fmtMs(row.ms), right, ry + 3, { size: 8, weight: 700, color: CREAM, align: 'right' });
      }
    }
    return bh;
  }

  /** MENU: the account tag rides the button, so who you are is still one
      glance away — and the nine things that used to sit in the centre column
      are one click away instead of nine lines of chrome. */
  private drawMenuButton(state: UiState, time: number, hot: string | null) {
    const c = this.ctx;
    const acct = state.account;
    const admin = acct?.user?.role === 'admin';
    const tag = acct?.user ? acct.user.username.toUpperCase() : 'GUEST';
    const labelW = this.measure('MENU', 8, 700, 1);
    const tagText = this.fit(tag, 84, 8, 400);
    const tagW = this.measure(tagText, 8, 400);
    const bob = this.menuOpen ? 1 : 0;
    const b = this.bMenu;
    b.x = 8;
    b.y = 20 + bob;
    b.w = 7 + 6 + 5 + labelW + 7 + tagW + 8;
    b.h = 17;
    const press = this.press('menu');
    b.y += press.dy;
    b.h += press.dh;
    const lit = hot === 'menu' || this.menuOpen;
    pxRect(c, b.x + 2, b.y + 2, b.w, b.h, SHADOW);
    pxRect(c, b.x, b.y, b.w, b.h, lit ? 'rgba(242,238,225,0.16)' : SLAB);
    pxBorder(c, b.x, b.y, b.w, b.h, lit ? CREAM : 'rgba(242,238,225,0.55)');
    // three bars: the menu mark, drawn by hand like the arrows
    c.fillStyle = CREAM;
    for (let i = 0; i < 3; i++) c.fillRect(b.x + 7, b.y + 5 + i * 3, 6, 1);
    this.text('MENU', b.x + 18, b.y + 5, { size: 8, weight: 700, color: CREAM, spacing: 1 });
    this.text(tagText, b.x + b.w - 8, b.y + 5, {
      size: 8, color: admin ? ACCENT : HINT, align: 'right',
    });
    this.buttons.push({ ...b });
  }

  /** the corner panel: who you are, ADMIN, SIGN OUT / SIGN IN, SETTINGS, and
      the power's blurb. Drawn over the column, its buttons first in the hit
      list so they always win the tap. */
  private drawMenuPanel(state: UiState, time: number, hot: string | null) {
    const c = this.ctx;
    const acct = state.account;
    const admin = acct?.user?.role === "admin";
    const px = 8;
    const pw = Math.min(184, this.w - 16);
    const py = 40;
    /* the panel's own inset: 10 above the first row and 10 under the last
       chip. There is no header strip — the MENU button above is already lit
       and named, and a second MENU two pixels away titled nothing at all. */
    const pad = 10;
    const rowW = pw - pad * 2;
    /* the wishlist chip exists only while the server keeps the board public */
    const wishChip = acct?.features?.requests === true;
    const chips: { b: Button; label: string }[] = [
      { b: this.bSettings, label: "SETTINGS" },
      { b: this.bInfo, label: "POWER INFO" },
    ];
    if (wishChip) chips.push({ b: this.bRequests, label: "REQUESTS" });
    /* sized by its content, so a one-line name and a long one take the same
       box and nothing is left empty at the bottom */
    const acctH = acct?.user ? 48 : 33;
    const full = pad * 2 + acctH + chips.length * 20 - 6;
    const ph = Math.round(full * this.stage(time - this.menuAt, 0.01, 0.09, 3));
    pxRect(c, px + 2, py + 2, pw, ph, SHADOW);
    pxRect(c, px, py, pw, ph, SLAB);
    pxBorder(c, px, py, pw, ph, CREAM);
    c.save();
    c.beginPath();
    c.rect(px, py, pw, ph);
    c.clip();

    const items: Button[] = [];
    let y = py + pad;
    if (acct?.user) {
      this.text("SIGNED IN", px + pad, y, { size: 8, color: DIM, spacing: 2 });
      y += 10;
      const nm = this.fit(acct.user.username.toUpperCase(), rowW, 8, 700);
      this.text(nm, px + pad, y, { size: 8, weight: 700, color: admin ? ACCENT : CREAM });
      y += 16;
      if (admin) {
        this.bAdmin.label = "ADMIN";
        this.bAdmin.w = 64;
        this.bAdmin.h = 14;
        this.bAdmin.x = px + pad;
        this.bAdmin.y = y;
        pxRect(c, this.bAdmin.x, this.bAdmin.y, this.bAdmin.w, this.bAdmin.h, ACCENT);
        pxBorder(c, this.bAdmin.x, this.bAdmin.y, this.bAdmin.w, this.bAdmin.h, CREAM);
        this.text("ADMIN", this.bAdmin.x + this.bAdmin.w / 2, this.bAdmin.y + 3,
          { size: 8, weight: 700, color: CREAM, align: "center" });
        items.push({ ...this.bAdmin });
        this.bLogout.label = acct.busy ? "..." : "SIGN OUT";
        this.bLogout.w = 72;
        this.bLogout.h = 14;
        this.bLogout.x = px + pw - this.bLogout.w - pad;
        this.bLogout.y = y;
        pxRect(c, this.bLogout.x, this.bLogout.y, this.bLogout.w, this.bLogout.h, SLAB);
        pxBorder(c, this.bLogout.x, this.bLogout.y, this.bLogout.w, this.bLogout.h,
          "rgba(242,238,225,0.55)");
        this.text(this.bLogout.label, this.bLogout.x + this.bLogout.w / 2, this.bLogout.y + 3,
          { size: 8, color: CREAM, align: "center" });
        items.push({ ...this.bLogout });
      } else {
        this.bLogout.label = acct.busy ? "..." : "SIGN OUT";
        this.bLogout.w = rowW;
        this.bLogout.h = 14;
        this.bLogout.x = px + pad;
        this.bLogout.y = y;
        pxRect(c, this.bLogout.x, this.bLogout.y, this.bLogout.w, this.bLogout.h, SLAB);
        pxBorder(c, this.bLogout.x, this.bLogout.y, this.bLogout.w, this.bLogout.h,
          "rgba(242,238,225,0.55)");
        this.text(this.bLogout.label, this.bLogout.x + this.bLogout.w / 2, this.bLogout.y + 3,
          { size: 8, color: CREAM, align: "center" });
        items.push({ ...this.bLogout });
      }
      y += 22;
    } else {
      this.text("NOT SIGNED IN", px + pad, y, { size: 8, color: DIM, spacing: 2 });
      y += 11;
      this.bLogin.label = acct?.busy ? "..." : "SIGN IN";
      this.bLogin.w = rowW;
      this.bLogin.h = 14;
      this.bLogin.x = px + pad;
      this.bLogin.y = y;
      pxRect(c, this.bLogin.x, this.bLogin.y, this.bLogin.w, this.bLogin.h, ACCENT);
      pxBorder(c, this.bLogin.x, this.bLogin.y, this.bLogin.w, this.bLogin.h, CREAM);
      this.text(this.bLogin.label, this.bLogin.x + this.bLogin.w / 2, this.bLogin.y + 3,
        { size: 8, weight: 700, color: CREAM, align: "center" });
      items.push({ ...this.bLogin });
      y += 22;
    }

    for (const spec of chips) {
      const b = spec.b;
      b.label = spec.label;
      b.w = rowW;
      b.h = 14;
      b.x = px + pad;
      b.y = y;
      const hovered = hot === b.id;
      pxRect(c, b.x, b.y, b.w, b.h, hovered ? "rgba(242,238,225,0.16)" : SLAB);
      pxBorder(c, b.x, b.y, b.w, b.h, hovered ? CREAM : "rgba(242,238,225,0.55)");
      this.text(b.label, b.x + 6, b.y + 3, { size: 8, color: CREAM });
      if (b.id === "power-info") {
        const nm = this.fit((state.power?.name ?? "").toUpperCase(), rowW - 96, 8, 400);
        this.text(nm, b.x + b.w - 6, b.y + 3, { size: 8, color: ACCENT, align: "right" });
      }
      items.push({ ...b });
      y += 20;
    }
    c.restore();

    // the panel sits over the column, so its chips go first in the hit list
    this.buttons.unshift(...items.map((b) => ({
      id: b.id, x: Math.round(b.x), y: Math.round(b.y), w: b.w, h: b.h, label: b.label,
    })));
  }

  /** The player's own switches and their record: toggles up top, per-map bests
      under a section label, then the reset chip. A modal like POWER INFO —
      dimmed world, this.buttons cleared so only the panel can be hit, and its
      own relabelled CLOSE. */
  private drawSettings(state: UiState) {
    const c = this.ctx;
    this.buttons.length = 0;
    c.fillStyle = 'rgba(10,12,16,0.62)';
    c.fillRect(0, 0, this.w, this.h);
    const rows = state.settingsRows ?? [];
    /* the keybindings page: the same modal, one reference list, no taller than
       the main page so a 4:3 board never has to scroll it */
    const KEYS: [string, string][] = [
      ['DRIVE', 'W A S D'], ['DRIFT', 'SPACE'], ['POWER', 'SHIFT / F'], ['RESET', 'R'],
      ['PAUSE', 'P / ESC'], ['MUTE', 'N'], ['LOOK', 'Q / E'], ['CAMERA', 'T'],
      ['BOARDS', 'L'], ['SWAP CAR', 'C'], ['CIRCUITS', '1-5'], ['MENU', 'M'],
    ];
    const w = 244, h = this.settingsKeys ? 30 + KEYS.length * 14 + 30 : 204 + rows.length * 20;
    const x = Math.round((this.w - w) / 2), y = Math.round((this.h - h) / 2);
    pxRect(c, x, y, w, h, SLAB);
    pxRect(c, x, y, w, 14, INK);
    pxBorder(c, x, y, w, h, 'rgba(242,238,225,0.75)');
    c.fillStyle = ACCENT;
    c.fillRect(x + 5, y + 4, 2, 8);
    this.text('SETTINGS', x + 12, y + 3, { size: 8, weight: 700, color: CREAM, spacing: 2 });
    /* the page swap lives in the title bar, where a tab belongs */
    const kbLabel = this.settingsKeys ? 'BACK' : 'KEYS';
    const kbW = this.measure(kbLabel, 8, 700) + 14;
    const kbX = x + w - kbW - 5;
    pxRect(c, kbX, y + 2, kbW, 10, SLAB);
    pxBorder(c, kbX, y + 2, kbW, 10, 'rgba(242,238,225,0.55)');
    this.text(kbLabel, kbX + kbW / 2, y + 4, { size: 8, weight: 700, color: CREAM, align: 'center' });
    this.buttons.push({ id: 'setting-keys', x: kbX, y: y + 2, w: kbW, h: 10, label: kbLabel });
    if (this.settingsKeys) {
      this.text('KEYBINDINGS', x + 12, y + 22, { size: 8, color: DIM, spacing: 1 });
      for (let i = 0; i < KEYS.length; i++) {
        const ky = y + 36 + i * 14;
        this.text(KEYS[i][0], x + 12, ky, { size: 8, weight: 700, color: CREAM });
        this.text(KEYS[i][1], x + w - 12, ky, { size: 8, weight: 700, color: ACCENT, align: 'right' });
      }
      this.bSettings.label = 'CLOSE';
      this.bSettings.w = 48;
      this.bSettings.x = Math.round(x + w / 2 - 24);
      this.bSettings.y = y + h - 22;
      pxRect(c, this.bSettings.x, this.bSettings.y, this.bSettings.w, this.bSettings.h, SLAB);
      pxBorder(c, this.bSettings.x, this.bSettings.y, this.bSettings.w, this.bSettings.h, 'rgba(242,238,225,0.6)');
      this.text(this.bSettings.label, this.bSettings.x + this.bSettings.w / 2, this.bSettings.y + 3, {
        size: 8, color: CREAM, align: 'center',
      });
      this.buttons.push(this.bSettings);
      return;
    }
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const ry = y + 28 + i * 20;
      this.text(r.label, x + 12, ry, { size: 8, weight: 700, color: CREAM });
      const cycler = r.value !== undefined;      // the chip names the current pick
      const label = r.value ?? (r.on ? 'ON' : 'OFF');
      const cw = this.measure(label, 8, 700) + (cycler ? 18 : 16);
      const bx = x + w - cw - 12, by = ry - 3;
      pxRect(c, bx, by, cw, 14, cycler ? SLAB : (r.on ? ACCENT : SLAB));
      pxBorder(c, bx, by, cw, 14, cycler ? CREAM : (r.on ? CREAM : 'rgba(242,238,225,0.55)'));
      this.text(label, bx + cw / 2, by + 3, {
        size: 8, weight: 700, color: cycler ? CREAM : (r.on ? CREAM : DIM), align: 'center',
      });
      this.buttons.push({ id: `setting-${r.name}`, x: bx, y: by, w: cw, h: 14, label });
    }
    const toggles = rows.length;
    c.fillStyle = LINE;
    c.fillRect(x + 10, y + 38 + toggles * 20, w - 20, 1);
    const s = state.stats;
    const c1 = x + 12;                  // bests column
    const c2 = x + 140;                 // lifetime column
    const labelY = y + 50 + toggles * 20;
    this.text('YOUR BESTS', c1, labelY, { size: 8, color: DIM, spacing: 1 });
    this.text('LIFETIME', c2, labelY, { size: 8, color: DIM, spacing: 1 });
    const base = labelY + 14;
    if (s) {
      for (let i = 0; i < s.maps.length; i++) {
        const m = s.maps[i];
        const my = base + i * 13;
        const has = m.best > 0;
        this.text(m.map, c1, my, { size: 8, color: has ? CREAM : DIM });
        this.text(has ? fmtMs(m.best * 1000) : '—', x + 124, my, {
          size: 8, weight: has ? 700 : 400, color: has ? CREAM : DIM, align: 'right',
        });
      }
      const avgY = base + s.maps.length * 13;
      const hasAvg = s.pbAvg > 0;
      this.text('PB AVG', c1, avgY, { size: 8, color: DIM });
      this.text(hasAvg ? fmtMs(s.pbAvg * 1000) : '—', x + 124, avgY, {
        size: 8, weight: hasAvg ? 700 : 400, color: hasAvg ? ACCENT : DIM, align: 'right',
      });
      this.text('LAPS', c2, base, { size: 8, color: CREAM });
      this.text(String(s.laps), x + w - 12, base, { size: 8, weight: 700, color: CREAM, align: 'right' });
      this.text('ON TRACK', c2, base + 13, { size: 8, color: CREAM });
      // a long session (hours) would run into the label: clamp to what's left
      // of the column, measured at the weight it is drawn at
      let dur = fmtDur(s.driveMs);
      const trackW = this.measure('ON TRACK', 8, 400);
      this.font(8, 700);
      while (dur.length > 1 && c.measureText(dur).width > x + w - 12 - c2 - trackW - 6) dur = dur.slice(0, -1);
      this.text(dur, x + w - 12, base + 13, { size: 8, weight: 700, color: CREAM, align: 'right' });
      this.text('FAV CAR', c2, base + 26, { size: 8, color: CREAM });
      // the car's name gets its own line under the label: the column is a row
      // shorter than the bests column, so even DUNE RUNNER fits whole instead
      // of crowding into the label or losing letters to a clamp
      this.text(s.favCar || '—', x + w - 12, base + 39, { size: 8, weight: 700, color: ACCENT, align: 'right' });
    }
    // the reset sits with the numbers it wipes, not with the safe toggles
    const ry = y + h - 56;
    this.text('BEST TIMES', x + 12, ry, { size: 8, color: CREAM });
    const rw = this.measure('RESET', 8, 700) + 18;
    const rx = x + w - rw - 12;
    pxRect(c, rx, ry - 3, rw, 14, 'rgba(224,81,63,0.16)');
    pxBorder(c, rx, ry - 3, rw, 14, 'rgba(224,81,63,0.75)');
    this.text('RESET', rx + rw / 2, ry, { size: 8, weight: 700, color: ACCENT, align: 'center' });
    this.buttons.push({ id: 'setting-reset', x: rx, y: ry - 3, w: rw, h: 14, label: 'RESET' });
    this.bSettings.label = 'CLOSE';
    this.bSettings.w = 48;
    this.bSettings.x = Math.round(x + w / 2 - 24);
    this.bSettings.y = y + h - 22;
    pxRect(c, this.bSettings.x, this.bSettings.y, this.bSettings.w, this.bSettings.h, SLAB);
    pxBorder(c, this.bSettings.x, this.bSettings.y, this.bSettings.w, this.bSettings.h, 'rgba(242,238,225,0.6)');
    this.text(this.bSettings.label, this.bSettings.x + this.bSettings.w / 2, this.bSettings.y + 3, {
      size: 8, color: CREAM, align: 'center',
    });
    this.buttons.push(this.bSettings);
  }

  /** The whole hierarchy, one circuit per page: the page is a full-width
      board so usernames never truncate, tabs (or A/D) flip between maps,
      and the wheel scrolls rows when a board outlives the window. */
  private drawFullBoard(state: UiState) {
    const c = this.ctx;
    const fb = state.fullBoard!;
    this.buttons.length = 0;
    c.fillStyle = 'rgba(10,12,16,0.62)';
    c.fillRect(0, 0, this.w, this.h);
    const maps = fb.maps;
    const page = Math.max(0, Math.min(fb.page, maps.length - 1));
    /* the whole modal follows the circuit on show: header bar, the open tab,
       the leader's row — the same accent the corner panel wears */
    const accent = mapAccent(maps[page]?.id);
    /* the box is the content's, not a fixed slab of void: the tallest page
       decides the height (capped, past which the wheel scrolls), so eleven
       names get an eleven-row board and three get a three-row one, and the
       footer sits under the last row instead of a page away from it */
    const rh = 13;
    const ROW_CAP = 12;
    const rowCount = Math.max(1, Math.min(ROW_CAP,
      maps.reduce((n, m) => Math.max(n, m.rows.length), 0)));
    const headH = 44, footH = 22;
    const w = Math.min(this.w - 16, 620);
    const h = Math.min(this.h - 16, headH + rowCount * rh + footH);
    const x = Math.round((this.w - w) / 2), y = Math.round((this.h - h) / 2);
    pxRect(c, x, y, w, h, SLAB);
    pxRect(c, x, y, w, 14, INK);
    pxBorder(c, x, y, w, h, 'rgba(242,238,225,0.75)');
    c.fillStyle = accent;
    c.fillRect(x + 5, y + 4, 2, 8);
    this.text('FULL LEADERBOARD', x + 12, y + 3, { size: 8, weight: 700, color: CREAM, spacing: 2 });
    /* the state says OFFLINE once, in the header; the body owns the retry */
    if (fb.offline) {
      this.text('OFFLINE', x + w - 12, y + 3, { size: 8, color: ACCENT, align: 'right' });
    }

    // the map tabs: one per circuit, the open page painted in accent
    const tabY = y + 20;
    const tabH = 13;
    let tx = x + 10;
    this.font(8, 700);
    for (let i = 0; i < maps.length; i++) {
      // the same short label the title picker uses: the map's id, uppercased
      const label = (maps[i].id || maps[i].name).toUpperCase();
      const tw = this.measure(label, 8, 700) + 14;
      const on = i === page;
      pxRect(c, tx, tabY, tw, tabH, on ? accent : SLAB);
      pxBorder(c, tx, tabY, tw, tabH, on ? CREAM : 'rgba(242,238,225,0.4)');
      this.text(label, tx + tw / 2, tabY + 2.5, { size: 8, weight: 700, color: on ? CREAM : DIM, align: 'center' });
      this.buttons.push({ id: `fb-map-${i}` as HitId, x: tx, y: tabY, w: tw, h: tabH, label });
      tx += tw + 6;
    }

    // the page: one map's full board, full names, no truncation needed
    const m = maps[page];
    const listTop = y + headH;
    const listH = h - headH - footH;
    const visible = Math.max(1, Math.floor(listH / rh));
    const left = x + 12;
    const right = x + w - 16;
    if (m.rows.length === 0) {
      /* offline is named once, in the header: this strip is where the way out
         lives — and while the hierarchy is still on the wire it shows the dots
         instead of claiming the circuit has never been driven */
      if (fb.offline) this.retryChip(x + w / 2, listTop + 3);
      else if (fb.loading) this.skeleton(x + w / 2, listTop + 12);
      else {
        this.text('NO TIMES YET', x + w / 2, listTop + 10, {
          size: 8, weight: 700, color: CREAM, align: 'center', spacing: 2,
        });
        this.text('BE THE FIRST', x + w / 2, listTop + 22, {
          size: 8, color: DIM, align: 'center',
        });
      }
    } else {
      for (let r = 0; r < visible; r++) {
        const idx = r + fb.scroll;
        if (idx >= m.rows.length) break;
        const t = m.rows[idx];
        const ry = listTop + r * rh;
        const lead = t.rank === 1;
        const mine = fb.me !== '' && t.username.toUpperCase() === fb.me;
        if (lead) {
          pxRect(c, left, ry, right - left, rh, accent);
        } else if (mine) {
          c.fillStyle = 'rgba(242,238,225,0.1)';
          c.fillRect(left, ry, right - left, rh);
        } else if (idx % 2 === 1) {
          c.fillStyle = 'rgba(242,238,225,0.045)';
          c.fillRect(left, ry, right - left, rh);
        }
        if (mine) {
          /* the same gutter arrow the corner panel wears: on a board of
             strangers your own line has to be findable without reading it */
          this.selfMark(left + 3, ry + 4, CREAM);
        }
        const ty = ry + 2.5;
        this.text(String(t.rank).padStart(2, '0'), left + 19, ty, {
          size: 8, weight: lead ? 700 : 400, color: lead ? CREAM : DIM, align: 'right',
        });
        const name = t.username.toUpperCase();
        this.font(8, lead || mine ? 700 : 400);
        const nameW = Math.ceil(c.measureText(name).width);
        this.text(name, left + 25, ty, {
          size: 8, weight: lead || mine ? 700 : 400, color: CREAM,
        });
        /* the leader's crown, on the row that already wears the accent: it is
           the one line everybody reads first, so it is the one that gets a mark */
        if (lead && left + 25 + nameW + 12 <= right - this.measure('00:00.00', 8, 700) - 6) {
          this.crown(left + 25 + nameW + 4, ty + 2, CREAM);
        }
        this.text(fmtMs(t.ms), right, ty, { size: 8, weight: 700, color: CREAM, align: 'right' });
      }
    }

    // the scrollbar: only when the page outlives the window
    if (m.rows.length > visible) {
      const trackY = listTop, trackH = visible * rh;
      c.fillStyle = LINE;
      c.fillRect(x + w - 8, trackY, 2, trackH);
      const thumbH = Math.max(10, Math.round((visible / m.rows.length) * trackH));
      const maxScroll = m.rows.length - visible;
      const thumbY = trackY + Math.round((Math.min(fb.scroll, maxScroll) / maxScroll) * (trackH - thumbH));
      c.fillStyle = 'rgba(242,238,225,0.7)';
      c.fillRect(x + w - 8, thumbY, 2, thumbH);
    }

    /* footer: one row on the modal's own grid — the hint at the left inset the
       tabs use, CLOSE at the right inset the times use, so the strip has one
       alignment instead of a legend at x+12 and a chip centred in the void */
    const fy = y + h - 15;
    this.text('A D FLIP · WHEEL SCROLLS · L CLOSES', x + 12, fy, { size: 8, color: DIM });
    const bw = 48;
    const bx = right - bw;
    pxRect(c, bx, fy - 4, bw, 14, SLAB);
    pxBorder(c, bx, fy - 4, bw, 14, 'rgba(242,238,225,0.6)');
    this.text('CLOSE', bx + bw / 2, fy, { size: 8, color: CREAM, align: 'center' });
    this.buttons.push({ id: 'fullboard-close', x: bx, y: fy - 4, w: bw, h: 14, label: 'CLOSE' });
  }

  // Font glyphs read thin at this size, so arrows are drawn by hand.
  /** a stepped triangle. dir < 0 points left (short bar on the left, tall on
      the right), dir > 0 points right — the two callers pass prev as -1 */
  private pixelArrow(x: number, y: number, dir: number) {
    const c = this.ctx;
    c.fillStyle = CREAM;
    for (let i = 0; i < 4; i++) {
      const hgt = dir < 0 ? 3 + i * 2 : 9 - i * 2;
      const yy = Math.round(y + (9 - hgt) / 2);
      c.fillRect(x + i * 2, yy, 2, hgt);
    }
  }

  // Crawls in whole cells so the chequer stays crisp.
  private checkerEdge(y: number, time: number, dir: number) {
    const c = this.ctx;
    const cell = 8, rows = 2;
    const s = Math.floor(time * 2.5 * dir);
    const n = Math.ceil(this.w / cell);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < rows; j++) {
        const on = ((i - s + j) % 2 + 2) % 2 === 0;
        c.fillStyle = on ? CREAM : ASPHALT;
        c.fillRect(i * cell, y + j * cell, cell, cell);
      }
    }
  }
}
