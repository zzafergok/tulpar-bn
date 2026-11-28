import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { createTestAuthHeader } from '@tests/helpers/auth-request.js';
import { buildApp } from '../../../src/app.js';

describe('HTTP Routes (fastify.inject)', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health/live returns 200 ok', async () => {
    const res = await app.inject({ method: 'GET', url: '/health/live' });
    expect(res.statusCode).toBe(200);
    expect(res.json().status).toBe('ok');
    expect(res.headers['x-request-id']).toBeTruthy();
  });

  it('POST /api/v1/auth/login returns 422 validation error on invalid payload', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: 'invalid-email', password: '' },
    });
    expect(res.statusCode).toBe(422);
    expect(res.json().success).toBe(false);
    expect(res.json().error.code).toBe('VALIDATION_ERROR');
  });

  it('GET /api/v1/auth/me returns 401 without bearer token', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/auth/me' });
    expect(res.statusCode).toBe(401);
    expect(res.json().success).toBe(false);
  });

  it('GET /api/v1/users enforces RBAC permissions (403 for user role)', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/users',
      headers: createTestAuthHeader('user'),
    });
    expect(res.statusCode).toBe(403);
    expect(res.json().error.code).toBe('FORBIDDEN');
  });
});
