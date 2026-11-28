import { and, asc, eq, gt, isNull } from 'drizzle-orm';
import { BaseRepository } from '@core/database/base.repository.js';
import type { DbExecutor } from '@core/database/transaction.js';
import { usersTable } from './users.table.js';
import type {
  CreateUserPersistenceInput,
  UpdateUserPersistenceInput,
  UserEntity,
} from './users.types.js';

export class UsersRepository extends BaseRepository {
  async findById(id: string): Promise<UserEntity | null> {
    const [row] = await this.database
      .select()
      .from(usersTable)
      .where(and(eq(usersTable.id, id), isNull(usersTable.deletedAt)))
      .limit(1);
    return row ?? null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const [row] = await this.database
      .select()
      .from(usersTable)
      .where(and(eq(usersTable.email, email.toLowerCase()), isNull(usersTable.deletedAt)))
      .limit(1);
    return row ?? null;
  }

  async listCursor(cursor: string | undefined, limit: number): Promise<UserEntity[]> {
    const whereClause = cursor
      ? and(isNull(usersTable.deletedAt), gt(usersTable.id, cursor))
      : isNull(usersTable.deletedAt);

    return this.database
      .select()
      .from(usersTable)
      .where(whereClause)
      .orderBy(asc(usersTable.id))
      .limit(limit + 1);
  }

  async create(input: CreateUserPersistenceInput, tx?: DbExecutor): Promise<UserEntity> {
    const [row] = await this.executor(tx)
      .insert(usersTable)
      .values({
        email: input.email.toLowerCase(),
        passwordHash: input.passwordHash,
        name: input.name,
        role: input.role ?? 'user',
        isEmailVerified: input.isEmailVerified ?? false,
      })
      .returning();
    return row!;
  }

  async update(
    id: string,
    input: UpdateUserPersistenceInput,
    tx?: DbExecutor,
  ): Promise<UserEntity | null> {
    const [row] = await this.executor(tx)
      .update(usersTable)
      .set(input)
      .where(and(eq(usersTable.id, id), isNull(usersTable.deletedAt)))
      .returning();
    return row ?? null;
  }

  async softDelete(id: string, tx?: DbExecutor): Promise<boolean> {
    const [row] = await this.executor(tx)
      .update(usersTable)
      .set({ deletedAt: new Date(), isActive: false })
      .where(and(eq(usersTable.id, id), isNull(usersTable.deletedAt)))
      .returning({ id: usersTable.id });
    return Boolean(row);
  }
}
