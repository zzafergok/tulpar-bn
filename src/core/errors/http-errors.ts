import { AppError } from './app-error.js';
import { ERROR_CODES } from './error-codes.js';

export class BadRequestError extends AppError {
  constructor(message = 'Bad request', details?: unknown, code: string = ERROR_CODES.BAD_REQUEST) {
    super(code, message, 400, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized', code: string = ERROR_CODES.UNAUTHORIZED, details?: unknown) {
    super(code, message, 401, details);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden', code: string = ERROR_CODES.FORBIDDEN, details?: unknown) {
    super(code, message, 403, details);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    super(
      `${resource.toUpperCase()}_NOT_FOUND`,
      `${resource} not found`,
      404,
      id ? { id } : undefined,
    );
  }
}

export class ConflictError extends AppError {
  constructor(code: string = ERROR_CODES.CONFLICT, message = 'Resource conflict', details?: unknown) {
    super(code, message, 409, details);
  }
}

export class UnprocessableEntityError extends AppError {
  constructor(message = 'Validation failed', details?: unknown) {
    super(ERROR_CODES.VALIDATION_ERROR, message, 422, details);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = 'Too many requests', details?: unknown) {
    super(ERROR_CODES.TOO_MANY_REQUESTS, message, 429, details);
  }
}

export class InternalError extends AppError {
  constructor(message = 'Unexpected internal error', details?: unknown) {
    super(ERROR_CODES.INTERNAL_ERROR, message, 500, details, false);
  }
}
