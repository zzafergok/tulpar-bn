import { AsyncLocalStorage } from 'node:async_hooks';

export interface RequestContextStore {
  requestId: string;
  userId?: string;
  locale: 'en' | 'tr';
}

const storage = new AsyncLocalStorage<RequestContextStore>();

export const requestContext = {
  run<T>(initial: RequestContextStore, fn: () => T): T {
    return storage.run(initial, fn);
  },
  get(): RequestContextStore | undefined {
    return storage.getStore();
  },
  setUserId(userId: string): void {
    const store = storage.getStore();
    if (store) {
      store.userId = userId;
    }
  },
};
