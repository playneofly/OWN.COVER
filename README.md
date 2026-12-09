# OWN

OWN is a bilingual (Persian/English), mobile-first personal network command center.

## Cloudflare architecture

- Cloudflare Worker: `own-cover`
- D1 database: `own-main-db`
- D1 binding: `DB`
- Worker entry point: `worker/index.js`

## Database migrations

Apply migrations to the production D1 database:

```bash
npx wrangler d1 migrations apply own-main-db --remote
```

The GitHub-connected Worker deployment uses `wrangler.toml` to configure the Worker and its D1 binding.

## Initial API routes

- `GET /` — health check
- `GET /api/health` — health check and D1 connectivity
- `GET /api/public/summary` — public counts
- `GET /api/public/people` — public people only
- `GET /api/public/groups` — public groups only
- `GET /api/public/network` — public nodes and public connections only
- `GET /api/public/activity` — public activity only

All write endpoints and private data access remain disabled until owner authentication and server-side authorization are implemented. Never place private notes or credentials in public tables or client-side code.
