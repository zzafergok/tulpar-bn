import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { baseColumns } from '@core/database/base-columns.js';

export const refreshTokensTable = pgTable(
  'refresh_tokens',
  {
    ...baseColumns,
    userId: uuid('user_id').notNull(),
    familyId: uuid('family_id').notNull(),
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
  },
  (table) => [
    index('refresh_tokens_user_idx').on(table.userId),
    index('refresh_tokens_family_idx').on(table.familyId),
    index('refresh_tokens_expires_idx').on(table.expiresAt),
  ],
);

export type RefreshTokenRow = typeof refreshTokensTable.$inferSelect;
