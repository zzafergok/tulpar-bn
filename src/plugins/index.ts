import type { FastifyInstance } from 'fastify';
import { registerRequestLogger } from '@core/logger/request-logger.js';
import { registerMetrics } from '@core/observability/metrics.js';
import { registerHealthRoutes } from '@core/observability/health.js';
import { registerCors } from '@core/security/cors.js';
import { registerHelmet } from '@core/security/helmet.js';
import { registerRateLimit } from '@core/security/rate-limit.js';
import { registerAuthPlugin } from './auth.js';
import { registerRequestIdPlugin } from './request-id.js';
import { registerSwaggerPlugin } from './swagger.js';

export async function registerPlugins(app: FastifyInstance): Promise<void> {
  await registerRequestIdPlugin(app);
  await registerHelmet(app);
  await registerCors(app);
  await registerRateLimit(app);
  await registerSwaggerPlugin(app);
  await registerAuthPlugin(app);
  registerRequestLogger(app);
  await registerMetrics(app);
  await registerHealthRoutes(app);
}
