import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { z, ZodError } from 'zod';
import { AppError } from './app-error.js';
import { ERROR_CODES } from './error-codes.js';
import { fail } from '@core/http/response.js';

function extractPgErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const record = error as { code?: unknown; cause?: { code?: unknown } };
  if (typeof record.code === 'string') return record.code;
  if (record.cause && typeof record.cause.code === 'string') return record.cause.code;
  return undefined;
}

export function globalErrorHandler(
  error: FastifyError | Error,
  request: FastifyRequest,
  reply: FastifyReply,
) {
  if (error instanceof AppError) {
    if (!error.isOperational) {
      request.log.error({ err: error }, 'Non-operational AppError');
    }
    return reply
      .status(error.statusCode)
      .send(fail(error.code, error.message, request.id, error.details));
  }

  if (error instanceof ZodError) {
    return reply
      .status(422)
      .send(
        fail(
          ERROR_CODES.VALIDATION_ERROR,
          'Validation failed',
          request.id,
          z.flattenError(error).fieldErrors,
        ),
      );
  }

  const fastifyErr = error as FastifyError & { validation?: unknown };
  if (fastifyErr.validation || fastifyErr.code === 'FST_ERR_VALIDATION') {
    return reply
      .status(422)
      .send(
        fail(
          ERROR_CODES.VALIDATION_ERROR,
          fastifyErr.message || 'Validation failed',
          request.id,
          fastifyErr.validation,
        ),
      );
  }

  const pgCode = extractPgErrorCode(error);
  if (pgCode === '23505') {
    return reply
      .status(409)
      .send(fail(ERROR_CODES.CONFLICT, 'Duplicate record violates unique constraint', request.id));
  }
  if (pgCode === '23503') {
    return reply
      .status(400)
      .send(fail(ERROR_CODES.BAD_REQUEST, 'Referenced resource does not exist', request.id));
  }

  if (typeof fastifyErr.statusCode === 'number' && fastifyErr.statusCode >= 400 && fastifyErr.statusCode < 500) {
    return reply
      .status(fastifyErr.statusCode)
      .send(fail(fastifyErr.code || ERROR_CODES.BAD_REQUEST, fastifyErr.message, request.id));
  }

  request.log.error({ err: error }, 'Unhandled server error');
  return reply
    .status(500)
    .send(fail(ERROR_CODES.INTERNAL_ERROR, 'Unexpected error', request.id));
}
