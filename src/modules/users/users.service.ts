import { hashPassword } from '@core/auth/password.js';
import { withTransaction } from '@core/database/transaction.js';
import { ERROR_CODES } from '@core/errors/error-codes.js';
import { ConflictError, NotFoundError } from '@core/errors/http-errors.js';
import type { EventBus } from '@core/events/event-bus.js';
import type { OutboxRepository } from '@core/events/outbox/outbox.repository.js';
import { buildCursorPage } from '@core/http/pagination.js';
import { USER_EVENTS } from './users.events.js';
import { toUserResponse } from './users.mapper.js';
import type { UsersRepository } from './users.repository.js';
import type { CreateUserInput, UpdateUserInput, UserResponseDto } from './users.schema.js';

export interface UsersServiceDeps {
  usersRepo: UsersRepository;
  outboxRepo: OutboxRepository;
  eventBus: EventBus;
}

export function makeUsersService({ usersRepo, outboxRepo, eventBus }: UsersServiceDeps) {
  return {
    async getById(id: string): Promise<UserResponseDto> {
      const user = await usersRepo.findById(id);
      if (!user) {
        throw new NotFoundError('user', id);
      }
      return toUserResponse(user);
    },

    async findRawByEmail(email: string) {
      return usersRepo.findByEmail(email);
    },

    async findRawById(id: string) {
      return usersRepo.findById(id);
    },

    async markLastLogin(id: string): Promise<void> {
      await usersRepo.update(id, { lastLoginAt: new Date() });
    },

    async list(cursor: string | undefined, limit: number) {
      const rows = await usersRepo.listCursor(cursor, limit);
      const page = buildCursorPage(rows, limit);
      return {
        items: page.items.map(toUserResponse),
        meta: page.meta,
      };
    },

    async create(input: CreateUserInput): Promise<UserResponseDto> {
      const existing = await usersRepo.findByEmail(input.email);
      if (existing) {
        throw new ConflictError(ERROR_CODES.EMAIL_TAKEN, 'Email address is already registered');
      }

      const passwordHash = await hashPassword(input.password);

      const created = await withTransaction(async (tx) => {
        const user = await usersRepo.create(
          {
            email: input.email,
            passwordHash,
            name: input.name,
            role: input.role,
          },
          tx,
        );

        await outboxRepo.enqueue(
          {
            aggregateType: 'user',
            aggregateId: user.id,
            eventType: USER_EVENTS.CREATED,
            payload: { userId: user.id, email: user.email, name: user.name },
          },
          tx,
        );

        return user;
      });

      eventBus.emit(USER_EVENTS.CREATED, {
        userId: created.id,
        email: created.email,
        name: created.name,
      });

      return toUserResponse(created);
    },

    async update(id: string, input: UpdateUserInput): Promise<UserResponseDto> {
      const updated = await usersRepo.update(id, input);
      if (!updated) {
        throw new NotFoundError('user', id);
      }
      eventBus.emit(USER_EVENTS.UPDATED, { userId: updated.id });
      return toUserResponse(updated);
    },

    async remove(id: string): Promise<void> {
      const deleted = await usersRepo.softDelete(id);
      if (!deleted) {
        throw new NotFoundError('user', id);
      }
      eventBus.emit(USER_EVENTS.DELETED, { userId: id });
    },
  };
}

export type UsersService = ReturnType<typeof makeUsersService>;
