import { describe, expect, it, vi } from 'vitest';
import { hashPassword } from '@core/auth/password.js';
import { ERROR_CODES } from '@core/errors/error-codes.js';
import { UnauthorizedError } from '@core/errors/http-errors.js';
import { sha256 } from '@core/utils/crypto.js';
import { buildFakeUserEntity } from '@tests/factories/user.factory.js';
import { makeAuthService } from '@modules/auth';

vi.mock('@core/database/transaction.js', () => ({
  withTransaction: vi.fn(async (fn: (tx: unknown) => Promise<unknown>) => fn({})),
}));

describe('AuthService', () => {
  it('logs in valid user and issues access + refresh tokens', async () => {
    const passwordHash = await hashPassword('Password123!');
    const rawUser = buildFakeUserEntity({ email: 'login@tulpar.dev', passwordHash });

    const authRepo = {
      createRefreshToken: vi.fn(async () => ({})),
    };
    const usersService = {
      findRawByEmail: vi.fn(async () => rawUser),
      markLastLogin: vi.fn(async () => undefined),
      getById: vi.fn(async () => ({
        id: rawUser.id,
        email: rawUser.email,
        name: rawUser.name,
        role: rawUser.role,
        isActive: rawUser.isActive,
        isEmailVerified: rawUser.isEmailVerified,
        createdAt: rawUser.createdAt.toISOString(),
        updatedAt: rawUser.updatedAt.toISOString(),
      })),
    };

    const service = makeAuthService({
      authRepo: authRepo as never,
      usersService: usersService as never,
    });

    const session = await service.login({ email: 'login@tulpar.dev', password: 'Password123!' });
    expect(session.user.email).toBe('login@tulpar.dev');
    expect(session.tokens.accessToken).toBeTruthy();
    expect(session.tokens.refreshToken).toBeTruthy();
    expect(authRepo.createRefreshToken).toHaveBeenCalledOnce();
  });

  it('rotates refresh tokens and revokes entire family on reuse detection', async () => {
    const rawUser = buildFakeUserEntity({ email: 'rotate@tulpar.dev' });
    const storedTokens = new Map<
      string,
      {
        id: string;
        userId: string;
        familyId: string;
        tokenHash: string;
        expiresAt: Date;
        revokedAt: Date | null;
      }
    >();

    const authRepo = {
      createRefreshToken: vi.fn(async (input: { userId: string; familyId: string; tokenHash: string; expiresAt: Date }) => {
        const record = {
          id: `tok_${storedTokens.size + 1}`,
          ...input,
          revokedAt: null,
        };
        storedTokens.set(input.tokenHash, record);
        return record;
      }),
      findByTokenHash: vi.fn(async (hash: string) => storedTokens.get(hash) ?? null),
      revokeToken: vi.fn(async (id: string) => {
        for (const rec of storedTokens.values()) {
          if (rec.id === id) rec.revokedAt = new Date();
        }
      }),
      revokeFamily: vi.fn(async (familyId: string) => {
        for (const rec of storedTokens.values()) {
          if (rec.familyId === familyId && !rec.revokedAt) rec.revokedAt = new Date();
        }
      }),
    };

    const usersService = {
      create: vi.fn(async () => ({
        id: rawUser.id,
        email: rawUser.email,
        name: rawUser.name,
        role: rawUser.role,
        isActive: rawUser.isActive,
        isEmailVerified: rawUser.isEmailVerified,
        createdAt: rawUser.createdAt.toISOString(),
        updatedAt: rawUser.updatedAt.toISOString(),
      })),
      getById: vi.fn(async () => ({
        id: rawUser.id,
        email: rawUser.email,
        name: rawUser.name,
        role: rawUser.role,
        isActive: rawUser.isActive,
        isEmailVerified: rawUser.isEmailVerified,
        createdAt: rawUser.createdAt.toISOString(),
        updatedAt: rawUser.updatedAt.toISOString(),
      })),
    };

    const service = makeAuthService({
      authRepo: authRepo as never,
      usersService: usersService as never,
    });

    const first = await service.register({
      email: 'rotate@tulpar.dev',
      password: 'Password123!',
      name: 'Rotate',
    });

    const rotated = await service.refresh(first.tokens.refreshToken);
    expect(rotated.refreshToken).not.toBe(first.tokens.refreshToken);
    expect(storedTokens.get(sha256(first.tokens.refreshToken))?.revokedAt).toBeTruthy();

    // Replay the already-used first refresh token -> triggers reuse detection
    await expect(service.refresh(first.tokens.refreshToken)).rejects.toMatchObject({
      code: ERROR_CODES.TOKEN_REUSE_DETECTED,
    });
    expect(authRepo.revokeFamily).toHaveBeenCalled();

    // Even the rotated token from the same family is now revoked
    await expect(service.refresh(rotated.refreshToken)).rejects.toThrow(UnauthorizedError);
  });
});
