import type { EventBus } from '@core/events/event-bus.js';
import type { MailService } from '@core/mail/mail.service.js';
import { buildWelcomeEmail } from '@core/mail/templates/welcome.js';
import { getQueue } from '@core/queue/queue.js';
import { QUEUE_NAMES } from '@core/queue/queue-names.js';
import { createWorker } from '@core/queue/worker-factory.js';
import { USER_EVENTS, type UserCreatedEvent } from './users.events.js';

export function registerUserEventListeners(eventBus: EventBus): void {
  eventBus.on<UserCreatedEvent>(USER_EVENTS.CREATED, async (payload) => {
    const queue = getQueue(QUEUE_NAMES.MAIL);
    await queue.add('send-welcome-email', payload);
  });
}

export function startUserMailWorker(mailService: MailService) {
  return createWorker<UserCreatedEvent>(QUEUE_NAMES.MAIL, async (job) => {
    const emailContent = buildWelcomeEmail(job.data.name);
    await mailService.send({
      to: job.data.email,
      ...emailContent,
    });
  });
}
