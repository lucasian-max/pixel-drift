/* the coach: one quiet line at a time, bottom of the HUD, from what the drive
   is actually doing. It never speaks over the lap bar's moment (its reactions
   to a finished lap wait for the next update tick), it is visual only — the
   audio contract bans cue spam and the coach is not exempt — and every piece
   of copy it can say lives in COACH_LINES, the one table to edit. */

/** every line the coach can say. {s} in driftPay is the slide's cut, in
    seconds. The keys are stable identifiers, not for display. */
export const COACH_LINES = {
  /** lap 1, ~4s in, the player has never slid: the whole game is behind this */
  drift101: 'HOLD SPACE — THE SLIDE IS THE POINT',
  /** the power is charged and has never been fired: SHIFT is the fire key */
  power101: 'THE POWER IS CHARGED — SHIFT FIRES IT',
  /** off the road for a while: the grass is where lap time goes to die */
  grass: 'BACK ON THE ROAD — THE GRASS EATS THE SPEED',
  /** parked mid-lap long enough that the fix is information, not driving */
  stuck: 'STUCK? R STARTS THE RACE OVER',
  /** the first finished lap with a real drift bonus: name what bought it */
  driftPay: 'THE SLIDE CUT {s}S OFF — HOLD IT TO THE LINE',
  /** the first personal best: where the next one comes from */
  pb: 'NEW BEST — THE NEXT ONE IS IN THE BRAKES',
  /** three resets inside one attempt: the reset is not a driving technique */
  resets: 'BRAKE EARLIER — THE RESET COSTS THE WHOLE LAP',
} as const;

/** what the frame loop tells the coach each tick */
export interface CoachFacts {
  /** monotonic seconds, the loop's own clock */
  t: number;
  dt: number;
  /** in a race at all, and the lap timer actually running */
  running: boolean;
  started: boolean;
  paused: boolean;
  /** seconds into the current lap */
  lapTime: number;
  speed: number;
  drifting: boolean;
  offTrack: boolean;
  /** the Tunnel's aim mode owns the screen; the coach keeps quiet in it */
  aiming: boolean;
  powerReady: boolean;
  powerActive: boolean;
}

/* pacing: a line shows this long, and this much quiet must pass between two
   lines — the coach that talks constantly is a toast spammer with a name */
const SHOW_S = 3.4;
const GAP_S = 7;

export class Coach {
  /* learned once, never taught again: the tips that teach a key are one-shot
     per session, retired the moment the player uses what they teach */
  private everDrifted = false;
  private driftTime = 0;
  private everFired = false;
  private saidDrift101 = false;
  private saidPower101 = false;
  private grassShowings = 0;
  private offSince = 0;
  private stuckSince = 0;
  private saidStuck = false;
  private saidPayoff = false;
  private saidPb = false;
  private resetsThisLap = 0;
  private saidResets = false;
  /* the line on screen and its bookkeeping */
  private line: string | null = null;
  private showUntil = 0;
  private quietUntil = 0;
  private pending: string | null = null;

  /** the frame tick: learns from the same facts it preaches on, then returns
      the line to draw (null for silence) */
  update(f: CoachFacts): string | null {
    /* learning is watched even while a line shows or the coach is quiet — a
       tip retired by its own lesson is the common case */
    if (f.drifting) {
      this.driftTime += f.dt;
      if (this.driftTime > 0.5) this.everDrifted = true;
    }
    if (f.powerActive) this.everFired = true;

    if (!f.running || f.paused || f.aiming) {
      /* aim mode and pause repaint over the world; a stale coaching line under
         them reads like a bug, so the coach clears itself */
      this.line = null;
      this.offSince = 0;
      this.stuckSince = 0;
      return null;
    }

    /* a lap reaction queued by onLap takes the next tick — the lap bar has
       the screen's attention the moment the line is crossed, and the coach
       follows it rather than racing it */
    if (this.pending != null && f.t >= this.quietUntil) {
      this.say(this.pending, f.t);
      this.pending = null;
    }
    if (this.line != null) {
      if (f.t < this.showUntil) return this.line;
      this.line = null;
    }
    if (f.t < this.quietUntil) return null;

    /* triggers, most teaching first: a key the player has never pressed
       outranks a correction, because nothing else in the game can be learned
       without it */
    if (!this.saidDrift101 && !this.everDrifted && f.started && f.lapTime > 4 && !f.offTrack) {
      this.saidDrift101 = true;
      return this.say(COACH_LINES.drift101, f.t);
    }
    if (!this.saidPower101 && !this.everFired && f.started && f.lapTime > 7 && f.powerReady) {
      this.saidPower101 = true;
      return this.say(COACH_LINES.power101, f.t);
    }
    /* the grass timer only counts while the car is actually off: a dip across
       a kerb is a line choice, two-plus seconds out is a lost lap */
    if (f.offTrack) {
      if (this.offSince === 0) this.offSince = f.t;
      if (f.t - this.offSince > 2.2 && this.grassShowings < 2) {
        this.grassShowings++;
        this.offSince = 0;
        return this.say(COACH_LINES.grass, f.t);
      }
    } else this.offSince = 0;
    /* parked mid-lap: the rescue is a key the HUD never otherwise names */
    if (f.started && f.lapTime > 3 && f.speed < 2) {
      if (this.stuckSince === 0) this.stuckSince = f.t;
      if (f.t - this.stuckSince > 2.5 && !this.saidStuck) {
        this.saidStuck = true;
        this.stuckSince = 0;
        return this.say(COACH_LINES.stuck, f.t);
      }
    } else this.stuckSince = 0;

    return null;
  }

  /** the lap's own numbers, at the moment the bar gets them: the coach reacts
      to the two things a lap can teach — what the drift bought, and a first
      best — and only once per session each */
  onLap(driftMs: number, pb: boolean): void {
    /* a lap that finished is the attempt's end: the reset tally starts over,
       and clearing it here — not in clear() — is what makes the tally span
       the whole attempt, because every R on the way ran through clear() too */
    this.resetsThisLap = 0;
    if (!this.saidPayoff && driftMs >= 150) {
      this.saidPayoff = true;
      this.queue(COACH_LINES.driftPay.replace('{s}', (driftMs / 1000).toFixed(2)));
    }
    if (!this.saidPb && pb) {
      this.saidPb = true;
      this.queue(COACH_LINES.pb);
    }
  }

  /** an R pressed with the lap clock running: three inside one attempt is a
      driving problem, not three accidents */
  countReset(started: boolean): void {
    if (!started) return;
    if (++this.resetsThisLap >= 3 && !this.saidResets) {
      this.saidResets = true;
      this.queue(COACH_LINES.resets);
    }
  }

  /** the race went back to the line — map switch, menu, restart: whatever was
      being said about the old attempt is no longer true. The reset tally
      survives on purpose: every R runs through here, and the tally counts
      across the attempt, not within one press of the key */
  clear(): void {
    this.line = null;
    this.pending = null;
    this.offSince = 0;
    this.stuckSince = 0;
  }

  private queue(text: string): void {
    this.pending = text;
  }

  private say(text: string, t: number): string {
    this.line = text;
    this.showUntil = t + SHOW_S;
    this.quietUntil = this.showUntil + GAP_S;
    return text;
  }
}
