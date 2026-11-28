import type { EventBus } from '@core/events/event-bus.js';
import { logger } from '@core/logger/logger.js';
import type { OutboxRepository } from './outbox.repository.js';

export class OutboxPublisher {
  constructor(
    private readonly outboxRepo: OutboxRepository,
    private readonly eventBus: EventBus,
  ) {}

  async publishPendingBatch(limit = 50): Promise<number> {
    const pending = await this.outboxRepo.findPending(limit);
    let publishedCount = 0;

    for (const event of pending) {
      try {
        this.eventBus.emit(event.eventType, event.payload);
        await this.outboxRepo.markPublished(event.id);
        publishedCount += 1;
      } catch (error) {
        const reason = error instanceof Error ? error.message : 'Unknown error';
        logger.error({ eventId: event.id, err: error }, 'Failed to publish outbox event');
        await this.outboxRepo.markFailed(event.id, reason);
      }
    }

    return publishedCount;
  }
}
