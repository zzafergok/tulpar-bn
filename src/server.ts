import type { FastifyInstance } from 'fastify';
import { APP_CONSTANTS } from '@config/constants.js';
import { config } from '@config/index.js';
import { closeRedis } from '@core/cache/redis.js';
import { closeDatabase } from '@core/database/client.js';
import { stopTracing } from '@core/observability/tracing.js';
import { closeAllQueues } from '@core/queue/queue.js';

export async function startServer(app: FastifyInstance): Promise<void> {
  await app.listen({
    port: config.app.port,
    host: config.app.host,
  });

  let shuttingDown = false;
  const shutdown = async (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;

    app.log.info({ signal }, 'Graceful shutdown initiated');
    const forceTimer = setTimeout(() => {
      app.log.fatal('Graceful shutdown timed out; forcing exit');
      process.exit(1);
    }, APP_CONSTANTS.SHUTDOWN_TIMEOUT_MS).unref();

    try {
      await app.close();
      await closeAllQueues();
      await closeRedis();
      await closeDatabase();
      await stopTracing();
      clearTimeout(forceTimer);
      app.log.info('Graceful shutdown completed');
      process.exit(0);
    } catch (error) {
      app.log.error({ err: error }, 'Error during graceful shutdown');
      clearTimeout(forceTimer);
      process.exit(1);
    }
  };

  for (const signal of ['SIGTERM', 'SIGINT'] as const) {
    process.on(signal, () => {
      void shutdown(signal);
    });
  }

  process.on('unhandledRejection', (reason) => {
    app.log.fatal({ err: reason }, 'Unhandled rejection');
    void shutdown('unhandledRejection');
  });

  process.on('uncaughtException', (error) => {
    app.log.fatal({ err: error }, 'Uncaught exception');
    void shutdown('uncaughtException');
  });
}
