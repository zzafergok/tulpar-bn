import type { FastifyReply } from 'fastify';
import { UnauthorizedError } from '@core/errors/http-errors.js';
import { ok } from '@core/http/response.js';
import { HTTP_STATUS } from '@core/http/status-codes.js';
import type { RequestUser } from '../../types/fastify.js';
import type { RequestUploadUrlInput } from './files.schema.js';
import type { FilesService } from './files.service.js';

export function makeFilesController(filesService: FilesService) {
  return {
    async requestUpload(
      request: { body: RequestUploadUrlInput; user?: RequestUser; id: string },
      reply: FastifyReply,
    ) {
      if (!request.user) throw new UnauthorizedError('Authentication required');
      const result = await filesService.requestUploadUrl(request.user.id, request.body);
      return reply.status(HTTP_STATUS.CREATED).send(ok(result, { requestId: request.id }));
    },

    async getById(request: { params: { id: string }; id: string }, reply: FastifyReply) {
      const file = await filesService.getById(request.params.id);
      return reply.status(HTTP_STATUS.OK).send(ok(file, { requestId: request.id }));
    },

    async remove(request: { params: { id: string }; id: string }, reply: FastifyReply) {
      await filesService.remove(request.params.id);
      return reply.status(HTTP_STATUS.OK).send(ok({ deleted: true }, { requestId: request.id }));
    },
  };
}
