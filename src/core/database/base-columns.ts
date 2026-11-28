import { timestamp, uuid } from 'drizzle-orm/pg-core';
import { newId } from '@core/utils/id.js';

export const baseColumns = {
  id: uuid('id')
    .primaryKey()
    .$defaultFn(() => newId()),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .$onUpdateFn(() => new Date())
    .notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
};
