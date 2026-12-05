# Pixel Drift on GamePix

Game ID: **13274L**. This is the same game and backend, with GamePix's HTML5
SDK v3 and multiplayer invites. The normal `npm run build` remains the web build.
The [official v3 SDK script](https://integration.gamepix.com/sdk/v3/gamepix.sdk.js)
loads before the game and includes `GamePix.multiplayer`; there is no separate
multiplayer script. The two dashboard checkboxes refer to lifecycle/pause
integration and the room/invite APIs in
[step 8b](https://partners.gamepix.com/sdk/doc/javascript#multiplayer-invites).

## Build and upload

With the repo's Node version, run:

```sh
npm ci
npm run build:gamepix
(cd dist-gamepix && zip -r ../pixel-drift-gamepix.zip index.html assets clips fonts music sprites)
```

The archive has `index.html` at its root and packs the game assets, including
music credits. The separate admin dashboard remains on the web site.
Upload the ZIP under **Build** on [my.gamepix.com](https://my.gamepix.com/).

| Info field | Value |
| --- | --- |
| Orientation | Landscape |
| Desktop friendly | Yes |
| Mobile friendly | No — racing needs a keyboard or gamepad |
| Game engine | Three.js if listed; otherwise HTML5/JavaScript or Other (custom Three.js/WebGL) |
| SDK integration | Yes |
| Multiplayer SDK integration | Yes |

## Backend and preview

- Deploy the matching API. Set its `GAMEPIX_ORIGINS` to the comma-separated
  **exact origins of the game iframe document** in the Testing Toolkit and on
  the live Player (scheme, host and port if present; no path or wildcard).
  This allows both API requests and WebSocket upgrades without replacing the
  existing `CORS_ORIGINS` for other builds. For the production systemd unit,
  set it in a `sprite-drift-api.service` drop-in and restart that service.
- The build uses `https://drift.lucasian.tech` by default for accounts,
  leaderboards, ghosts, recordings and room tickets. Set
  `VITE_GAMEPIX_API_URL` at build time to override the API origin. The socket
  uses `/api/ws` on that origin unless `VITE_GAMEPIX_WS_URL` is set to a full
  WebSocket URL. Both endpoints must reach the same room server; live uses HTTPS/WSS.
- Existing accounts sign in with a Pixel Drift bearer session, not third-party
  cookies. The GamePix build captures native tab session storage before the
  SDK wraps browser storage, so the bearer does not go through SDK storage.
  The existing server-side lap and bot checks remain in place.
- **New accounts** are created on the normal Pixel Drift website, with the same
  Cloudflare Turnstile check. On GamePix, players can race and join rooms as guests
  or sign in with that account to save leaderboard times. The GamePix sign-in
  screen explains this without an outbound link or loading Turnstile. The
  [submission rules](https://partners.gamepix.com/guidelines/submission) allow
  only GamePix and Xsolla SDKs and prohibit external links.
- To preview locally with the real SDK, add `?gpx_inspector=1` to the URL, host a
  room and call `GamePix.multiplayer.inviteLink({ room: 'AB3D' })` in the game
  frame's developer console, using the actual room code. Open the result's
  `url` in a second tab to test a startup invite. To test an invite while the
  game is open, enter the same JSON object in the inspector's **Multiplayer
  join** field and press **Join**. Neither simulation contacts the live GamePix
  social service.
- In the GamePix Testing Toolkit, check a 640×480 iframe, sign in, save a lap,
  then check the leaderboard and ghost. Use the Player's **Invite friends**
  button and open the invite as a guest; verify the room's circuit and that full,
  closed or racing rooms cannot be joined by invite. Return to the room menu and select **Leave**
  to clear the Player's invite state. Also deliver an invite to an already open
  Player and confirm its pause/mute and storage sync behavior.

The SDK handles lightweight preferences via local storage. Neither an ad
placement nor GamePix account linking is required by the
[JavaScript SDK guide](https://partners.gamepix.com/sdk/doc/javascript);
this build does not add either.
