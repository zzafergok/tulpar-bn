import { describe, expect, it, vi } from 'vitest';
import { ConflictError, NotFoundError } from '@core/errors/http-errors.js';
import { EventBus } from '@core/events/event-bus.js';
import { buildFakeUserEntity } from '@tests/factories/user.factory.js';
import { makeUsersService } from '@modules/users';

vi.mock('@core/database/transaction.js', () => ({
  withTransaction: vi.fn(async (fn: (tx: unknown) => Promise<unknown>) => fn({})),
}));

describe('UsersService', () => {
  it('throws NotFoundError when user does not exist', async () => {
    const usersRepo = { findById: vi.fn(async () => null) };
    const outboxRepo = { enqueue: vi.fn() };
    const service = makeUsersService({
      usersRepo: usersRepo as never,
      outboxRepo: outboxRepo as never,
      eventBus: new EventBus(),
    });

    await expect(service.getById('01950000-0000-7000-8000-000000000001')).rejects.toThrow(
      NotFoundError,
    );
  });

  it('throws ConflictError if email is already registered', async () => {
    const usersRepo = {
      findByEmail: vi.fn(async () => buildFakeUserEntity({ email: 'dup@tulpar.dev' })),
    };
    const outboxRepo = { enqueue: vi.fn() };
    const service = makeUsersService({
      usersRepo: usersRepo as never,
      outboxRepo: outboxRepo as never,
      eventBus: new EventBus(),
    });

    await expect(
      service.create({ email: 'dup@tulpar.dev', password: 'Password123!', name: 'Dup' }),
    ).rejects.toThrow(ConflictError);
  });

  it('hashes password, writes outbox event, emits domain event, and omits passwordHash in response', async () => {
    const createdEntity = buildFakeUserEntity({ email: 'new@tulpar.dev', name: 'New User' });
    const usersRepo = {
      findByEmail: vi.fn(async () => null),
      create: vi.fn(async () => createdEntity),
    };
    const outboxRepo = { enqueue: vi.fn(async () => ({})) };
    const eventBus = new EventBus();
    const emitted: unknown[] = [];
    eventBus.on('user.created', (payload) => {
      emitted.push(payload);
    });

    const service = makeUsersService({
      usersRepo: usersRepo as never,
      outboxRepo: outboxRepo as never,
      eventBus,
    });

    const result = await service.create({
      email: 'new@tulpar.dev',
      password: 'Password123!',
      name: 'New User',
    });

    expect(result.email).toBe('new@tulpar.dev');
    expect('passwordHash' in result).toBe(false);
    expect(outboxRepo.enqueue).toHaveBeenCalledOnce();
    expect(emitted).toHaveLength(1);
  });
});
