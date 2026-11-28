import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { requirePermission } from '@core/auth/guards.js';
import { PERMISSIONS } from '@core/auth/rbac.js';
import { CursorPaginationQuerySchema } from '@core/http/pagination.js';
import { createSuccessResponseSchema, ErrorResponseSchema } from '@core/http/response.js';
import type { makeUsersController } from './users.controller.js';
import {
  CreateUserInputSchema,
  UpdateUserInputSchema,
  UserIdParamsSchema,
  UserResponseSchema,
} from './users.schema.js';

export function buildUsersRoutes(controller: ReturnType<typeof makeUsersController>) {
  return async function usersRoutes(app: FastifyInstance): Promise<void> {
    const r = app.withTypeProvider<ZodTypeProvider>();

    r.get(
      '/',
      {
        preHandler: [requirePermission(PERMISSIONS.USERS_READ)],
        schema: {
          tags: ['Users'],
          security: [{ bearerAuth: [] }],
          querystring: CursorPaginationQuerySchema,
          response: {
            200: createSuccessResponseSchema(z.array(UserResponseSchema)),
            401: ErrorResponseSchema,
            403: ErrorResponseSchema,
          },
        },
      },
      (req, reply) => controller.list(req, reply),
    );

    r.get(
      '/:id',
      {
        preHandler: [requirePermission(PERMISSIONS.USERS_READ)],
        schema: {
          tags: ['Users'],
          security: [{ bearerAuth: [] }],
          params: UserIdParamsSchema,
          response: {
            200: createSuccessResponseSchema(UserResponseSchema),
            404: ErrorResponseSchema,
          },
        },
      },
      (req, reply) => controller.getById(req, reply),
    );

    r.post(
      '/',
      {
        preHandler: [requirePermission(PERMISSIONS.USERS_WRITE)],
        schema: {
          tags: ['Users'],
          security: [{ bearerAuth: [] }],
          body: CreateUserInputSchema,
          response: {
            201: createSuccessResponseSchema(UserResponseSchema),
            409: ErrorResponseSchema,
          },
        },
      },
      (req, reply) => controller.create(req, reply),
    );

    r.patch(
      '/:id',
      {
        preHandler: [requirePermission(PERMISSIONS.USERS_WRITE)],
        schema: {
          tags: ['Users'],
          security: [{ bearerAuth: [] }],
          params: UserIdParamsSchema,
          body: UpdateUserInputSchema,
          response: {
            200: createSuccessResponseSchema(UserResponseSchema),
            404: ErrorResponseSchema,
          },
        },
      },
      (req, reply) => controller.update(req, reply),
    );

    r.delete(
      '/:id',
      {
        preHandler: [requirePermission(PERMISSIONS.USERS_DELETE)],
        schema: {
          tags: ['Users'],
          security: [{ bearerAuth: [] }],
          params: UserIdParamsSchema,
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
