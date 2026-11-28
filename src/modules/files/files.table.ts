import { index, integer, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { baseColumns } from '@core/database/base-columns.js';

export const filesTable = pgTable(
  'files',
  {
    ...baseColumns,
    ownerId: uuid('owner_id').notNull(),
    objectKey: text('object_key').notNull().unique(),
    filename: text('filename').notNull(),
    contentType: text('content_type').notNull(),
    sizeBytes: integer('size_bytes').notNull(),
  },
  (table) => [index('files_owner_idx').on(table.ownerId)],
);
