import type { FastifyReply } from 'fastify';
import { UnauthorizedError } from '@core/errors/http-errors.js';
import type { CursorPaginationQuery } from '@core/http/pagination.js';
import { ok } from '@core/http/response.js';
import { HTTP_STATUS } from '@core/http/status-codes.js';
import type { RequestUser } from '../../types/fastify.js';
import type { CreateNotificationInput } from './notifications.schema.js';
import type { NotificationsService } from './notifications.service.js';

export function makeNotificationsController(notificationsService: NotificationsService) {
  return {
    async listMine(
      request: { query: CursorPaginationQuery; user?: RequestUser; id: string },
      reply: FastifyReply,
    ) {
      if (!request.user) throw new UnauthorizedError('Authentication required');
      const page = await notificationsService.listForUser(
        request.user.id,
        request.query.cursor,
        request.query.limit,
      );
      return reply.status(HTTP_STATUS.OK).send(ok(page.items, { ...page.meta, requestId: request.id }));
    },

    async send(request: { body: CreateNotificationInput; id: string }, reply: FastifyReply) {
      const item = await notificationsService.send(request.body);
      return reply.status(HTTP_STATUS.CREATED).send(ok(item, { requestId: request.id }));
    },

    async markRead(
      request: { params: { id: string }; user?: RequestUser; id: string },
      reply: FastifyReply,
    ) {
      if (!request.user) throw new UnauthorizedError('Authentication required');
      const item = await notificationsService.markRead(request.params.id, request.user.id);
      return reply.status(HTTP_STATUS.OK).send(ok(item, { requestId: request.id }));
    },
  };
}
