import { getQueue } from '@core/queue/queue.js';
import { QUEUE_NAMES } from '@core/queue/queue-names.js';
import { createWorker } from '@core/queue/worker-factory.js';
import type { AuthService } from '@modules/auth';

export async function scheduleCleanupExpiredTokensJob(): Promise<void> {
  const queue = getQueue(QUEUE_NAMES.MAINTENANCE);
  await queue.add(
    'cleanup-expired-tokens',
    {},
    {
      repeat: { pattern: '0 * * * *' },
      jobId: 'cleanup-expired-tokens-hourly',
    },
  );
}

export function startMaintenanceWorker(authService: AuthService) {
  return createWorker(QUEUE_NAMES.MAINTENANCE, async (job) => {
    if (job.name === 'cleanup-expired-tokens') {
      const deletedCount = await authService.cleanupExpiredTokens();
      return { deletedCount };
    }
    return null;
  });
}
