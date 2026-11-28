export const QUEUE_NAMES = {
  MAIL: 'mail',
  OUTBOX: 'outbox',
  NOTIFICATIONS: 'notifications',
  MAINTENANCE: 'maintenance',
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];
