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
