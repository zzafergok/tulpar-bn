import pino from 'pino';
import { config } from '@config/index.js';
import { requestContext } from '@core/context/request-context.js';

export const logger = pino({
  level: config.observability.logLevel,
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'headers.authorization',
      'headers.cookie',
      '*.password',
      '*.passwordHash',
      '*.token',
      '*.refreshToken',
      '*.accessToken',
      'authorization',
      'cookie',
      'password',
      'token',
      'refreshToken',
    ],
    censor: '[REDACTED]',
  },
  mixin() {
    const ctx = requestContext.get();
    if (!ctx) return {};
    return {
      requestId: ctx.requestId,
      ...(ctx.userId ? { userId: ctx.userId } : {}),
    };
  },
  ...(config.isDev
    ? {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:HH:MM:ss',
            ignore: 'pid,hostname',
          },
        },
      }
    : {}),
});

export type AppLogger = typeof logger;
