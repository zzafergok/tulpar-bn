import Fastify, { type FastifyBaseLogger, type FastifyInstance } from 'fastify';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import { APP_CONSTANTS } from '@config/constants.js';
import { globalErrorHandler } from '@core/errors/error-handler.js';
import { logger } from '@core/logger/logger.js';
import { registerPlugins } from '@plugins/index.js';
import { buildContainer } from './container.js';
import { registerRoutes } from './routes.js';

export async function buildApp(): Promise<FastifyInstance> {
  const app: FastifyInstance = Fastify({
    loggerInstance: logger as unknown as FastifyBaseLogger,
    bodyLimit: APP_CONSTANTS.BODY_LIMIT_BYTES,
    disableRequestLogging: true,
    trustProxy: true,
  });

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  app.setErrorHandler(globalErrorHandler);

  // Preserve raw body buffer for HMAC webhook signature verification
  app.addHook('preParsing', async (request, _reply, payload) => {
    if (!request.headers['x-webhook-signature']) {
      return payload;
    }
    const chunks: Buffer[] = [];
    for await (const chunk of payload) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    const raw = Buffer.concat(chunks);
    request.rawBody = raw;
    const { Readable } = await import('node:stream');
    return Readable.from(raw);
  });

  const container = buildContainer();
  await registerPlugins(app);
  await registerRoutes(app, container);

  return app;
}
