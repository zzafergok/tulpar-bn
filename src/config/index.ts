import { env } from './env.js';

export const config = {
  env: env.NODE_ENV,
  isDev: env.NODE_ENV === 'development',
  isTest: env.NODE_ENV === 'test',
  isProd: env.NODE_ENV === 'production',
  app: {
    name: env.APP_NAME,
    host: env.HOST,
    port: env.PORT,
    apiPrefix: env.API_PREFIX,
    defaultLocale: env.DEFAULT_LOCALE,
  },
  db: {
    url: env.DATABASE_URL,
    poolMax: env.DB_POOL_MAX,
    statementTimeoutMs: env.DB_STATEMENT_TIMEOUT_MS,
  },
  redis: {
    url: env.REDIS_URL,
  },
  jwt: {
    accessSecret: env.JWT_ACCESS_SECRET,
    refreshSecret: env.JWT_REFRESH_SECRET,
    accessTtl: env.JWT_ACCESS_TTL,
    refreshTtl: env.JWT_REFRESH_TTL,
  },
  security: {
    corsOrigins: env.CORS_ORIGINS,
    rateLimit: {
      globalMax: env.RATE_LIMIT_GLOBAL_MAX,
      globalWindowMs: env.RATE_LIMIT_GLOBAL_WINDOW_MS,
      authMax: env.RATE_LIMIT_AUTH_MAX,
      authWindowMs: env.RATE_LIMIT_AUTH_WINDOW_MS,
    },
    webhookHmacSecret: env.WEBHOOK_HMAC_SECRET,
  },
  mail: {
    provider: env.MAIL_PROVIDER,
    resendApiKey: env.RESEND_API_KEY,
    from: env.MAIL_FROM,
    fromName: env.MAIL_FROM_NAME,
  },
  storage: {
    provider: env.STORAGE_PROVIDER,
    bucket: env.STORAGE_BUCKET,
    region: env.STORAGE_REGION,
    endpoint: env.STORAGE_ENDPOINT,
    accessKey: env.STORAGE_ACCESS_KEY,
    secretKey: env.STORAGE_SECRET_KEY,
  },
  observability: {
    logLevel: env.LOG_LEVEL,
    otelEnabled: env.OTEL_ENABLED,
    otelServiceName: env.OTEL_SERVICE_NAME,
    otelEndpoint: env.OTEL_EXPORTER_OTLP_ENDPOINT,
    docsEnabled: env.NODE_ENV !== 'production' || env.ENABLE_DOCS_IN_PROD,
  },
} as const;

export type AppConfig = typeof config;
export { env };
