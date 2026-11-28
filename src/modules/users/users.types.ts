import type { Role } from '@core/auth/rbac.js';
import type { UserResponseDto } from './users.schema.js';

export interface UserEntity {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: Role;
  isActive: boolean;
  isEmailVerified: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface CreateUserPersistenceInput {
  email: string;
  passwordHash: string;
  name: string;
  role?: Role;
  isEmailVerified?: boolean;
}

export interface UpdateUserPersistenceInput {
  name?: string;
  role?: Role;
  isActive?: boolean;
  lastLoginAt?: Date;
}

export type SafeUser = UserResponseDto;
