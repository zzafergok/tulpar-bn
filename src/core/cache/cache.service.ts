import type { Redis } from 'ioredis';

export class CacheService {
  constructor(
    private readonly client: Redis,
    private readonly namespace = 'tulpar',
  ) {}

  private key(rawKey: string): string {
    return `${this.namespace}:${rawKey}`;
  }

  async get<T>(rawKey: string): Promise<T | null> {
    const raw = await this.client.get(this.key(rawKey));
    if (!raw) return null;
    return JSON.parse(raw) as T;
  }

  async set<T>(rawKey: string, value: T, ttlSeconds = 300): Promise<void> {
    const serialized = JSON.stringify(value);
    await this.client.set(this.key(rawKey), serialized, 'EX', ttlSeconds);
  }

  async del(rawKey: string): Promise<void> {
    await this.client.del(this.key(rawKey));
  }

  async wrap<T>(rawKey: string, ttlSeconds: number, loader: () => Promise<T>): Promise<T> {
    const cached = await this.get<T>(rawKey);
    if (cached !== null) {
      return cached;
    }
    const fresh = await loader();
    await this.set(rawKey, fresh, ttlSeconds);
    return fresh;
  }
}
