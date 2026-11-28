import { hashPassword } from '@core/auth/password.js';
import { closeDatabase, db } from '@core/database/client.js';
import { logger } from '@core/logger/logger.js';
import { usersTable } from '@modules/users';

async function seed() {
  const adminPasswordHash = await hashPassword('Password123!');
  const userPasswordHash = await hashPassword('Password123!');

  await db
    .insert(usersTable)
    .values([
      {
        email: 'admin@tulpar.dev',
        passwordHash: adminPasswordHash,
        name: 'System Admin',
        role: 'admin',
        isActive: true,
        isEmailVerified: true,
      },
      {
        email: 'user@tulpar.dev',
        passwordHash: userPasswordHash,
        name: 'Demo User',
        role: 'user',
        isActive: true,
        isEmailVerified: true,
      },
    ])
    .onConflictDoNothing({ target: usersTable.email });

  logger.info('Database seed completed');
}

seed()
  .catch((err) => {
    logger.error({ err }, 'Seed failed');
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabase();
  });
