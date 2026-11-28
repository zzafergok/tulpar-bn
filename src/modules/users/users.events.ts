export const USER_EVENTS = {
  CREATED: 'user.created',
  UPDATED: 'user.updated',
  DELETED: 'user.deleted',
} as const;

export interface UserCreatedEvent {
  userId: string;
  email: string;
  name: string;
}
