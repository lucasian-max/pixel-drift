# Multiplayer rooms

Casual same-circuit racing. A room is a four-character code in the URL
(`?room=FNXZ&map=alpine`); the title screen shows it so the link could be shared,
and the map beside it is the circuit the room races on. The same code can be
typed into the title's JOIN box: HOST and JOIN end in the same room state, and a
valid code nobody holds opens the room on first join, as it always has.

## Topology

```
browser ──HTTP /api/rooms──►  local API (node, 127.0.0.1:8790)
browser ──WS  /api/ws?room&map──►  local API       lobby + poses + laps
```

- Vite proxies `/api` (including the WebSocket upgrade) to the API.
- The API and web server run as `sprite-drift-api` / `sprite-drift-web`
  systemd user services; the production web server is `deploy/serve.mjs`, which proxies HTTP and WS.
- Rooms live in memory for two hours after the last client leaves. No database.
- Two racers per room. A third joiner is a full room: the upgrade closes 4005.
- Any valid code creates a room on first join, so a shared URL is enough. The
  link names its circuit (`?room=FNXZ&map=alpine`) and the upgrade carries the
  same map, so a room reopened from the link comes back on the same track.
- Every circuit the game ships can host a room. The server checks the name
  against its own track-data list on create, on upgrade and on a switch.
- The room's circuit is the room's, and it can move between races: either racer
  picks a circuit card on the title, the server changes the room and tells every
  socket, and every client rebuilds on the new circuit. Mid-race the switch is
  refused; a finished race opens back up as a lobby on the new circuit, with the
  old circuit's results left behind. A joiner after the switch lands on the new
  circuit, because the room's map is what the upgrade and welcome carry.

## Protocol

Client → server:

| Message | Fields | When |
| --- | --- | --- |
| `start` | — | START is pressed; starts the room countdown |
| `state` | `x, z, h, sp, u` | 20 Hz while racing |
| `lap` | `ms, lap` | once per crossing |
| `reset` | — | R: restart this car, or the room after a finish |
| `map` | `map` | a circuit card is picked on the title; lobby only |

`u` in a state is ignored. The server computes lap progress from the reported
`x,z` against its own centreline, so a modified client cannot fake progress by
sending a rising `u` while parked.

Server → client:

| Message | Fields |
| --- | --- |
| `welcome` | `id, name, slot, room, count, cap, racers[], best, finished, winner, startIn, racing, laps` |
| `start` | `ms` (3600) |
| `states` | `racers[]` (`id, name, slot, place, x, z, h, sp, u, lap, best`), `count, cap, best, finished, winner, laps` |
| `lap` | `id, name, ms, valid, reason, lap, best, bestLap` |
| `finish` | `winner, standings[], laps` |
| `rematch` | `laps` |
| `map` | `map`: the circuit the room moved to |
| `left` | `id, name, count` |

The server broadcasts one aggregate `states` frame at 20 Hz. Remote cars are
smoothed on the client (`1 - exp(-11 dt)`), so a 50 ms gap reads as motion, not
teleporting.

## Room HUD

The race's HUD keeps its corners for the race:

- The room label (code, how many are racing, your place) docks in the left
  column under the lap block, not across the top of the screen.
- The PB chip — a solo instrument, and a dash without a personal best — is not
  drawn in a room at all. BEST stays in the lap block; the bar that names your
  board time is solo's.
- The minimap marks every other car on the same outline as a small cream ring
  (your own car keeps the red wedge), from the same smoothed pose the remote
  car is drawn at. Solo draws no rings.
- The lobby is the menu, not an overlay on it. A `?room=` link adds one ROOM
  section to the title column, between CAR's VIEW CAR link and START. The label
  sits on the left and the head count (`1/2`, then `2/2`) ends on the column's
  right edge. Below it, the room code sits inside the same four-place box JOIN
  uses, in the circuit value green; the box ends on that same right edge.
  `CONNECTING…` or `ROOM FULL` sits beside the box when needed. The room's box
  is read-only: title keys still control the room, including START and circuits.
- A room's title also drops the solo leaderboard panel (the header, the circuit
  subtitle and the top-10 rows): online, the title carries the room and the
  shared race, not the solo competition. The `ALL MAPS · L` chip that opens the
  boards stays, as do the car selector and START.
- The map selector is the same five cards, online as in solo; in a room the card
  that is lit is the room's circuit, and picking another one moves the room.
  Cards, arrows and the 1-5 keys all go through that one pick.

## Host and join

The solo title has two explicit doors: HOST beside PLAY, and JOIN beside the
four-place code box. PLAY, the solo board panel and PB chip keep their behavior.

- **HOST** picks four characters from the room alphabet and calls the same
  `joinRoom(code)` as typed entry. Both navigate to `?room=CODE&map=...` with the
  selected circuit; `Net.open()` then makes the authenticated `/api/rooms`
  request and offers its single-use ticket to the WebSocket upgrade. Hosting
  needs no separate preliminary create request. A valid unused code opens a
  room on first join, as shared links always have.
- **JOIN** gives the box the keys on click or Tab. Only the room alphabet
  enters it (`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`, no I/O/0/1, four places,
  `src/roomCode.ts`); lowercase becomes uppercase. Backspace takes one back,
  Enter joins a full code, and Escape clears the entry and lets go. The next
  empty place blinks while focused. An empty field holds no key of its own:
  the title's existing shortcuts still work.
- **In the room**, the same box holds the full code for either racer to share,
  along with the browser's unchanged `?room=CODE&map=...` link. ROOM keeps its
  count and status, START starts the shared countdown, and every circuit card
  still asks the room to switch maps. A typed code and an existing shared link
  take the same ticketed path; the room's authoritative map still wins.

The borrowed pattern is an explicit create/join choice and a persistent lobby
invitation: [skribbl](https://skribbl.io/) exposes Create Private Room and an
invite link; [Gartic Phone](https://play.google.com/store/apps/details?id=com.gartic.garticphone)
describes creating a room and sharing a link or QR code;
[Jackbox](https://www.jackboxgames.com/how-to-play) displays the host's code for
players to enter; [Kart Bros](https://kartbros.io/) calls its online choices Host
or Join; [Mario Kart World](https://en-americas-support.nintendo.com/app/answers/detail/a_id/68610)
separates Create Room and Search by Room ID. Pixel Drift keeps its own pixel
labels, four places, value color and right edge, with no extra invitation copy.

## Car contact

Remote cars are bodies. After every physics step in a room the local car is
pushed back out of each remote car's circle (3.4 m centre distance, 1.7 m per
car, enough for two abreast) and the closing speed bounces off it the way a
barrier answers, with the same impact sound a wall gives. The pose used is the
interpolated one the remote car is drawn at, so the contact matches what you
see. Solo never passes any body to this, so solo physics are untouched.

## Race flow

1. A player presses PLAY/START. The first `start` sets a 3.6 s countdown and
   broadcasts `start` to every socket; all clients reset to the grid and run
   the same countdown.
2. Each client simulates its own car and sends a 20 Hz pose. The server tracks
   slots, places, the authoritative lap count, best laps and finish.
3. The first racer to three **valid** laps sets `finished`; everyone sees
   `finish` and the results card.
4. Any player presses R to reset; after a finish this rematches the room for
   everyone (reset to the grid, new countdown).

A late joiner gets `startIn`/`racing` in `welcome` and syncs to the countdown
or starts immediately if the race is already underway.

## Anti-cheat

Lap validation has two layers:

**Route (server):**

1. Every 20 Hz pose is checked against the room circuit centreline. More than 0.6 s
   outside road + kerb marks the lap `off_track`.
2. A pose that jumps more than 12 units at an impossible speed marks the lap
   `dirty` (teleport / cut).
3. Signed progress accumulates from server-derived `u` deltas; wrap-around counts forward, jumps over
   0.08 invalidate the lap. A lap needs ≥ 0.85.
4. `ms` must be 12 s–10 min; a valid event increments the server's own lap
   count, so the client's lap number can never skip or declare a finish.
5. The state's `lap` field is ignored; a client cannot declare itself finished.

Invalid laps broadcast `valid:false` with `reason` (`off_track`,
`invalid_progress`, `invalid_time`) and reset the progress window.

**Global leaderboard (HTTP):**

`POST /api/times` requires a 5 Hz trace. The server rejects (`400 invalid_lap`)
if any sample leaves the corridor, the implied speed is impossible, the trace
does not span the claimed `ms`, or progress does not cover the circuit. Missing
traces are rejected.

**Client feedback:**

The game records its own off-road time and furthest distance, refuses to
submit dirty laps, and shows `OFF TRACK — LAP WON'T COUNT` and
`LAP NOT COUNTED — OFF TRACK`.

## Failure cases

- **API down:** socket closes, the HUD chip turns red, the client keeps racing
  solo and retries every 1.8 s. The leaderboard shows `OFFLINE`.
- **Room full:** the upgrade handler closes with code 4005. The chip shows
  `ROOM FULL`; automatic retries stop. Reload after a slot becomes free.
- **Invalid room code:** the client keeps retrying with `CONNECTING…`; use the
  four-character alphabet (no `I/O/0/1`). The title's JOIN box cannot take a
  character off that alphabet, so a mistyped code never leaves the menu.
- **Duplicate tab:** each connection gets its own id and grid slot.
- **Tab hidden:** the socket stays open but the render loop pauses; the last
  pose freezes for others and resumes on focus.
- **Reset (R):** the local car returns to its grid slot and the server resets
  that car's progress. After a finish it rematches everyone.

## Why not server-authoritative physics

The car is a 120 Hz arcade model tuned for feel, not determinism. Simulating it
twice (client for feel, server for truth) would require reconciling drift and
steering latency with no gain for a casual room. The server owns the roster,
grid, countdown, authoritative lap count and route checks; clients own their
own car pose. A determined attacker can still fabricate an on-road trace
through the HTTP API; the route checks stop shortcut driving and ordinary
modified clients, not a bespoke replay forgery.

## Accounts, maps and deployment

`POST /api/rooms` accepts `{room?, map?}` and creates or finds a room. `map` is
any id in `server/track-data.json` (coast, alpine, sakura, mesa, interlagos); a
name off that list is `400 invalid_room`, on the HTTP create and on the WS
upgrade alike. The first creation sets the circuit; welcome carries the
authoritative map, and clients redirect a mismatched shared link. A `map`
message from a racer moves the room between races (see the protocol); the
broadcast is what clients act on, so the picker's own page turns with everyone
else's.
`GET /api/rooms?room=CODE` exposes the roster, slots, countdown, laps and frozen
finish standings.

The existing HTTP request wrapper and API base are exported from `src/account.ts`
so room joins carry the same cookie/bearer sessions as accounts. Joining returns
a room-bound, single-use ticket valid for 30 seconds. The browser offers that
ticket to `/api/ws?room=CODE&ticket=...`; account session tokens stay out of URLs.
Names come from the account, with guest names available without sign-in.

Embeds use the same absolute API base as accounts. Both HTTP CORS and WS Origin
checks use `CORS_ORIGINS`; the production service includes itch and the GitHub
Pages mirror. Vite and the production static server both forward upgrades.

Room races never write to the solo Store or submit HTTP laps, and do not overwrite
local solo bests. Current solo trace, input-proof and drift validation stay intact.
The room validator reads the current track-data.json for its selected circuit,
checks server elapsed time as well as the claimed clock, and recognizes bounded
wormhole placements with the existing cooldown. State frames also carry car
variant and elevation. Physics, car stats, powers and circuit geometry are unchanged.

Standings preserve race order, including racers without a best lap. Joining a
finished room opens its results. MENU returns to the title without rematching;
START there, or R on the results, starts a room rematch. Reconnect creates a new
racer and resets that racer's progress. An API restart loses the in-memory room;
clients retry and recreate it. Empty-room expiry starts at the last departure.

## Verification

Run `npm test` and `npm run build`. `server/rooms.test.mjs` covers roster, slots,
the two seats and the third-joiner 4005, every circuit opening a room, a lap
judged on that room's own circuit, an off-list map name, a room's circuit moving
between races (and a joiner landing on the new one), the mid-race refusal,
countdown, late joins,
route/time validation, reset, finish, tickets and expiry.
`scripts/room-code.check.mjs` holds the host/join alphabet to the server's
(character for character) and covers what may be typed, how long the field gets,
Backspace, when a code is joinable, and hosting's generator at every alphabet
position and both random-number boundaries.
`server/rooms-api.test.mjs` exercises bearer identity, allowed and refused origins,
HTTP roster reads, a non-coast room through create and upgrade, an off-list map,
state frames, full-room 4005, ticket replay and the production HTTP/WebSocket
proxy.

Sandbox proof used two separate Selenium Firefox profiles with software rendering
on Xvfb. Both accounts joined a shared link, drove with synthetic keys and received
live states and the same finish. A temporary browser-only centreline replay drove
three full laps through unchanged room validation. No test cheats were committed.
The four required screenshots and the machine-readable roster/frame/finish
evidence are delivered under work/. Full-room retry suppression,
rematch, reconnect and an actual API shutdown/restart were also exercised.


Host/join browser proof uses two separate headless Selenium Firefox profiles.
`tmp/multiplayer-shots/host-join/` holds the solo doors, half-typed focused JOIN
box, host room at `1/2`, and shared room at `2/2`. The second client enters the
code with keyboard events; the room code is not put in its URL by the test.
