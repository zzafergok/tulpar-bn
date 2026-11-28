import helmet from '@fastify/helmet';
import type { FastifyInstance } from 'fastify';
import { config } from '@config/index.js';

export async function registerHelmet(app: FastifyInstance): Promise<void> {
  await app.register(helmet, {
    contentSecurityPolicy: config.observability.docsEnabled ? false : undefined,
    crossOriginEmbedderPolicy: false,
  });
}
