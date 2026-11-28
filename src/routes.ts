import type { AwilixContainer } from 'awilix';
import type { FastifyInstance } from 'fastify';
import { config } from '@config/index.js';
import { buildAuditRoutes } from '@modules/audit';
import { buildAuthRoutes } from '@modules/auth';
import { buildFilesRoutes } from '@modules/files';
import { buildNotificationsRoutes } from '@modules/notifications';
import { buildUsersRoutes } from '@modules/users';
import type { AppCradle } from './container.js';

export async function registerRoutes(
  app: FastifyInstance,
  container: AwilixContainer<AppCradle>,
): Promise<void> {
  const {
    authController,
    usersController,
    notificationsController,
    filesController,
    auditController,
  } = container.cradle;

  await app.register(
    async (api) => {
      await api.register(buildAuthRoutes(authController), { prefix: '/auth' });
      await api.register(buildUsersRoutes(usersController), { prefix: '/users' });
      await api.register(buildNotificationsRoutes(notificationsController), {
        prefix: '/notifications',
      });
      await api.register(buildFilesRoutes(filesController), { prefix: '/files' });
      await api.register(buildAuditRoutes(auditController), { prefix: '/audit' });
    },
    { prefix: config.app.apiPrefix },
  );
}
