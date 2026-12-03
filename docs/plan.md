# Pixel Drift — work plan

Cadence per block: design note → implement in slices (one commit each) → verify three
states (parked / mid-corner / at speed) → failure cases → tests → docs.

## Done

- **Map detail pass** — town shifted into the infield, forested outside, kerbs,
  start gantry, sponsor boards down the main straight, turn boards at the sharp
  corners.
- **Block 3 — audio** — engine synth with gear bands, tyre squeal from slip,
  kerb rattle, gravel rumble, impact thud, and a chip loop ducked under the
  engine.
- **Accounts + leaderboard** — sign in, one best lap per player, top 10 board on
  the title screen and in the API.
- **Leaderboard + local services** — one best lap per player, top 10 board,
  and systemd services for the API and web server.

## Active

- **Block 5 — multiplayer rooms** — restored shared room links, authenticated
  names, eight server-owned slots, 20 Hz WebSocket state, interpolated remote
  cars, synchronized countdown, validated first-to-3 finish and rematch.
  Room laps remain separate from the solo leaderboard. Vite and production
  upgrade proxies, full-room handling and reconnect are covered by tests and
  two-Firefox sandbox verification. Design: [multiplayer.md](multiplayer.md).

## Next

- Replays from the recorded lap traces.
- More leaderboard filtering/lap history.

## Known gaps

- The nest host that used to serve `api.lucasian.tech` is unreachable; the game
  now uses the local API. `SPRITE_API` points a dev server elsewhere.
