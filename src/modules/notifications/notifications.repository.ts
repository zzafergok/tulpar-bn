import { and, desc, eq, gt, isNull } from 'drizzle-orm';
import { BaseRepository } from '@core/database/base.repository.js';
import { notificationsTable } from './notifications.table.js';
import type { CreateNotificationInput } from './notifications.schema.js';

export class NotificationsRepository extends BaseRepository {
  async create(input: CreateNotificationInput) {
    const [row] = await this.database
      .insert(notificationsTable)
      .values(input)
      .returning();
    return row!;
  }

  async listByUser(userId: string, cursor: string | undefined, limit: number) {
    const condition = cursor
      ? and(
          eq(notificationsTable.userId, userId),
          isNull(notificationsTable.deletedAt),
          gt(notificationsTable.id, cursor),
        )
      : and(eq(notificationsTable.userId, userId), isNull(notificationsTable.deletedAt));

    return this.database
      .select()
      .from(notificationsTable)
      .where(condition)
      .orderBy(desc(notificationsTable.createdAt))
      .limit(limit + 1);
  }

  async markAsRead(id: string, userId: string) {
    const [row] = await this.database
      .update(notificationsTable)
      .set({ readAt: new Date() })
      .where(and(eq(notificationsTable.id, id), eq(notificationsTable.userId, userId)))
      .returning();
    return row ?? null;
  }
}
