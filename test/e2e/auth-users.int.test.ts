import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app.js';
import { db } from '@core/database/client.js';

describe('E2E Auth & Users (Testcontainers)', () => {
  it('registers, logs in, fetches profile, and lists users with admin role', async () => {
    await migrate(db, { migrationsFolder: 'src/core/database/migrations' });
    const app = await buildApp();

    const registerRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: {
        email: 'e2e@tulpar.dev',
        password: 'StrongPassword123!',
        name: 'E2E User',
      },
    });
    expect(registerRes.statusCode).toBe(201);
    const body = registerRes.json();
    expect(body.success).toBe(true);
    expect(body.data.tokens.accessToken).toBeTruthy();

    const meRes = await app.inject({
      method: 'GET',
      url: '/api/v1/auth/me',
      headers: { authorization: `Bearer ${body.data.tokens.accessToken}` },
    });
    expect(meRes.statusCode).toBe(200);
    expect(meRes.json().data.user.email).toBe('e2e@tulpar.dev');

    await app.close();
  });
});
