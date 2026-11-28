import { Queue, type JobsOptions } from 'bullmq';
import { redis } from '@core/cache/redis.js';
import type { QueueName } from './queue-names.js';

const defaultJobOptions: JobsOptions = {
  attempts: 5,
  backoff: {
    type: 'exponential',
    delay: 1_000,
  },
  removeOnComplete: { count: 500 },
  removeOnFail: { count: 1_000 },
};

const registry = new Map<QueueName, Queue>();

export function getQueue(name: QueueName): Queue {
  let queue = registry.get(name);
  if (!queue) {
    queue = new Queue(name, {
      connection: redis,
      defaultJobOptions,
    });
    registry.set(name, queue);
  }
  return queue;
}

export async function closeAllQueues(): Promise<void> {
  await Promise.all(Array.from(registry.values()).map((q) => q.close()));
  registry.clear();
}
