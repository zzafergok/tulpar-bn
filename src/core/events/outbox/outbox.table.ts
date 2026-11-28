import { index, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { baseColumns } from '@core/database/base-columns.js';

export const outboxEvents = pgTable(
  'outbox_events',
  {
    ...baseColumns,
    aggregateType: text('aggregate_type').notNull(),
    aggregateId: text('aggregate_id').notNull(),
    eventType: text('event_type').notNull(),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
    status: text('status', { enum: ['pending', 'published', 'failed'] })
      .default('pending')
      .notNull(),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    lastError: text('last_error'),
  },
  (table) => [index('outbox_events_status_idx').on(table.status, table.createdAt)],
);
