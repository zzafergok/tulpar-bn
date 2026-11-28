import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { RedisContainer, type StartedRedisContainer } from '@testcontainers/redis';
import { afterAll, beforeAll } from 'vitest';

let pgContainer: StartedPostgreSqlContainer | undefined;
let redisContainer: StartedRedisContainer | undefined;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  pgContainer = await new PostgreSqlContainer('postgres:16-alpine')
    .withDatabase('tulpar_bn_int')
    .withUsername('postgres')
    .withPassword('postgres')
    .start();

  redisContainer = await new RedisContainer('redis:7-alpine').start();

  process.env.DATABASE_URL = pgContainer.getConnectionUri();
  process.env.REDIS_URL = redisContainer.getConnectionUrl();
  process.env.JWT_ACCESS_SECRET = 'integration-access-secret-min-32-characters';
  process.env.JWT_REFRESH_SECRET = 'integration-refresh-secret-min-32-characters';
});

afterAll(async () => {
  await Promise.all([pgContainer?.stop(), redisContainer?.stop()]);
});
