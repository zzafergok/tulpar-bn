import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { config } from '@config/index.js';

export const pgPool = new Pool({
  connectionString: config.db.url,
  max: config.db.poolMax,
  statement_timeout: config.db.statementTimeoutMs,
});

export const db: NodePgDatabase = drizzle(pgPool);
export type DatabaseClient = typeof db;

export async function pingDatabase(): Promise<boolean> {
  const client = await pgPool.connect();
  try {
    await client.query('SELECT 1');
    return true;
  } finally {
    client.release();
  }
}

export async function closeDatabase(): Promise<void> {
  await pgPool.end();
}
