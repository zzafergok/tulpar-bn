import type { FastifyReply } from 'fastify';
import type { CursorPaginationQuery } from '@core/http/pagination.js';
import { ok } from '@core/http/response.js';
import { HTTP_STATUS } from '@core/http/status-codes.js';
import type { AuditService } from './audit.service.js';

export function makeAuditController(auditService: AuditService) {
  return {
    async list(request: { query: CursorPaginationQuery; id: string }, reply: FastifyReply) {
      const page = await auditService.list(request.query.cursor, request.query.limit);
      return reply.status(HTTP_STATUS.OK).send(ok(page.items, { ...page.meta, requestId: request.id }));
    },
  };
}
