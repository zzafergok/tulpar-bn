import { NotFoundError } from '@core/errors/http-errors.js';
import { buildCursorPage } from '@core/http/pagination.js';
import type { NotificationsRepository } from './notifications.repository.js';
import type { CreateNotificationInput } from './notifications.schema.js';

export function makeNotificationsService({
  notificationsRepo,
}: {
  notificationsRepo: NotificationsRepository;
}) {
  return {
    async listForUser(userId: string, cursor: string | undefined, limit: number) {
      const rows = await notificationsRepo.listByUser(userId, cursor, limit);
      const page = buildCursorPage(rows, limit);
      return {
        items: page.items.map((n) => ({
          id: n.id,
          userId: n.userId,
          title: n.title,
          body: n.body,
          channel: n.channel,
          readAt: n.readAt ? n.readAt.toISOString() : null,
          createdAt: n.createdAt.toISOString(),
        })),
        meta: page.meta,
      };
    },

    async send(input: CreateNotificationInput) {
      const n = await notificationsRepo.create(input);
      return {
        id: n.id,
        userId: n.userId,
        title: n.title,
        body: n.body,
        channel: n.channel,
        readAt: n.readAt ? n.readAt.toISOString() : null,
        createdAt: n.createdAt.toISOString(),
      };
    },

    async markRead(id: string, userId: string) {
      const updated = await notificationsRepo.markAsRead(id, userId);
      if (!updated) {
        throw new NotFoundError('notification', id);
      }
      return {
        id: updated.id,
        userId: updated.userId,
        title: updated.title,
        body: updated.body,
        channel: updated.channel,
        readAt: updated.readAt ? updated.readAt.toISOString() : null,
        createdAt: updated.createdAt.toISOString(),
      };
    },
  };
}

export type NotificationsService = ReturnType<typeof makeNotificationsService>;
