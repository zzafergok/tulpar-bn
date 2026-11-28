import rateLimit from '@fastify/rate-limit';
import type { FastifyInstance } from 'fastify';
import { config } from '@config/index.js';
import { redis } from '@core/cache/redis.js';
import { ERROR_CODES } from '@core/errors/error-codes.js';

export async function registerRateLimit(app: FastifyInstance): Promise<void> {
  const useRedisStore = !config.isTest && redis.status === 'ready';

  await app.register(rateLimit, {
    global: true,
    max: config.security.rateLimit.globalMax,
    timeWindow: config.security.rateLimit.globalWindowMs,
    ...(useRedisStore ? { redis } : {}),
    errorResponseBuilder: (_req, context) => ({
      success: false,
      error: {
        code: ERROR_CODES.TOO_MANY_REQUESTS,
        message: `Rate limit exceeded. Retry in ${Math.ceil(context.ttl / 1000)}s.`,
      },
    }),
  });
}

export const authRateLimitConfig = {
  max: config.security.rateLimit.authMax,
  timeWindow: config.security.rateLimit.authWindowMs,
};
