import type { FastifyReply } from 'fastify';
import type { CursorPaginationQuery } from '@core/http/pagination.js';
import { ok } from '@core/http/response.js';
import { HTTP_STATUS } from '@core/http/status-codes.js';
import type { CreateUserInput, UpdateUserInput } from './users.schema.js';
import type { UsersService } from './users.service.js';

export function makeUsersController(usersService: UsersService) {
  return {
    async list(request: { query: CursorPaginationQuery; id: string }, reply: FastifyReply) {
      const { cursor, limit } = request.query;
      const page = await usersService.list(cursor, limit);
      return reply.status(HTTP_STATUS.OK).send(ok(page.items, { ...page.meta, requestId: request.id }));
    },

    async getById(request: { params: { id: string }; id: string }, reply: FastifyReply) {
      const user = await usersService.getById(request.params.id);
      return reply.status(HTTP_STATUS.OK).send(ok(user, { requestId: request.id }));
    },

    async create(request: { body: CreateUserInput; id: string }, reply: FastifyReply) {
      const user = await usersService.create(request.body);
      return reply.status(HTTP_STATUS.CREATED).send(ok(user, { requestId: request.id }));
    },

    async update(
      request: { params: { id: string }; body: UpdateUserInput; id: string },
      reply: FastifyReply,
    ) {
      const user = await usersService.update(request.params.id, request.body);
      return reply.status(HTTP_STATUS.OK).send(ok(user, { requestId: request.id }));
    },

    async remove(request: { params: { id: string }; id: string }, reply: FastifyReply) {
      await usersService.remove(request.params.id);
      return reply.status(HTTP_STATUS.OK).send(ok({ deleted: true }, { requestId: request.id }));
    },
  };
}
