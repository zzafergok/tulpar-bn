import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { requireAuth } from '@core/auth/guards.js';
import { createSuccessResponseSchema, ErrorResponseSchema } from '@core/http/response.js';
import { authRateLimitConfig } from '@core/security/rate-limit.js';
import { UserResponseSchema } from '@modules/users';
import type { makeAuthController } from './auth.controller.js';
import {
  AuthSessionResponseSchema,
  AuthTokensSchema,
  LoginInputSchema,
  LogoutInputSchema,
  RefreshInputSchema,
  RegisterInputSchema,
} from './auth.schema.js';

export function buildAuthRoutes(controller: ReturnType<typeof makeAuthController>) {
  return async function authRoutes(app: FastifyInstance): Promise<void> {
    const r = app.withTypeProvider<ZodTypeProvider>();

    r.post(
      '/register',
      {
        config: { rateLimit: authRateLimitConfig },
        schema: {
          tags: ['Auth'],
          body: RegisterInputSchema,
          response: {
            201: createSuccessResponseSchema(AuthSessionResponseSchema),
            409: ErrorResponseSchema,
          },
        },
      },
      (req, reply) => controller.register(req, reply),
    );

    r.post(
      '/login',
      {
        config: { rateLimit: authRateLimitConfig },
        schema: {
          tags: ['Auth'],
          body: LoginInputSchema,
          response: {
            200: createSuccessResponseSchema(AuthSessionResponseSchema),
            401: ErrorResponseSchema,
          },
        },
      },
      (req, reply) => controller.login(req, reply),
    );

    r.post(
      '/refresh',
      {
        config: { rateLimit: authRateLimitConfig },
        schema: {
          tags: ['Auth'],
          body: RefreshInputSchema,
          response: {
            200: createSuccessResponseSchema(z.object({ tokens: AuthTokensSchema })),
            401: ErrorResponseSchema,
          },
        },
      },
      (req, reply) => controller.refresh(req, reply),
    );

    r.post(
      '/logout',
      {
        schema: {
          tags: ['Auth'],
          body: LogoutInputSchema,
          response: {
            200: createSuccessResponseSchema(z.object({ loggedOut: z.boolean() })),
          },
        },
      },
      (req, reply) => controller.logout(req, reply),
    );

    r.get(
      '/me',
      {
        preHandler: [requireAuth],
        schema: {
          tags: ['Auth'],
          security: [{ bearerAuth: [] }],
          response: {
            200: createSuccessResponseSchema(z.object({ user: UserResponseSchema })),
            401: ErrorResponseSchema,
          },
        },
      },
      (req, reply) => controller.me(req, reply),
    );

    r.get(
      '/profile',
      {
        preHandler: [requireAuth],
        schema: {
          tags: ['Auth'],
          security: [{ bearerAuth: [] }],
          response: {
            200: createSuccessResponseSchema(z.object({ user: UserResponseSchema })),
            401: ErrorResponseSchema,
          },
        },
      },
      (req, reply) => controller.me(req, reply),
    );
  };
}
