import type { FastifyRequest } from 'fastify';
import { ForbiddenError, UnauthorizedError } from '@core/errors/http-errors.js';
import { hasPermission, type Permission } from './rbac.js';

export async function requireAuth(request: FastifyRequest): Promise<void> {
  if (!request.user) {
    throw new UnauthorizedError('Authentication required');
  }
}

export function requirePermission(permission: Permission) {
  return async (request: FastifyRequest): Promise<void> => {
    if (!request.user) {
      throw new UnauthorizedError('Authentication required');
    }
    if (!hasPermission(request.user.role, permission)) {
      throw new ForbiddenError(`Missing required permission: ${permission}`);
    }
  };
}
