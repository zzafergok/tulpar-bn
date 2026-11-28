import type { Role } from '@core/auth/rbac.js';

export interface RequestUser {
  id: string;
  email: string;
  role: Role;
}

declare module 'fastify' {
  interface FastifyRequest {
    user?: RequestUser;
    rawBody?: Buffer;
  }
}
