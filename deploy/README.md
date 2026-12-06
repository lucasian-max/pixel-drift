# Pixel Drift web deploy

The live site (drift.lucasian.tech, via the Cloudflare tunnel -> 127.0.0.1:5180)
is served from the **built** bundle by `deploy/serve.mjs` — a dependency-free
Node static server that proxies `/api/*` to the local `sprite-drift-api`
(127.0.0.1:8790). The unit is `deploy/sprite-drift-web.service`.

## Deploying a change

Every deploy needs a fresh build **before** the restart:

```sh
cd /home/lucasian/Work/sprite-drift
npm run build            # tsc gate + vite build -> dist/
systemctl --user restart sprite-drift-web.service
```

`dist/` is never committed; it is rebuilt on the box. The unit serves whatever
`dist/` currently holds.

## Rollback to the dev-server unit

The previous unit (Vite dev server, pre-production-serving) is kept at
`~/.config/systemd/user/sprite-drift-web.service.devserver`:

```sh
cp ~/.config/systemd/user/sprite-drift-web.service.devserver \
   ~/.config/systemd/user/sprite-drift-web.service
systemctl --user daemon-reload
systemctl --user restart sprite-drift-web.service
```

## Local verification before a swap

```sh
npx vite build --outDir /home/lucasian/tmp/pd-build --emptyOutDir
PORT=5412 DIST=/home/lucasian/tmp/pd-build node deploy/serve.mjs
# then headless-check all 5 maps on http://127.0.0.1:5412/
```

## Self-hosting the Admin Data Panel (`admin-drift.lucasian.tech`)

The Admin Data Panel (`public/dashboard.html`, copied to `dist/dashboard.html` on build)
is served from the same `dist/` bundle and talks to the same `sprite-drift-api` on
`127.0.0.1:8790`. Admin access is linked to the `lucasian` account via
`SPRITE_ADMINS=lucasian` in `deploy/sprite-drift-api.service` (or `server/data/admins.json`).

Two hosting options (pick whichever matches your ingress):

1. **Caddy on `node1`** (recommended for the Cloudflare → `node1` setup):
   add the site block in `deploy/admin-caddy.snippet`, point DNS for
   `admin-drift.lucasian.tech` to `node1`, and reload Caddy.
2. **Systemd + Cloudflare Tunnel** (`deploy/sprite-drift-admin.service`):
   ```sh
   cp deploy/sprite-drift-admin.service ~/.config/systemd/user/
   cp deploy/sprite-drift-api.service ~/.config/systemd/user/
   systemctl --user daemon-reload
   systemctl --user enable --now sprite-drift-admin.service
   systemctl --user restart sprite-drift-api.service
   ```
   Then add a Cloudflare Tunnel public hostname `admin-drift.lucasian.tech` -> `http://127.0.0.1:5181`.

