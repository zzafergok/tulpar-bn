import { z } from 'zod';
import { APP_CONSTANTS } from '@config/constants.js';

export const CursorPaginationQuerySchema = z.object({
  cursor: z.string().uuid().optional(),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(APP_CONSTANTS.MAX_PAGE_LIMIT)
    .default(APP_CONSTANTS.DEFAULT_PAGE_LIMIT),
});

export const OffsetPaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(APP_CONSTANTS.MAX_PAGE_LIMIT)
    .default(APP_CONSTANTS.DEFAULT_PAGE_LIMIT),
});

export type CursorPaginationQuery = z.infer<typeof CursorPaginationQuerySchema>;
export type OffsetPaginationQuery = z.infer<typeof OffsetPaginationQuerySchema>;

export function buildCursorPage<T extends { id: string }>(rows: T[], limit: number) {
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  const nextCursor = hasMore && items.length > 0 ? (items[items.length - 1]?.id ?? null) : null;

  return {
    items,
    meta: {
      nextCursor,
      hasMore,
      limit,
    },
  };
}

export function buildOffsetPage<T>(items: T[], total: number, page: number, limit: number) {
  return {
    items,
    meta: {
      total,
      page,
      limit,
      hasMore: page * limit < total,
    },
  };
}
