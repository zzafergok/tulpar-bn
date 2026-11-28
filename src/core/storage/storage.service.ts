import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '@config/index.js';

export interface PresignedUploadResult {
  objectKey: string;
  uploadUrl: string;
  expiresInSeconds: number;
}

export interface StorageProvider {
  createPresignedUploadUrl(
    objectKey: string,
    contentType: string,
    expiresInSeconds?: number,
  ): Promise<PresignedUploadResult>;
  deleteObject(objectKey: string): Promise<void>;
}

export class StorageService implements StorageProvider {
  private readonly localRoot = path.resolve(process.cwd(), 'uploads');

  async createPresignedUploadUrl(
    objectKey: string,
    contentType: string,
    expiresInSeconds = 900,
  ): Promise<PresignedUploadResult> {
    const expiresAt = Math.floor(Date.now() / 1000) + expiresInSeconds;
    const signature = crypto
      .createHmac('sha256', config.security.webhookHmacSecret)
      .update(`${objectKey}:${contentType}:${expiresAt}`)
      .digest('hex');

    if (config.storage.provider === 's3' && config.storage.endpoint) {
      const base = config.storage.endpoint.replace(/\/+$/, '');
      return {
        objectKey,
        uploadUrl: `${base}/${config.storage.bucket}/${encodeURIComponent(objectKey)}?expires=${expiresAt}&sig=${signature}`,
        expiresInSeconds,
      };
    }

    await fs.mkdir(this.localRoot, { recursive: true });
    return {
      objectKey,
      uploadUrl: `${config.app.apiPrefix}/files/upload/${encodeURIComponent(objectKey)}?expires=${expiresAt}&sig=${signature}`,
      expiresInSeconds,
    };
  }

  async deleteObject(objectKey: string): Promise<void> {
    if (config.storage.provider === 'local') {
      const target = path.join(this.localRoot, path.basename(objectKey));
      await fs.rm(target, { force: true });
    }
  }
}
