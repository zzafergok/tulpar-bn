import type { FastifyInstance } from 'fastify';
import { verifyAccessToken } from '@core/auth/jwt.js';
import { requestContext } from '@core/context/request-context.js';

export async function registerAuthPlugin(app: FastifyInstance): Promise<void> {
  app.addHook('onRequest', async (request) => {
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return;
    }
    const token = authHeader.slice(7).trim();
    if (!token) {
      return;
    }

    const payload = verifyAccessToken(token);
    request.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };
    requestContext.setUserId(payload.sub);
  });
}
