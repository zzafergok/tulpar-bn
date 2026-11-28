import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { requirePermission } from '@core/auth/guards.js';
import { PERMISSIONS } from '@core/auth/rbac.js';
import { CursorPaginationQuerySchema } from '@core/http/pagination.js';
import { createSuccessResponseSchema, ErrorResponseSchema } from '@core/http/response.js';
import type { makeAuditController } from './audit.controller.js';
import { AuditLogResponseSchema } from './audit.schema.js';

export function buildAuditRoutes(controller: ReturnType<typeof makeAuditController>) {
  return async function auditRoutes(app: FastifyInstance): Promise<void> {
    const r = app.withTypeProvider<ZodTypeProvider>();

    r.get(
      '/',
      {
        preHandler: [requirePermission(PERMISSIONS.AUDIT_READ)],
        schema: {
          tags: ['Audit'],
          security: [{ bearerAuth: [] }],
          querystring: CursorPaginationQuerySchema,
          response: {
            200: createSuccessResponseSchema(z.array(AuditLogResponseSchema)),
            403: ErrorResponseSchema,
          },
        },
      },
      (req, reply) => controller.list(req, reply),
    );
  };
}
