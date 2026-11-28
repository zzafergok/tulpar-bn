import { config } from '@config/index.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '@core/auth/jwt.js';
import { verifyPassword } from '@core/auth/password.js';
import { withTransaction } from '@core/database/transaction.js';
import { ERROR_CODES } from '@core/errors/error-codes.js';
import { ForbiddenError, UnauthorizedError } from '@core/errors/http-errors.js';
import { sha256 } from '@core/utils/crypto.js';
import { parseDurationToMs } from '@core/utils/date.js';
import { newId } from '@core/utils/id.js';
import type { UsersService } from '@modules/users';
import type { AuthRepository } from './auth.repository.js';
import type { LoginInput, RegisterInput } from './auth.schema.js';

export interface AuthServiceDeps {
  authRepo: AuthRepository;
  usersService: UsersService;
}

export function makeAuthService({ authRepo, usersService }: AuthServiceDeps) {
  const refreshTtlMs = parseDurationToMs(config.jwt.refreshTtl);

  async function issueSessionTokens(userId: string, email: string, role: 'user' | 'moderator' | 'admin') {
    const familyId = newId();
    const jti = newId();
    const accessToken = signAccessToken({ sub: userId, email, role });
    const refreshToken = signRefreshToken({ sub: userId, familyId, jti });

    await authRepo.createRefreshToken({
      userId,
      familyId,
      tokenHash: sha256(refreshToken),
      expiresAt: new Date(Date.now() + refreshTtlMs),
    });

    return { accessToken, refreshToken };
  }

  return {
    async register(input: RegisterInput) {
      const displayName = input.name?.trim() || input.email.split('@')[0] || 'User';
      const user = await usersService.create({
        email: input.email,
        password: input.password,
        name: displayName,
      });

      const tokens = await issueSessionTokens(user.id, user.email, user.role);
      return { user, tokens };
    },

    async login(input: LoginInput) {
      const rawUser = await usersService.findRawByEmail(input.email);
      if (!rawUser) {
        throw new UnauthorizedError('Invalid email or password', ERROR_CODES.INVALID_CREDENTIALS);
      }
      if (!rawUser.isActive) {
        throw new ForbiddenError('Account is deactivated');
      }

      const valid = await verifyPassword(rawUser.passwordHash, input.password);
      if (!valid) {
        throw new UnauthorizedError('Invalid email or password', ERROR_CODES.INVALID_CREDENTIALS);
      }

      await usersService.markLastLogin(rawUser.id);
      const user = await usersService.getById(rawUser.id);
      const tokens = await issueSessionTokens(user.id, user.email, user.role);
      return { user, tokens };
    },

    async refresh(rawRefreshToken: string) {
      const decoded = verifyRefreshToken(rawRefreshToken);
      const tokenHash = sha256(rawRefreshToken);
      const stored = await authRepo.findByTokenHash(tokenHash);

      if (!stored) {
        await authRepo.revokeFamily(decoded.familyId);
        throw new UnauthorizedError(
          'Refresh token not recognized; session family revoked',
          ERROR_CODES.TOKEN_REUSE_DETECTED,
        );
      }

      if (stored.revokedAt) {
        await authRepo.revokeFamily(stored.familyId);
        throw new UnauthorizedError(
          'Refresh token reuse detected; session family revoked',
          ERROR_CODES.TOKEN_REUSE_DETECTED,
        );
      }

      if (stored.expiresAt.getTime() <= Date.now()) {
        throw new UnauthorizedError('Refresh token expired', ERROR_CODES.TOKEN_EXPIRED);
      }

      const user = await usersService.getById(stored.userId);
      const nextJti = newId();
      const accessToken = signAccessToken({ sub: user.id, email: user.email, role: user.role });
      const nextRefreshToken = signRefreshToken({
        sub: user.id,
        familyId: stored.familyId,
        jti: nextJti,
      });

      await withTransaction(async (tx) => {
        await authRepo.revokeToken(stored.id, tx);
        await authRepo.createRefreshToken(
          {
            userId: user.id,
            familyId: stored.familyId,
            tokenHash: sha256(nextRefreshToken),
            expiresAt: new Date(Date.now() + refreshTtlMs),
          },
          tx,
        );
      });

      return { accessToken, refreshToken: nextRefreshToken };
    },

    async logout(rawRefreshToken?: string) {
      if (!rawRefreshToken) {
        return;
      }
      const stored = await authRepo.findByTokenHash(sha256(rawRefreshToken));
      if (stored) {
        await authRepo.revokeFamily(stored.familyId);
      }
    },

    async me(userId: string) {
      return usersService.getById(userId);
    },

    async cleanupExpiredTokens() {
      return authRepo.deleteExpiredBefore(new Date());
    },
  };
}

export type AuthService = ReturnType<typeof makeAuthService>;
