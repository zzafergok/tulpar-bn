export const APP_CONSTANTS = {
  REQUEST_ID_HEADER: 'x-request-id',
  IDEMPOTENCY_KEY_HEADER: 'idempotency-key',
  WEBHOOK_SIGNATURE_HEADER: 'x-webhook-signature',
  LOCALE_HEADER: 'accept-language',
  DEFAULT_PAGE_LIMIT: 20,
  MAX_PAGE_LIMIT: 100,
  BODY_LIMIT_BYTES: 1024 * 1024 * 2, // 2 MiB
  SHUTDOWN_TIMEOUT_MS: 10_000,
} as const;
