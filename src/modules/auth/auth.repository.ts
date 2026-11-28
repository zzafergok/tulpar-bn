import { and, eq, isNull, lt } from 'drizzle-orm';
import { BaseRepository } from '@core/database/base.repository.js';
import type { DbExecutor } from '@core/database/transaction.js';
import { refreshTokensTable, type RefreshTokenRow } from './auth.table.js';

export interface InsertRefreshTokenInput {
  userId: string;
  familyId: string;
  tokenHash: string;
  expiresAt: Date;
}

export class AuthRepository extends BaseRepository {
  async createRefreshToken(input: InsertRefreshTokenInput, tx?: DbExecutor): Promise<RefreshTokenRow> {
    const [row] = await this.executor(tx)
      .insert(refreshTokensTable)
      .values(input)
      .returning();
    return row!;
  }

  async findByTokenHash(tokenHash: string): Promise<RefreshTokenRow | null> {
    const [row] = await this.database
      .select()
      .from(refreshTokensTable)
      .where(eq(refreshTokensTable.tokenHash, tokenHash))
      .limit(1);
    return row ?? null;
  }

  async revokeToken(id: string, tx?: DbExecutor): Promise<void> {
    await this.executor(tx)
      .update(refreshTokensTable)
      .set({ revokedAt: new Date() })
      .where(and(eq(refreshTokensTable.id, id), isNull(refreshTokensTable.revokedAt)));
  }

  async revokeFamily(familyId: string, tx?: DbExecutor): Promise<void> {
    await this.executor(tx)
      .update(refreshTokensTable)
      .set({ revokedAt: new Date() })
      .where(and(eq(refreshTokensTable.familyId, familyId), isNull(refreshTokensTable.revokedAt)));
  }

  async deleteExpiredBefore(cutoff: Date): Promise<number> {
    const deleted = await this.database
      .delete(refreshTokensTable)
      .where(lt(refreshTokensTable.expiresAt, cutoff))
      .returning({ id: refreshTokensTable.id });
    return deleted.length;
  }
}
