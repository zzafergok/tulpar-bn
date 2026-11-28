import { newId } from '@core/utils/id.js';

export function buildFakeUserEntity(overrides: Partial<{
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: 'user' | 'moderator' | 'admin';
  isActive: boolean;
  isEmailVerified: boolean;
}> = {}) {
  const now = new Date();
  return {
    id: overrides.id ?? newId(),
    email: overrides.email ?? 'user@tulpar.dev',
    passwordHash: overrides.passwordHash ?? '$argon2id$v=19$m=19456,t=2,p=1$fakehash',
    name: overrides.name ?? 'Test User',
    role: overrides.role ?? 'user',
    isActive: overrides.isActive ?? true,
    isEmailVerified: overrides.isEmailVerified ?? true,
    lastLoginAt: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
}
