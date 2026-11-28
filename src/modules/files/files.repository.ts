import { and, eq, isNull } from 'drizzle-orm';
import { BaseRepository } from '@core/database/base.repository.js';
import { filesTable } from './files.table.js';

export interface CreateFileRecordInput {
  ownerId: string;
  objectKey: string;
  filename: string;
  contentType: string;
  sizeBytes: number;
}

export class FilesRepository extends BaseRepository {
  async create(input: CreateFileRecordInput) {
    const [row] = await this.database.insert(filesTable).values(input).returning();
    return row!;
  }

  async findById(id: string) {
    const [row] = await this.database
      .select()
      .from(filesTable)
      .where(and(eq(filesTable.id, id), isNull(filesTable.deletedAt)))
      .limit(1);
    return row ?? null;
  }

  async softDelete(id: string): Promise<boolean> {
    const [row] = await this.database
      .update(filesTable)
      .set({ deletedAt: new Date() })
      .where(and(eq(filesTable.id, id), isNull(filesTable.deletedAt)))
      .returning({ id: filesTable.id });
    return Boolean(row);
  }
}
