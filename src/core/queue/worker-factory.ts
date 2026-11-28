import { Worker, type Job, type Processor } from 'bullmq';
import { redis } from '@core/cache/redis.js';
import { logger } from '@core/logger/logger.js';
import type { QueueName } from './queue-names.js';

export function createWorker<TData = unknown, TResult = unknown>(
  name: QueueName,
  processor: Processor<TData, TResult>,
  concurrency = 5,
): Worker<TData, TResult> {
  const worker = new Worker<TData, TResult>(name, processor, {
    connection: redis,
    concurrency,
  });

  worker.on('completed', (job: Job<TData, TResult>) => {
    logger.info({ queue: name, jobId: job.id, jobName: job.name }, 'Worker job completed');
  });

  worker.on('failed', (job: Job<TData, TResult> | undefined, err: Error) => {
    const isDeadLetter = job ? job.attemptsMade >= (job.opts.attempts ?? 1) : false;
    logger.error(
      {
        queue: name,
        jobId: job?.id,
        jobName: job?.name,
        attemptsMade: job?.attemptsMade,
        deadLetter: isDeadLetter,
        err,
      },
      isDeadLetter ? 'Job moved to dead-letter state' : 'Worker job failed; retrying',
    );
  });

  return worker;
}
