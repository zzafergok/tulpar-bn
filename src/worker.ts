import { startTracing } from '@core/observability/tracing.js';

startTracing();

const { APP_CONSTANTS } = await import('@config/constants.js');
const { closeRedis } = await import('@core/cache/redis.js');
const { closeDatabase } = await import('@core/database/client.js');
const { logger } = await import('@core/logger/logger.js');
const { closeAllQueues } = await import('@core/queue/queue.js');
const { stopTracing } = await import('@core/observability/tracing.js');
const { buildContainer } = await import('./container.js');
const { startUserMailWorker } = await import('@modules/users');
const { startNotificationsWorker } = await import('@modules/notifications');
const { scheduleCleanupExpiredTokensJob, startMaintenanceWorker } =
  await import('./jobs/cleanup-expired-tokens.job.js');

const container = buildContainer();
const { mailService, notificationsService, authService, outboxPublisher } = container.cradle;

const workers = [
  startUserMailWorker(mailService),
  startNotificationsWorker(notificationsService),
  startMaintenanceWorker(authService),
];

await scheduleCleanupExpiredTokensJob();

const outboxInterval = setInterval(() => {
  void outboxPublisher.publishPendingBatch().catch((err) => {
    logger.error({ err }, 'Outbox publisher cycle failed');
  });
}, 5_000);

logger.info('TULPAR-BN background workers started');

const shutdown = async (signal: string) => {
  logger.info({ signal }, 'Worker shutdown initiated');
  const timer = setTimeout(() => process.exit(1), APP_CONSTANTS.SHUTDOWN_TIMEOUT_MS).unref();
  clearInterval(outboxInterval);
  await Promise.all(workers.map((w) => w.close()));
  await closeAllQueues();
  await closeRedis();
  await closeDatabase();
  await stopTracing();
  clearTimeout(timer);
  process.exit(0);
};

for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.on(signal, () => {
    void shutdown(signal);
  });
}
