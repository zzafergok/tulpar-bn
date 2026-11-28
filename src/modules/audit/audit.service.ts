import { buildCursorPage } from '@core/http/pagination.js';
import type { AuditRepository } from './audit.repository.js';
import type { RecordAuditInput } from './audit.schema.js';

export function makeAuditService({ auditRepo }: { auditRepo: AuditRepository }) {
  return {
    async record(input: RecordAuditInput) {
      const row = await auditRepo.create(input);
      return {
        ...row,
        createdAt: row.createdAt.toISOString(),
      };
    },

    async list(cursor: string | undefined, limit: number) {
      const rows = await auditRepo.listCursor(cursor, limit);
      const page = buildCursorPage(rows, limit);
      return {
        items: page.items.map((row) => ({
          ...row,
          createdAt: row.createdAt.toISOString(),
        })),
        meta: page.meta,
      };
    },
  };
}

export type AuditService = ReturnType<typeof makeAuditService>;
