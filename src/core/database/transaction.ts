import { db, type DatabaseClient } from './client.js';

export type DbExecutor = Pick<
  DatabaseClient,
  'select' | 'insert' | 'update' | 'delete' | 'execute'
>;

export async function withTransaction<T>(fn: (tx: DbExecutor) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => fn(tx));
}
