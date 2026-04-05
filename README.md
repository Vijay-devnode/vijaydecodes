# Sketchboard Next

Production-ready Next.js app with two routes:

- `/`: Sketchboard canvas
- `/roadmap`: Interactive roadmap canvas

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run start
```

`npm run start` uses the standalone server output (`node .next/standalone/server.js`).
If you need classic Next runtime for debugging, use `npm run start:next`.

If you hit stale chunk/module errors during local development, run:

```bash
npm run clean
npm run rebuild
```

## Operational endpoints

- `GET /api/health` returns JSON health status for uptime probes.
- `HEAD /api/health` returns status-only response for lightweight probes.

## Production notes

- `next.config.mjs` enables:
  - strict mode
  - response compression
  - security headers
  - immutable cache headers for `/_next/static/*`
  - redirect from `/readmap` to `/roadmap`
- Standalone output is enabled for containerized deployment (`.next/standalone`).
- Node.js `>=18.18.0` is required (`package.json` `engines` field).

## Environment

Copy values from `.env.example` as needed.
