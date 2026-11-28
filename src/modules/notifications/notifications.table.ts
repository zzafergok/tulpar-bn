import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { baseColumns } from '@core/database/base-columns.js';

export const notificationsTable = pgTable(
  'notifications',
  {
    ...baseColumns,
    userId: uuid('user_id').notNull(),
    title: text('title').notNull(),
    body: text('body').notNull(),
    channel: text('channel', { enum: ['in_app', 'email', 'push'] })
      .default('in_app')
      .notNull(),
    readAt: timestamp('read_at', { withTimezone: true }),
  },
  (table) => [index('notifications_user_read_idx').on(table.userId, table.readAt)],
);
