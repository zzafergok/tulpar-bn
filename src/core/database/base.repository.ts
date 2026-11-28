import { db, type DatabaseClient } from './client.js';
import type { DbExecutor } from './transaction.js';

export abstract class BaseRepository {
  constructor(protected readonly database: DatabaseClient = db) {}

  protected executor(tx?: DbExecutor): DbExecutor {
    return tx ?? this.database;
  }
}
