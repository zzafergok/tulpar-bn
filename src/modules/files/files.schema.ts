import { z } from 'zod';

export const RequestUploadUrlInputSchema = z.object({
  filename: z.string().trim().min(1).max(255),
  contentType: z.string().trim().min(1).max(120),
  sizeBytes: z.number().int().positive().max(50 * 1024 * 1024),
});

export const PresignedFileResponseSchema = z.object({
  fileId: z.string().uuid(),
  objectKey: z.string(),
  uploadUrl: z.string(),
  expiresInSeconds: z.number().int().positive(),
});

export const FileResponseSchema = z.object({
  id: z.string().uuid(),
  ownerId: z.string().uuid(),
  objectKey: z.string(),
  filename: z.string(),
  contentType: z.string(),
  sizeBytes: z.number().int(),
  createdAt: z.string().datetime(),
});

export const FileIdParamsSchema = z.object({
  id: z.string().uuid(),
});

export type RequestUploadUrlInput = z.infer<typeof RequestUploadUrlInputSchema>;
