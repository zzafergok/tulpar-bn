# Deploy Runbook

## Pre-Deploy Checklist
1. Ensure CI checks (`pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:int`, `pnpm build`) are green.
2. Verify all required secrets are configured (`DATABASE_URL`, `REDIS_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CORS_ORIGINS`).
3. Run database migrations before starting new application instances:
   ```bash
   pnpm db:migrate
   ```

## Targets

### 1. Docker / DigitalOcean App Platform / Custom VPS
- API process: `node dist/main.js` (exposes port `3001`, `/health/live`, `/health/ready`).
- Worker process: `node dist/worker.js` (BullMQ consumers + transactional outbox publisher).
- App spec template: `.do/app.yaml` (DigitalOcean App Platform) and `docker/Dockerfile`.

### 2. Vercel (Serverless HTTP API)
- `vercel.json` builds via `pnpm build` and rewrites traffic to `api/index.js` -> `dist/serverless.js`.
- Run migrations from CI (`pnpm db:migrate`) and host `dist/worker.js` separately if background jobs/outbox are used.

## Rollback
1. Roll back the container image tag or Vercel deployment to the previous known-good release.
2. Only run down-migrations if backward-incompatible schema changes were introduced.
