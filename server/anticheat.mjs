// server/anticheat.mjs — checks a lap trace against the real circuit.
//
// The client sends the timed lap trace it already keeps for replays:
//   [{ x, z, t }, ...]   x/z metres, t milliseconds from the lap start,
// sampled at 5 Hz plus an exact final point on the line. WORMHOLE is an
// aimed placement, so its placement frame adds an event mark:
//   { x, z, t, e: 'blink' }
//
// The server owns the track centreline (server/track-data.json, generated
// from the game's own smoothed track), so a shortcut cannot invent geometry.
//
// What it rejects:
//   - missing / empty / malformed traces, unknown event marks
//   - timestamps that do not line up with the submitted lap time
//   - laps that do not start and finish at the start/finish line
//   - routes much shorter or longer than one lap
//   - teleports and impossible segment speeds
//   - points far away from the circuit (cutting across the infield)
//   - traces that never cover most of the circuit's bounding box
//   - frozen clocks (speed spikes the clock hides)
//   - start/stop jitter instead of a continuous drive
//   - marked placements that are too long or too frequent
//
// It is deliberately generous: off-road excursions, drifts, wide lines and
// figure-eight crossings all pass. It stops casual shortcuts and edits, not
// a determined forger who rewrites an entire plausible trace.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { layoutId } from '../src/layout-id.mjs';
import { MAX_LAP_TRACE_POINTS } from '../src/lap-limits.mjs';
import { LAP_GATE_RADIUS } from '../src/layout-cutover.mjs';
import { circuitArc, DUNE_RUNNER_VARIANT, signedCircuitArc, TUNNEL_RADIUS } from '../src/tunnel-limits.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const TRACK_FILE = path.join(here, 'track-data.json');

// src/car.ts: the car accelerates up to 30 units/s on the road (18.6 on
// grass, at the 0.62 surface factor) and is hard-clamped at 32 x the speed
// multiplier. src/powers.ts: THUNDERCLAP is the fastest power at 1.5x, so the
// fastest the game can move the car is 32 x 1.5 = 48 units/s. Drift slip,
// collision shoves and the 5 Hz clock add jitter on top, hence the headroom.
const HARD_TOP = 32;         // units/s, car.ts velocity clamp
const POWER_TOP_MULT = 1.5;  // highest power speed multiplier
const SPEED_HEADROOM = 1.5;  // slip, shoves and sampling jitter
// per-segment cap: fastest legitimate rolling speed with any margin
const MAX_SPEED = HARD_TOP * POWER_TOP_MULT * SPEED_HEADROOM; // 72 units/s

const BLINK_MAX = 22;        // legacy limit for traces without Dune Runner
// the fastest legal cadence is DUNE RUNNER's 8 s cooldown x the 0.90 power
// stat (powers.ts x carStats.ts) = 7.2 s between placements; the floor sits
// just under it because the check reads the sample *before* each mark, up to
// one sampling period earlier than the placement itself
const WORMHOLE_COOLDOWN = 7;
// the client clamps a placement to its radius and then lets collide() nudge the
// car out of any barrier it landed against; a push-out may cross the promise
// by a hair before the client walks it back onto the circle — one metre of
// documented slack absorbs that without rent-a-gap behaviour for forgers
const PUSH_SLACK = 1;
const SAME_POINT = 2;        // metres; samples this close count as "stuck"
// one sample of rolling at the fastest legitimate speed
const ROLL_LIMIT = (MAX_SPEED * 200) / 1000; // 14.4 metres

const MAX_OFF_TRACK = 14;    // metres beyond the road edge
const START_SLACK = LAP_GATE_RADIUS;
const MIN_LENGTH_RATIO = 0.85; // shortest believable lap vs centreline
const MAX_LENGTH_RATIO = 2.0;  // drifting/spinning leeway
// share of the centreline a lap may leave unpassed: a wide line or one
// placement across a corner stays under it, cutting a branch of the circuit
// (two stretches that run close together) does not. Passing a stretch means
// coming within the road plus this slack of it; an honest lap comes within a
// couple of metres, a cut leaves a fifth of the circuit untouched.
const MAX_SKIPPED_CIRCUIT = 0.10;
const PASSED_SLACK = 6;
const MAX_CLOCK_SLACK = 2500;  // ms between last trace t and submitted ms

const LAP_START_SLACK = 2000;
const STOP_SAMPLES = 3;      // held samples that make a stand a stall
const MAX_STALLS = 2;        // stands a drift or a hold may have

function bbox(points) {
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const p of points) {
    if (p[0] < minX) minX = p[0];
    if (p[0] > maxX) maxX = p[0];
    if (p[1] < minZ) minZ = p[1];
    if (p[1] > maxZ) maxZ = p[1];
  }
  return { minX, maxX, minZ, maxZ, w: maxX - minX, h: maxZ - minZ };
}

function nearestPoint(track, x, z) {
  let best = Infinity;
  let index = 0;
  for (let i = 0; i < track.points.length - 1; i++) {
    const p = track.points[i];
    const dx = p[0] - x, dz = p[1] - z;
    const d = dx * dx + dz * dz;
    if (d < best) { best = d; index = i; }
    if (best === 0) break;
  }
  return { index, distance: Math.sqrt(best) };
}

function prepare(raw) {
  const tracks = {};
  for (const [id, t] of Object.entries(raw)) {
    const points = t.points;
    const box = bbox(points);
    const arc = circuitArc(points.length - 1, (i, j) =>
      Math.hypot(points[j][0] - points[i][0], points[j][1] - points[i][1]));
    let length = 0;
    for (let i = 1; i < points.length; i++) {
      length += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    }
    tracks[id] = {
      id,
      name: t.name,
      roadHalf: t.roadHalf,
      start: t.start,
      points,
      arc,
      layout: layoutId(t.roadHalf, t.start, points),
      box,
      // measured from the polyline, never trusted from the data file
      length: length || t.length,
    };
  }
  return tracks;
}

let TRACKS = null;
function tracks() {
  if (!TRACKS) TRACKS = prepare(JSON.parse(fs.readFileSync(TRACK_FILE, 'utf8')));
  return TRACKS;
}

export function mapNames() {
  const out = {};
  for (const [id, t] of Object.entries(tracks())) out[id] = t.name;
  return out;
}

export function trackLayoutIds() {
  return Object.fromEntries(Object.values(tracks()).map((t) => [t.id, t.layout]));
}

export function trackList() {
  return Object.values(tracks()).map((t) => ({
    id: t.id, name: t.name, roadHalf: t.roadHalf, length: t.length,
  }));
}

/** Game-truth numbers the validator enforces; also used by the tests. */
export const RULES = {
  START_SLACK,
  MAX_SPEED,
  BLINK_MAX,
  WORMHOLE_COOLDOWN,
  ROLL_LIMIT,
  PUSH_SLACK,
  MAX_OFF_TRACK,
  MAX_LENGTH_RATIO,
  MIN_LENGTH_RATIO,
  MAX_SKIPPED_CIRCUIT,
};

function fail(reason) {
  return { ok: false, reason };
}

export function validateLap(mapId, ms, trace, variant) {
  const track = tracks()[mapId];
  if (!track) return fail('unknown circuit');
  if (!Array.isArray(trace)) return fail('missing lap trace');
  if (trace.length > MAX_LAP_TRACE_POINTS) return fail('lap trace too long');
  if (!Number.isFinite(ms) || ms <= 0) return fail('lap clock mismatch');

  // enough samples to describe a lap (short synthetic laps get some slack)
  const minSamples = ms < 5000 ? 5 : ms < 15000 ? 10 : 16;
  if (trace.length < minSamples) return fail('lap trace too short');
  const duneRunner = variant === DUNE_RUNNER_VARIANT;
  let prev = null;
  let marks = 0;
  for (const p of trace) {
    if (!p || typeof p !== 'object' || !Number.isFinite(p.x) || !Number.isFinite(p.z) || !Number.isFinite(p.t)) {
      return fail('malformed lap trace');
    }
    if (p.e !== undefined) {
      // 'blink' is a WORMHOLE placement with its own geometry rules; 'power'
      // only says a power fired here and never loosens any check
      if (p.e !== 'blink' && p.e !== 'power') return fail('unknown trace event');
      if (p.e === 'blink') {
        if (variant != null && !duneRunner) return fail('Tunnel requires Dune Runner');
        marks++;
      }
    }
    if (p.h !== undefined && !Number.isFinite(p.h)) return fail('malformed lap trace');
    if (p.t < 0 || p.t > ms + 5000) return fail('malformed lap trace');
    if (prev && p.t < prev.t - 1) return fail('lap trace timestamps jump');
    prev = p;
  }

  const first = trace[0];
  const last = trace[trace.length - 1];
  if (first.t > LAP_START_SLACK) return fail('lap trace starts late');
  if (Math.abs(ms - last.t) > MAX_CLOCK_SLACK) return fail('lap clock mismatch');

  const fromLine = (q) => Math.hypot(q.x - track.start.x, q.z - track.start.z);
  if (fromLine(first) > START_SLACK || fromLine(last) > START_SLACK) {
    return fail('lap does not start and finish at the line');
  }
  // A mark is WORMHOLE's aimed placement frame: the car lands anywhere in
  // its allowed radius of the previous sample, any direction, then keeps rolling. The
  // frame is the whole event, so its displacement is the jump and the radius
  // is the only length it may carry; the segment that leaves the mark is
  // rolling again.
  let length = 0;      // route the car actually rolled, placements excluded
  let maxSpeed = 0;    // fastest rolling segment
  let maxOff = 0;
  let slowSegments = 0;
  let covered = 0;     // trace clock the samples span
  let still = 0;       // consecutive samples within SAME_POINT of the last
  let lastBlinkAt = -Infinity;
  let tunnelSkip = 0;
  const tunnelPassed = new Set();
  const corridor = track.roadHalf + PASSED_SLACK;
  // "barely moves" is measured against what a lap of *this* circuit has to
  // advance per 200 ms sample: a tight technical circuit crawls through its
  // corners at a couple of metres per sample, and an absolute threshold would
  // reject the honest lap. A parked car or a frozen trace moves nothing at
  // all, so a fifth of the expected step is still more than enough to see it,
  // and the absolute floor keeps fast circuits at least as strict as before.
  const expectedStep = track.length / Math.max(1, ms / 200);
  const stuckStep = Math.min(SAME_POINT, expectedStep * 0.2);
  const route = [];
  let lastNearest;
  for (let i = 0; i < trace.length; i++) {
    const p = trace[i];
    route.push(p);
    const before = lastNearest;
    const landing = nearestPoint(track, p.x, p.z);
    lastNearest = landing;
    if (landing.distance > maxOff) maxOff = landing.distance;
    if (i === 0) continue;

    const a = trace[i - 1];
    const dx = p.x - a.x, dz = p.z - a.z;
    const d = Math.hypot(dx, dz);
    const dt = (p.t - a.t) / 1000;
    covered += dt;
    if (d < stuckStep && dt > 0) {
      slowSegments++;
      still++;
    } else {
      still = 0;
    }

    if (p.e === 'blink') {
      if (a.e === 'blink') return fail('blink marks doubled');
      if (a.t - lastBlinkAt < WORMHOLE_COOLDOWN * 1000) return fail('blink marks too frequent');
      lastBlinkAt = a.t;
      const aimed = duneRunner && p.t === a.t;
      if (d > (aimed ? TUNNEL_RADIUS : BLINK_MAX) + PUSH_SLACK) return fail('blink jump too far');
      if (aimed) {
        const arc = signedCircuitArc(track.arc, before.index, landing.index);
        // Credit the forward stretch between the legal Tunnel's endpoints,
        // not an unrelated part of the circuit.
        if (arc > 0) {
          const n = track.points.length - 1;
          for (let j = before.index; j !== landing.index; j = (j + 1) % n) {
            if (tunnelPassed.has(j)) continue;
            tunnelPassed.add(j);
            tunnelSkip += track.arc[j + 1] - track.arc[j];
          }
        } else {
          tunnelSkip += d;
        }
      } else if (duneRunner) {
        tunnelSkip += BLINK_MAX;
      }
      continue;
    }
    if (a.e === 'blink') {
      if (duneRunner && d > Math.max(ROLL_LIMIT, dt * MAX_SPEED + PUSH_SLACK)) return fail('impossible speed');
      // the car landed somewhere inside the disc and kept rolling, so the span
      // from the landing point to this sample is real travel and counts: the
      // placement only ever removes the jump itself. It credits at most one
      // sample of rolling, because part of the span can be a barrier push-out.
      length += Math.min(d, ROLL_LIMIT);
      continue;
    }

    length += d;
    if (duneRunner && dt <= 0.02 && d > PUSH_SLACK + MAX_SPEED * Math.max(0, dt)) {
      return fail('impossible speed');
    }
    if (dt > 0.02) {
      const v = d / dt;
      if (v > maxSpeed) maxSpeed = v;
      // a rolling window faster than the powered top speed is a jump nobody
      // marked
      if (v > MAX_SPEED) return fail('impossible speed');
    }
  }

  if (maxOff > track.roadHalf + MAX_OFF_TRACK) return fail('off the circuit');
  // a frozen clock hides speed: if the car barely moves for most of the lap
  // but still covers the circuit, the times were edited
  if (covered < ms / 1000 * 0.5) return fail('lap clock does not advance');
  if (slowSegments > trace.length * 0.4) return fail('lap trace barely moves');
  // start/stop jitter: a held run of samples that then steps on is a stall,
  // not a drift (a drift keeps moving between samples); the step itself is
  // usually caught as a speed spike too
  still = 0;
  let stalls = 0;
  for (let k = 1; k < trace.length; k++) {
    const step = Math.hypot(trace[k].x - trace[k - 1].x, trace[k].z - trace[k - 1].z);
    if (step < SAME_POINT) {
      still++;
      continue;
    }
    if (still >= STOP_SAMPLES && k < trace.length - 1 && step > SAME_POINT * 1.5) stalls++;
    still = 0;
  }
  if (stalls > MAX_STALLS) return fail('lap trace stalls');

  // Apply the length floor to what the car could still have rolled after the
  // placements. The cooldown caps how many a lap can carry.
  const skip = duneRunner ? tunnelSkip : marks * BLINK_MAX;
  if (length < track.length * MIN_LENGTH_RATIO - skip) return fail('route too short');
  if (length > track.length * MAX_LENGTH_RATIO) return fail('route too long');

  // average sanity: the lapped route (blinks excluded) over the submitted
  // lap time cannot need more than the powered top speed; the 1.5 headroom
  // absorbs the placements' free metres so a legal blink lap never trips it
  const avgSpeed = length / (ms / 1000);
  if (avgSpeed > MAX_SPEED * 1.5) return fail('impossible speed');

  // a real lap covers most of the circuit, not just one corner
  const rb = bbox([...route.map((p) => [p.x, p.z]), ...Array.from(tunnelPassed, (i) => track.points[i])]);
  const coversW = rb.w > track.box.w * 0.55;
  const coversH = rb.h > track.box.h * 0.55;
  if (!coversW || !coversH) return fail('incomplete circuit');

  // ...and it passes every stretch of it. A circuit that runs close to itself
  // can be cut between two of its branches while every sample still sits near
  // some part of the road, so distance-to-track never sees the cut and only the
  // route-length floor notices it. Counting the centreline points the lap never
  // came near sees the cut for what it is. Only the forward stretch credited
  // to a Dune Runner Tunnel is exempt.
  const reach = corridor * corridor;
  let passed = 0;
  let counted = 0;
  for (let i = 0; i < track.points.length; i += 2) {
    const c = track.points[i];
    counted++;
    if (tunnelPassed.has(i)) { passed++; continue; }
    for (const p of route) {
      const dx = p.x - c[0], dz = p.z - c[1];
      if (dx * dx + dz * dz <= reach) { passed++; break; }
    }
  }
  if (passed < counted * (1 - MAX_SKIPPED_CIRCUIT)) return fail('incomplete circuit');

  return {
    ok: true,
    summary: {
      pathLength: Math.round(length * 10) / 10,
      avgSpeed: Math.round(avgSpeed * 100) / 100,
      maxSpeed: Math.round(maxSpeed * 100) / 100,
      maxOffTrack: Math.round(maxOff * 100) / 100,
      samples: trace.length,
      blinks: marks,
    },
  };
}
