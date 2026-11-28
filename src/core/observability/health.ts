import type { FastifyInstance } from 'fastify';
import { pingRedis } from '@core/cache/redis.js';
import { pingDatabase } from '@core/database/client.js';

export async function registerHealthRoutes(app: FastifyInstance): Promise<void> {
  app.get('/health/live', { schema: { hide: true } }, async () => ({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  }));

  app.get('/health/ready', { schema: { hide: true } }, async (_request, reply) => {
    const [dbOk, redisOk] = await Promise.all([
      pingDatabase().catch(() => false),
      pingRedis().catch(() => false),
    ]);

    const ready = dbOk && redisOk;
    return reply.status(ready ? 200 : 503).send({
      status: ready ? 'ready' : 'not_ready',
      checks: {
        postgres: dbOk ? 'up' : 'down',
        redis: redisOk ? 'up' : 'down',
      },
      timestamp: new Date().toISOString(),
    });
  });
}
