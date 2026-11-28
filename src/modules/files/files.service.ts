import path from 'node:path';
import { NotFoundError } from '@core/errors/http-errors.js';
import type { StorageService } from '@core/storage/storage.service.js';
import { newId } from '@core/utils/id.js';
import type { FilesRepository } from './files.repository.js';
import type { RequestUploadUrlInput } from './files.schema.js';

export function makeFilesService({
  filesRepo,
  storageService,
}: {
  filesRepo: FilesRepository;
  storageService: StorageService;
}) {
  return {
    async requestUploadUrl(ownerId: string, input: RequestUploadUrlInput) {
      const ext = path.extname(input.filename).slice(0, 16);
      const objectKey = `${ownerId}/${newId()}${ext}`;
      const presigned = await storageService.createPresignedUploadUrl(objectKey, input.contentType);
      const file = await filesRepo.create({
        ownerId,
        objectKey,
        filename: input.filename,
        contentType: input.contentType,
        sizeBytes: input.sizeBytes,
      });

      return {
        fileId: file.id,
        objectKey: presigned.objectKey,
        uploadUrl: presigned.uploadUrl,
        expiresInSeconds: presigned.expiresInSeconds,
      };
    },

    async getById(id: string) {
      const file = await filesRepo.findById(id);
      if (!file) {
        throw new NotFoundError('file', id);
      }
      return {
        ...file,
        createdAt: file.createdAt.toISOString(),
      };
    },

    async remove(id: string) {
      const existing = await filesRepo.findById(id);
      if (!existing) {
        throw new NotFoundError('file', id);
      }
      await storageService.deleteObject(existing.objectKey);
      await filesRepo.softDelete(id);
    },
  };
}

export type FilesService = ReturnType<typeof makeFilesService>;
