import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { requirePermission } from '@core/auth/guards.js';
import { PERMISSIONS } from '@core/auth/rbac.js';
import { CursorPaginationQuerySchema } from '@core/http/pagination.js';
import { createSuccessResponseSchema, ErrorResponseSchema } from '@core/http/response.js';
import type { makeNotificationsController } from './notifications.controller.js';
import {
  CreateNotificationInputSchema,
  NotificationIdParamsSchema,
  NotificationResponseSchema,
} from './notifications.schema.js';

export function buildNotificationsRoutes(
  controller: ReturnType<typeof makeNotificationsController>,
) {
  return async function notificationsRoutes(app: FastifyInstance): Promise<void> {
    const r = app.withTypeProvider<ZodTypeProvider>();

    r.get(
      '/',
      {
        preHandler: [requirePermission(PERMISSIONS.NOTIFICATIONS_READ)],
        schema: {
          tags: ['Notifications'],
          security: [{ bearerAuth: [] }],
          querystring: CursorPaginationQuerySchema,
          response: {
            200: createSuccessResponseSchema(z.array(NotificationResponseSchema)),
          },
        },
      },
      (req, reply) => controller.listMine(req, reply),
    );

    r.post(
      '/',
      {
        preHandler: [requirePermission(PERMISSIONS.NOTIFICATIONS_WRITE)],
        schema: {
          tags: ['Notifications'],
          security: [{ bearerAuth: [] }],
          body: CreateNotificationInputSchema,
          response: {
            201: createSuccessResponseSchema(NotificationResponseSchema),
          },
        },
      },
      (req, reply) => controller.send(req, reply),
    );

    r.patch(
      '/:id/read',
      {
        preHandler: [requirePermission(PERMISSIONS.NOTIFICATIONS_READ)],
        schema: {
          tags: ['Notifications'],
          security: [{ bearerAuth: [] }],
          params: NotificationIdParamsSchema,
          response: {
            200: createSuccessResponseSchema(NotificationResponseSchema),
            404: ErrorResponseSchema,
          },
        },
      },
      (req, reply) => controller.markRead(req, reply),
    );
  };
}
