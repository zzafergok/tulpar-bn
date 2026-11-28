import { Redis } from 'ioredis';
import { config } from '@config/index.js';
import { logger } from '@core/logger/logger.js';

export const redis = new Redis(config.redis.url, {
  maxRetriesPerRequest: null,
  lazyConnect: true,
  enableReadyCheck: true,
});

redis.on('error', (err) => {
  if (!config.isTest) {
    logger.error({ err }, 'Redis client error');
  }
});

export async function pingRedis(): Promise<boolean> {
  if (redis.status === 'wait') {
    await redis.connect();
  }
  const res = await redis.ping();
  return res === 'PONG';
}

export async function closeRedis(): Promise<void> {
  if (redis.status !== 'end' && redis.status !== 'wait') {
    await redis.quit();
  } else {
    redis.disconnect();
  }
}
