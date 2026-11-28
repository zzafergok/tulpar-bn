import type { FastifyRequest } from 'fastify';
import { APP_CONSTANTS } from '@config/constants.js';
import { config } from '@config/index.js';
import { ERROR_CODES } from '@core/errors/error-codes.js';
import { UnauthorizedError } from '@core/errors/http-errors.js';
import { verifyHmacSha256 } from '@core/utils/crypto.js';

export function verifyWebhookRequest(
  request: FastifyRequest,
  secret = config.security.webhookHmacSecret,
): void {
  const headerValue = request.headers[APP_CONSTANTS.WEBHOOK_SIGNATURE_HEADER];
  const signature = Array.isArray(headerValue) ? headerValue[0] : headerValue;
  const rawBody = request.rawBody;

  if (!signature || !rawBody) {
    throw new UnauthorizedError(
      'Missing webhook signature or raw payload',
      ERROR_CODES.INVALID_WEBHOOK_SIGNATURE,
    );
  }

  if (!verifyHmacSha256(rawBody, signature, secret)) {
    throw new UnauthorizedError(
      'Invalid webhook HMAC signature',
      ERROR_CODES.INVALID_WEBHOOK_SIGNATURE,
    );
  }
}
