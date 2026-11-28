import { z } from 'zod';
import { UserResponseSchema } from '@modules/users';

export const RegisterInputSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(128),
  name: z.string().trim().min(1).max(120).optional(),
});

export const LoginInputSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export const RefreshInputSchema = z.object({
  refreshToken: z.string().min(1),
});

export const LogoutInputSchema = z.object({
  refreshToken: z.string().min(1).optional(),
});

export const AuthTokensSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
});

export const AuthSessionResponseSchema = z.object({
  user: UserResponseSchema,
  tokens: AuthTokensSchema,
});

export type RegisterInput = z.infer<typeof RegisterInputSchema>;
export type LoginInput = z.infer<typeof LoginInputSchema>;
export type RefreshInput = z.infer<typeof RefreshInputSchema>;
export type LogoutInput = z.infer<typeof LogoutInputSchema>;
