import swagger from '@fastify/swagger';
import scalarApiReference from '@scalar/fastify-api-reference';
import type { FastifyInstance } from 'fastify';
import { jsonSchemaTransform } from 'fastify-type-provider-zod';
import { config } from '@config/index.js';

export async function registerSwaggerPlugin(app: FastifyInstance): Promise<void> {
  if (!config.observability.docsEnabled) {
    return;
  }

  await app.register(swagger, {
    openapi: {
      info: {
        title: `${config.app.name} API`,
        description: 'TULPAR-BN Modular Monolith REST API',
        version: '1.0.0',
      },
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    },
    transform: jsonSchemaTransform,
  });

  await app.register(scalarApiReference, {
    routePrefix: '/docs',
  });
}
