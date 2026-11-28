import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { requirePermission } from '@core/auth/guards.js';
import { PERMISSIONS } from '@core/auth/rbac.js';
import { createSuccessResponseSchema, ErrorResponseSchema } from '@core/http/response.js';
import type { makeFilesController } from './files.controller.js';
import {
  FileIdParamsSchema,
  FileResponseSchema,
  PresignedFileResponseSchema,
  RequestUploadUrlInputSchema,
} from './files.schema.js';

export function buildFilesRoutes(controller: ReturnType<typeof makeFilesController>) {
  return async function filesRoutes(app: FastifyInstance): Promise<void> {
    const r = app.withTypeProvider<ZodTypeProvider>();

    r.post(
      '/presign',
      {
        preHandler: [requirePermission(PERMISSIONS.FILES_WRITE)],
        schema: {
          tags: ['Files'],
          security: [{ bearerAuth: [] }],
          body: RequestUploadUrlInputSchema,
          response: {
            201: createSuccessResponseSchema(PresignedFileResponseSchema),
          },
        },
      },
      (req, reply) => controller.requestUpload(req, reply),
    );

    r.get(
      '/:id',
      {
        preHandler: [requirePermission(PERMISSIONS.FILES_READ)],
        schema: {
          tags: ['Files'],
          security: [{ bearerAuth: [] }],
          params: FileIdParamsSchema,
          response: {
            200: createSuccessResponseSchema(FileResponseSchema),
            404: ErrorResponseSchema,
          },
        },
      },
      (req, reply) => controller.getById(req, reply),
    );

    r.delete(
      '/:id',
      {
        preHandler: [requirePermission(PERMISSIONS.FILES_WRITE)],
        schema: {
          tags: ['Files'],
          security: [{ bearerAuth: [] }],
          params: FileIdParamsSchema,
          response: {
            200: createSuccessResponseSchema(z.object({ deleted: z.boolean() })),
            404: ErrorResponseSchema,
          },
        },
      },
      (req, reply) => controller.remove(req, reply),
    );
  };
}
