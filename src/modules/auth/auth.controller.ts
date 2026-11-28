import type { FastifyReply } from 'fastify';
import { UnauthorizedError } from '@core/errors/http-errors.js';
import { ok } from '@core/http/response.js';
import { HTTP_STATUS } from '@core/http/status-codes.js';
import type { RequestUser } from '../../types/fastify.js';
import type { LoginInput, LogoutInput, RefreshInput, RegisterInput } from './auth.schema.js';
import type { AuthService } from './auth.service.js';

export function makeAuthController(authService: AuthService) {
  return {
    async register(request: { body: RegisterInput; id: string }, reply: FastifyReply) {
      const result = await authService.register(request.body);
      return reply.status(HTTP_STATUS.CREATED).send(ok(result, { requestId: request.id }));
    },

    async login(request: { body: LoginInput; id: string }, reply: FastifyReply) {
      const result = await authService.login(request.body);
      return reply.status(HTTP_STATUS.OK).send(ok(result, { requestId: request.id }));
    },

    async refresh(request: { body: RefreshInput; id: string }, reply: FastifyReply) {
      const tokens = await authService.refresh(request.body.refreshToken);
      return reply.status(HTTP_STATUS.OK).send(ok({ tokens }, { requestId: request.id }));
    },

    async logout(request: { body: LogoutInput; id: string }, reply: FastifyReply) {
      await authService.logout(request.body?.refreshToken);
      return reply.status(HTTP_STATUS.OK).send(ok({ loggedOut: true }, { requestId: request.id }));
    },

    async me(request: { user?: RequestUser; id: string }, reply: FastifyReply) {
      if (!request.user) {
        throw new UnauthorizedError('Authentication required');
      }
      const user = await authService.me(request.user.id);
      return reply.status(HTTP_STATUS.OK).send(ok({ user }, { requestId: request.id }));
    },
  };
}
