import { boolean, index, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { baseColumns } from '@core/database/base-columns.js';
import { ROLES } from '@core/auth/rbac.js';

export const usersTable = pgTable(
  'users',
  {
    ...baseColumns,
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    name: text('name').notNull(),
    role: text('role', { enum: ROLES }).default('user').notNull(),
    isActive: boolean('is_active').default(true).notNull(),
    isEmailVerified: boolean('is_email_verified').default(false).notNull(),
    lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
  },
  (table) => [index('users_role_active_idx').on(table.role, table.isActive)],
);

export type UserRow = typeof usersTable.$inferSelect;
export type NewUserRow = typeof usersTable.$inferInsert;
