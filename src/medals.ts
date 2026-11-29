/* src/medals.ts — the per-circuit targets the game was missing.

   Absolute Drift's spine is a medal per course: a number you can point at, not
   a stranger's name nine seconds away. Every circuit carries three lap-time
   targets, set from its own board — GOLD sits on the honest record, so the lap
   that puts you top earns it; SILVER is a clean quick lap; BRONZE a comfortable
   one. This table is the one place to tune the difficulty.

   Medals are LOCAL, like the lap clock and the lap bar: earned in the browser,
   stored beside the bests keys, never waiting on the server, so they work
   offline and for guests. The record of the best medal earned is what the
   title's map cards stamp; the toast is armed here and drawn by src/pixelui.ts
   so the award can happen in the lap code while the drawing stays in the UI. */

export type Medal = 'gold' | 'silver' | 'bronze';

/** bronze → silver → gold: the order a lap can climb */
export const MEDALS: Medal[] = ['bronze', 'silver', 'gold'];

/** lap-time targets in SECONDS, per circuit id. Tune here.
    gold: the circuit's real record class (coast's board sits at ~9.3);
    silver: a quick clean lap; bronze: a comfortable one for a first timer. */
const TARGETS: Record<string, { gold: number; silver: number; bronze: number }> = {
  coast: { gold: 9.3, silver: 11.2, bronze: 13.5 },
  alpine: { gold: 11.3, silver: 13.6, bronze: 16.5 },
  sakura: { gold: 10.3, silver: 12.6, bronze: 15.5 },
  mesa: { gold: 11.3, silver: 13.6, bronze: 16.5 },
  interlagos: { gold: 40.5, silver: 48.0, bronze: 58.0 },
};

export const MEDAL_NAME: Record<Medal, string> = {
  gold: 'GOLD', silver: 'SILVER', bronze: 'BRONZE',
};

/* struck metal, inside the cream/ink/red family: each light enough to letter
   on ink and dark enough to hold a cream border without going sugar-pink */
export const MEDAL_COLOUR: Record<Medal, string> = {
  gold: '#e8b64c', silver: '#c3cdd6', bronze: '#c8834f',
};

/** the best medal a lap earns on a circuit; null when it misses bronze */
export function medalFor(map: string, seconds: number): Medal | null {
  const t = TARGETS[map];
  if (!t || !(seconds > 0)) return null;
  if (seconds <= t.gold) return 'gold';
  if (seconds <= t.silver) return 'silver';
  if (seconds <= t.bronze) return 'bronze';
  return null;
}

/** a circuit's three targets in seconds, or null when it carries none */
export function targetsFor(map: string): { gold: number; silver: number; bronze: number } | null {
  return TARGETS[map] ?? null;
}

const key = (map: string) => `pixel-drift:medal:${map}`;

const isMedal = (v: unknown): v is Medal => v === 'gold' || v === 'silver' || v === 'bronze';

/** the best medal earned on this circuit so far, or null for none yet */
export function earnedMedal(map: string): Medal | null {
  try {
    const raw = localStorage.getItem(key(map));
    return isMedal(raw) ? raw : null;
  } catch { return null; }   // private mode
}

/** did `next` outrank what was on record? */
const climbs = (next: Medal | null, was: Medal | null) =>
  next !== null && (was === null || MEDALS.indexOf(next) > MEDALS.indexOf(was));

/** the toast a fresh medal arms: written by the lap code, read by the HUD */
let toast: { name: string; medal: Medal; at: number } | null = null;

/**
 * Award a completed lap: store the medal when it beats the one on record, and
 * arm the toast for it. Returns the medal newly earned — null when the lap
 * missed bronze or the circuit already has a better one, which is why a gold
 * lap does not toast gold again on every repeat.
 */
export function awardMedal(map: string, name: string, seconds: number): Medal | null {
  const medal = medalFor(map, seconds);
  if (!climbs(medal, earnedMedal(map))) return null;
  try { localStorage.setItem(key(map), medal!) } catch { /* private mode */ }
  toast = { name, medal: medal!, at: performance.now() };
  return medal;
}

/** the medal toast while its beat lasts, or null once it is over */
export function liveMedalToast(): { text: string; medal: Medal } | null {
  if (!toast) return null;
  if ((performance.now() - toast.at) / 1000 > 3.4) { toast = null; return null; }
  return { text: `${MEDAL_NAME[toast.medal]} ON ${toast.name.toUpperCase()}`, medal: toast.medal };
}
