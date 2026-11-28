import { index, jsonb, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { baseColumns } from '@core/database/base-columns.js';

export const auditLogsTable = pgTable(
  'audit_logs',
  {
    ...baseColumns,
    actorId: uuid('actor_id'),
    action: text('action').notNull(),
    resourceType: text('resource_type').notNull(),
    resourceId: text('resource_id').notNull(),
    metadata: jsonb('metadata').$type<Record<string, unknown>>(),
  },
  (table) => [
    index('audit_logs_actor_idx').on(table.actorId),
    index('audit_logs_resource_idx').on(table.resourceType, table.resourceId),
  ],
);
