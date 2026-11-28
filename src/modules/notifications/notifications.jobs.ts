import { getQueue } from '@core/queue/queue.js';
import { QUEUE_NAMES } from '@core/queue/queue-names.js';
import { createWorker } from '@core/queue/worker-factory.js';
import type { CreateNotificationInput } from './notifications.schema.js';
import type { NotificationsService } from './notifications.service.js';

export async function enqueueNotification(payload: CreateNotificationInput): Promise<void> {
  const queue = getQueue(QUEUE_NAMES.NOTIFICATIONS);
  await queue.add('dispatch-notification', payload);
}

export function startNotificationsWorker(notificationsService: NotificationsService) {
  return createWorker<CreateNotificationInput>(QUEUE_NAMES.NOTIFICATIONS, async (job) => {
    await notificationsService.send(job.data);
  });
}
