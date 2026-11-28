import type { FastifyReply, FastifyRequest } from 'fastify';
import { APP_CONSTANTS } from '@config/constants.js';
import { redis } from '@core/cache/redis.js';
import { ERROR_CODES } from '@core/errors/error-codes.js';
import { ConflictError } from '@core/errors/http-errors.js';

interface StoredIdempotencyRecord {
  statusCode: number;
  body: unknown;
}

export function idempotencyPreHandler(ttlSeconds = 86_400) {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const rawKey = request.headers[APP_CONSTANTS.IDEMPOTENCY_KEY_HEADER];
    const key = Array.isArray(rawKey) ? rawKey[0] : rawKey;
    if (!key) return;

    const redisKey = `tulpar:idempotency:${request.method}:${request.routeOptions.url}:${key}`;
    const existing = await redis.get(redisKey);

    if (existing) {
      if (existing === '__IN_FLIGHT__') {
        throw new ConflictError(
          ERROR_CODES.IDEMPOTENCY_CONFLICT,
          'Duplicate request with the same Idempotency-Key is currently processing',
        );
      }
      const parsed = JSON.parse(existing) as StoredIdempotencyRecord;
      reply.header('x-idempotent-replay', 'true');
      reply.status(parsed.statusCode).send(parsed.body);
      return;
    }

    await redis.set(redisKey, '__IN_FLIGHT__', 'EX', 60);
    (request as FastifyRequest & { idempotencyRedisKey?: string; idempotencyTtl?: number }).idempotencyRedisKey = redisKey;
    (request as FastifyRequest & { idempotencyTtl?: number }).idempotencyTtl = ttlSeconds;
  };
}

export async function saveIdempotencyResult(
  request: FastifyRequest,
  statusCode: number,
  body: unknown,
): Promise<void> {
  const reqWithKey = request as FastifyRequest & {
    idempotencyRedisKey?: string;
    idempotencyTtl?: number;
  };
  if (!reqWithKey.idempotencyRedisKey) return;

  const payload: StoredIdempotencyRecord = { statusCode, body };
  await redis.set(
    reqWithKey.idempotencyRedisKey,
    JSON.stringify(payload),
    'EX',
    reqWithKey.idempotencyTtl ?? 86_400,
  );
}
