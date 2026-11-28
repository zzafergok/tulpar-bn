import { asc, eq } from 'drizzle-orm';
import { BaseRepository } from '@core/database/base.repository.js';
import type { DbExecutor } from '@core/database/transaction.js';
import { outboxEvents } from './outbox.table.js';

export interface OutboxInsertInput {
  aggregateType: string;
  aggregateId: string;
  eventType: string;
  payload: Record<string, unknown>;
}

export class OutboxRepository extends BaseRepository {
  async enqueue(input: OutboxInsertInput, tx?: DbExecutor) {
    const [row] = await this.executor(tx)
      .insert(outboxEvents)
      .values({
        aggregateType: input.aggregateType,
        aggregateId: input.aggregateId,
        eventType: input.eventType,
        payload: input.payload,
        status: 'pending',
      })
      .returning();
    return row!;
  }

  async findPending(limit = 50) {
    return this.database
      .select()
      .from(outboxEvents)
      .where(eq(outboxEvents.status, 'pending'))
      .orderBy(asc(outboxEvents.createdAt))
      .limit(limit);
  }

  async markPublished(id: string) {
    await this.database
      .update(outboxEvents)
      .set({ status: 'published', publishedAt: new Date() })
      .where(eq(outboxEvents.id, id));
  }

  async markFailed(id: string, reason: string) {
    await this.database
      .update(outboxEvents)
      .set({ status: 'failed', lastError: reason })
      .where(eq(outboxEvents.id, id));
  }
}
