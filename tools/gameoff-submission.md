# Pixel Drift — GitHub Game Off 2026 submission pack

Theme: **SHIFT**. Deadline: **1 December 2026, 13:37 PST**.

Everything on this page is ready to paste. The three paste targets:

| What | Where |
| --- | --- |
| §1 | the itch.io project description (Project → Edit → Description) |
| §2 §3 | the bottom of the same description, or the jam submission comment |
| §4 | the devlog (Project → Devlog → New post) |

The zip to upload is built by `node tools/itch-package.mjs` and lands in
`/home/lucasian/Videos/pixel-drift-promo/itch-build/`.

---

## 1. itch.io description

### Pixel Drift

**A browser pixel drift racer: five circuits, three cars, and one button that
makes the rear end forget what grip is.**

**Built for the SHIFT theme, taken literally: the Shift keys fire every
superpower.** One key, three shifts of what a car is — grip, speed, position.
The full reading is in the theme section below.

You are a stack of sprites going far too fast. Saltmarsh Coast, Frostbite Pass,
Sakura Circuit, Mirage Mesa — and Interlagos, laid out from the real thing,
Senna S and all. Two minutes is a good lap. Ten minutes is a normal session.

**Three cars, three powers**

| Car | Power | What it does |
| --- | --- | --- |
| **Pearl GT** | Pearl Drift | 5 s of loose rear grip and ×3.5 drift score. The slide charges a boost for the exit. |
| **Group B** | Thunderclap | 3 s of ×1.38 top speed and ×2.2 acceleration, with a launch shove. |
| **Dune Runner** | Tunnel | Time stops, you aim anywhere inside 22 m, and the car is simply there. |

**Controls**

| | |
| --- | --- |
| Drive | `W A S D` or arrow keys |
| Drift | `SPACE` |
| Superpower | `SHIFT` (either Shift key) |
| Reset / pause / mute | `R` / `P` or `Esc` / `N` |
| Look around, re-lock the chase camera | `Q` `E` or drag, `T` |
| Circuits and cars on the title | `←` `→`, `↑` `↓`, or `1`–`5` |
| Swap car at the start line | `C` |
| Full leaderboard | `L` |

**This page is the offline build.** It runs with no server at all: you drive,
laps are timed, your bests are kept in your browser, and the boards say so. The
**full online version — accounts, per-circuit leaderboards, a ghost car of the
map record, and the anticheat — is at
[drift.lucasian.tech](https://drift.lucasian.tech)**. Same game, plus everyone
else's times to beat.

**Screenshots:** six hero shots are in the promo pack (Sakura, Frostbite,
Mirage Mesa, Saltmarsh Coast, two of Interlagos, the Tunnel aim disc,
Thunderclap mid-zap, Pearl's orbs, the title and the garage). Lead with the
Tunnel aim shot and Thunderclap — the two shifts a voter can see in a still —
and if a capture can be taken mid-race with the `READY · PRESS SHIFT` banner
in frame, that one shot is the theme.

**The GIF:** a three-second drift and a three-second Tunnel blink, cut from the
promo clips with `ffmpeg` — the animated reel is in the promo pack, and the
GIF belongs at the top of this description where nobody has to click for it.

---

## 2. Theme: SHIFT

SHIFT shifts the capabilities of a car to a higher level: handling,
acceleration and the ability to change position. The Pearl GT's power shifts
the car into better control, Group B shifts the car into better acceleration,
and Dune Runner shifts the car into another position.

**One key, three shifts of what a car is.** The Pearl GT's Pearl Drift shifts
its **grip** — the rear goes loose, and the slide itself charges a boost for the
exit. The Group B's Thunderclap shifts its **speed** — a lightning-wrapped ×1.38
that changes what the car can be. The Dune Runner's Tunnel shifts its
**position** — the clock freezes, you aim anywhere inside 22 m, and the car is
simply there: through the inside of a hairpin, over a wall, out of a tyre
barrier. It is the one mechanic in the game that is literally a shift in
space, and it is the most fun button in it.

**Drifting is the theme in miniature.** Hold `SPACE` and the rear steps out —
on-road grip drops from 9.5 to 2.1, the tyres lay skid marks, and the drift
score starts counting. A drift is a controlled shift from grip to slip;
letting go is the shift back.

**The dash shifts you up through six gear bands** as you accelerate, and the
procedural engine note climbs the same bands — the game says "shift" to your
ears without a sample in sight.

Shift the grip, shift the speed, shift the car somewhere else — all under one
key. That was the design.

---

## 3. AI disclosure

**Pixel Drift was built entirely by AI coding agents over one week — over 260
commits between 22 November and submission day 2026, while friends raced the
live build.** The
agents were GLM 5.3 and DeepSeek V4.1;
the person in the loop set the direction, wrote features down as requests,
played it, and said what was bad. No human wrote the TypeScript, the shaders,
the sprite pipeline or the anticheat.

That is the experiment, and it is also the story: the game is a
sprite-stacking renderer with a real physics feel, five hand-authored circuits,
three cars with distinct powers, a replay recorder, a server with accounts and
a leaderboard, an anticheat that validates lap traces, and a bot gate that reads
input telemetry — all of it produced by agents, at a pace no group of humans
would have hit in a week.

Two things worth knowing about how that went:

- **A bot attacked the leaderboard and lost.** Somebody scripted the API to post
  a lap nobody could drive. The lap proof (the recorded input trace) is what
  caught it: no steering, no throttle modulation, one flat repeated time. The
  handler that had to be written for it is in `server/botguard.mjs`, and it is
  the part of the project I am proudest of — the anticheat was not in the plan
  until a cheater made it necessary.
- **The agents wrote the harnesses that check the agents.** Screenshot
  harnesses, a playtest driver, validator fixtures, and the itch packager that
  builds and tests this zip are all in the repo. That is what a week of agent
  work actually looks like: a lot of it is the machinery that proves the rest
  works.

Source, every commit, and the harnesses:
[github.com/lucasian-max/pixel-drift](https://github.com/lucasian-max/pixel-drift).

---

## 4. Devlog draft

### Pixel Drift: one week, 200+ commits, three AI agents and a theme called SHIFT

*(Illustration anchors: use the press-kit shots named in brackets.)*

**[hero-10-title.png]** Pixel Drift is a pixel drift racer for the browser. You
drive a car made of stacked sprites around five circuits, and each car has one
superpower.

**Day one was a renderer.** The art direction is "voxel-ish but flat": every
prop is a sprite sheet sliced into a stack with a small lift between slices, so
a pine tree at speed reads as a pine tree and costs one draw call.
**[hero-04-coast.png]**

**Day two was a car.** Grip, slip, handbrake, steering lock that tightens as you
slow, skid marks, tyre smoke, brake lights. The drift score fell out of the slip
value — **[hero-09-pearl-orbs.png]** — and once the car felt good the rest of the
week was content.

**Day three was the circuits.** Saltmarsh Coast, Frostbite Pass, Sakura Circuit,
Mirage Mesa, and then the one that ate a day: Interlagos, built from the real
layout down to the Senna S and the lakeside esses. **[hero-05-interlagos-senna-s.png]**
**[hero-06-interlagos-lakeside.png]**

**Day four was the powers.** Pearl Drift, Thunderclap, Tunnel.
**[hero-07-tunnel-aim.png]** **[hero-08-thunderclap.png]** The Tunnel arm-freeze-place
loop is the only power that needed a new UI mode, and it is the one the theme
paragraph is about.

**Day five was the server.** Accounts, per-circuit boards, a replay recorder that
posts lap traces, and an anticheat that walks the trace against the circuit. Then
someone scripted the API and posted a lap that could not have been driven, which
is why day five has a bot gate in it.

**Day six was the ghost.** The map record replays on your screen as a
see-through car, powers and all.

**Day seven was this:** packaging it for itch, testing the zip the way a rater
will (unpack, serve it, load it cold with no server behind it, drive a lap), and
writing the parts down.

**Theme, in the end:** the powers moved onto the Shift keys, because the theme
was SHIFT and Shift is the one key that changes what a car is — grip, speed,
position. The handbrake kept SPACE.

Play the full thing with the boards at **[drift.lucasian.tech](https://drift.lucasian.tech)**.

---

## 5. Submit it, step by step

1. **Account** — `itch.io` → log in (or sign up). Verify the email: an
   unverified account cannot publish a project page.
2. **Join the jam** — open `https://itch.io/jam/game-off-2026` → **Join jam**.
   Doing it before the deadline matters; the submission form closes when the
   jam does (1 Dec, 13:37 PST / 21:37 UTC).
3. **Create the project** — **Dashboard → Create new project**.
   - Title: `Pixel Drift`
   - Classification: **Game**; Kind of project: **HTML**
   - Pricing: **No payments** · Release status: **Released**
   - Tag the theme: **SHIFT**, plus `racing`, `pixel-art`, `drift`
   - Embed options: **Click to play** off is fine; viewport **1280 × 720**;
     "Fullscreen button" **on**; "Mobile friendly" **off** (it needs a keyboard —
     say so in the description).
4. **Upload the build** — **Upload files** → pick
   `pixel-drift-<version>-<sha>.zip` from
   `/home/lucasian/Videos/pixel-drift-promo/itch-build/` → tick
   **"This file will be played in the browser"** → wait for the green
   `index.html` marker (the zip already has `index.html` at its root) → **Save**.
   Rebuild with `node tools/itch-package.mjs` whenever the tree moves.
5. **Paste the description** — §1 of this file into **Description**, then §2 and
   §3 (theme + AI disclosure) under it. Upload four press-kit screenshots and the
   GIF. Save.
6. **Publish** — set visibility **Public** → **Save**. Then open the page, press
   PLAY, and confirm the build runs on itch's own host (this is the one test that
   cannot be done locally).
7. **Submit to the jam** — back on `https://itch.io/jam/game-off-2026` →
   **Submit your project** → choose `Pixel Drift` → paste
   `https://github.com/lucasian-max/pixel-drift` in the repo field → submit.
   The repo must be public and the commit history is the eligibility proof: every
   commit lands between 22 Nov 2026 and submission day, inside the jam window.

**Before you hit publish, three checks:** the zip on itch shows `index.html` at
the root (not inside a folder), PLAY starts a race in the itch iframe, and the
description's controls line says `SPACE` drifts and `SHIFT` fires the power —
the build's own legend says it too.
