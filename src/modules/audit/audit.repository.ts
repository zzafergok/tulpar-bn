import { desc, gt } from 'drizzle-orm';
import { BaseRepository } from '@core/database/base.repository.js';
import { auditLogsTable } from './audit.table.js';
import type { RecordAuditInput } from './audit.schema.js';

export class AuditRepository extends BaseRepository {
  async create(input: RecordAuditInput) {
    const [row] = await this.database
      .insert(auditLogsTable)
      .values({
        actorId: input.actorId ?? null,
        action: input.action,
        resourceType: input.resourceType,
        resourceId: input.resourceId,
        metadata: input.metadata ?? null,
      })
      .returning();
    return row!;
  }

  async listCursor(cursor: string | undefined, limit: number) {
    return this.database
      .select()
      .from(auditLogsTable)
      .where(cursor ? gt(auditLogsTable.id, cursor) : undefined)
      .orderBy(desc(auditLogsTable.createdAt))
      .limit(limit + 1);
  }
}
