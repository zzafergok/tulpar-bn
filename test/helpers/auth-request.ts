import type { FastifyInstance } from 'fastify';
import { signAccessToken } from '@core/auth/jwt.js';
import type { Role } from '@core/auth/rbac.js';
import { newId } from '@core/utils/id.js';

export function createTestAuthHeader(role: Role = 'user', userId = newId(), email = 'test@tulpar.dev') {
  const token = signAccessToken({ sub: userId, email, role });
  return { authorization: `Bearer ${token}` };
}

export async function injectAuthed(
  app: FastifyInstance,
  opts: {
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    url: string;
    payload?: Record<string, unknown>;
    role?: Role;
  },
) {
  return app.inject({
    method: opts.method,
    url: opts.url,
    headers: createTestAuthHeader(opts.role),
    ...(opts.payload ? { payload: opts.payload } : {}),
  });
}
