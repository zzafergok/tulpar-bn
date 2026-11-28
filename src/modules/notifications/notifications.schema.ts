import { z } from 'zod';

export const NotificationResponseSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  title: z.string(),
  body: z.string(),
  channel: z.enum(['in_app', 'email', 'push']),
  readAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
});

export const CreateNotificationInputSchema = z.object({
  userId: z.string().uuid(),
  title: z.string().trim().min(1).max(200),
  body: z.string().trim().min(1).max(2000),
  channel: z.enum(['in_app', 'email', 'push']).default('in_app'),
});

export const NotificationIdParamsSchema = z.object({
  id: z.string().uuid(),
});

export type CreateNotificationInput = z.infer<typeof CreateNotificationInputSchema>;
