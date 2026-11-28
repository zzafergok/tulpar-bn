# Incident Response Runbook

## Triage

1. Check `/health/ready` and `/metrics` for PostgreSQL, Redis, or elevated 5xx rates.
2. Search structured Pino JSON logs by `requestId` (`x-request-id` header).
3. Inspect BullMQ dead-letter / failed queues in Redis if background jobs are backing up.

## Common Mitigations

- **Database latency / pool exhaustion:** Check `DB_POOL_MAX` and slow queries exceeding `DB_STATEMENT_TIMEOUT_MS`.
- **Redis outage:** Rate-limiter and cache fail cleanly or return `503` on readiness probe until Redis recovers.
- **Suspected token compromise:** Rotate `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` or revoke user refresh token families in `refresh_tokens`.
