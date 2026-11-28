import fs from 'node:fs/promises';
import path from 'node:path';

const rawName = process.argv[2]?.trim().toLowerCase();
if (!rawName || !/^[a-z][a-z0-9-]*$/.test(rawName)) {
  console.error('Usage: pnpm module:create <kebab-case-name>');
  process.exit(1);
}

const pascal = rawName
  .split('-')
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join('');
const camel = pascal.charAt(0).toLowerCase() + pascal.slice(1);
const snake = rawName.replace(/-/g, '_');

const moduleDir = path.resolve(process.cwd(), 'src/modules', rawName);
const moduleTestDir = path.resolve(process.cwd(), 'test/modules', rawName);

await fs.mkdir(moduleDir, { recursive: true });
await fs.mkdir(moduleTestDir, { recursive: true });

const files: Record<string, string> = {
  [`${rawName}.table.ts`]: `import { pgTable, text } from 'drizzle-orm/pg-core';
import { baseColumns } from '@core/database/base-columns.js';

export const ${camel}Table = pgTable('${snake}', {
  ...baseColumns,
  name: text('name').notNull(),
});
`,
  [`${rawName}.schema.ts`]: `import { z } from 'zod';

export const ${pascal}ResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  createdAt: z.string().datetime(),
});

export const Create${pascal}InputSchema = z.object({
  name: z.string().trim().min(1).max(160),
});

export type Create${pascal}Input = z.infer<typeof Create${pascal}InputSchema>;
export type ${pascal}ResponseDto = z.infer<typeof ${pascal}ResponseSchema>;
`,
  [`${rawName}.repository.ts`]: `import { isNull } from 'drizzle-orm';
import { BaseRepository } from '@core/database/base.repository.js';
import { ${camel}Table } from './${rawName}.table.js';
import type { Create${pascal}Input } from './${rawName}.schema.js';

export class ${pascal}Repository extends BaseRepository {
  async list(limit: number) {
    return this.database
      .select()
      .from(${camel}Table)
      .where(isNull(${camel}Table.deletedAt))
      .limit(limit + 1);
  }

  async create(input: Create${pascal}Input) {
    const [row] = await this.database.insert(${camel}Table).values(input).returning();
    return row!;
  }
}
`,
  [`${rawName}.service.ts`]: `import { buildCursorPage } from '@core/http/pagination.js';
import type { ${pascal}Repository } from './${rawName}.repository.js';
import type { Create${pascal}Input } from './${rawName}.schema.js';

export function make${pascal}Service({ ${camel}Repo }: { ${camel}Repo: ${pascal}Repository }) {
  return {
    async list(limit: number) {
      const rows = await ${camel}Repo.list(limit);
      const page = buildCursorPage(rows, limit);
      return {
        items: page.items.map((r) => ({
          id: r.id,
          name: r.name,
          createdAt: r.createdAt.toISOString(),
        })),
        meta: page.meta,
      };
    },

    async create(input: Create${pascal}Input) {
      const row = await ${camel}Repo.create(input);
      return {
        id: row.id,
        name: row.name,
        createdAt: row.createdAt.toISOString(),
      };
    },
  };
}

export type ${pascal}Service = ReturnType<typeof make${pascal}Service>;
`,
  [`${rawName}.controller.ts`]: `import type { FastifyReply } from 'fastify';
import type { CursorPaginationQuery } from '@core/http/pagination.js';
import { ok } from '@core/http/response.js';
import { HTTP_STATUS } from '@core/http/status-codes.js';
import type { Create${pascal}Input } from './${rawName}.schema.js';
import type { ${pascal}Service } from './${rawName}.service.js';

export function make${pascal}Controller(${camel}Service: ${pascal}Service) {
  return {
    async list(request: { query: CursorPaginationQuery; id: string }, reply: FastifyReply) {
      const page = await ${camel}Service.list(request.query.limit);
      return reply.status(HTTP_STATUS.OK).send(ok(page.items, { ...page.meta, requestId: request.id }));
    },

    async create(request: { body: Create${pascal}Input; id: string }, reply: FastifyReply) {
      const created = await ${camel}Service.create(request.body);
      return reply.status(HTTP_STATUS.CREATED).send(ok(created, { requestId: request.id }));
    },
  };
}
`,
  [`${rawName}.routes.ts`]: `import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { requireAuth } from '@core/auth/guards.js';
import { CursorPaginationQuerySchema } from '@core/http/pagination.js';
import { createSuccessResponseSchema } from '@core/http/response.js';
import type { make${pascal}Controller } from './${rawName}.controller.js';
import { Create${pascal}InputSchema, ${pascal}ResponseSchema } from './${rawName}.schema.js';

export function build${pascal}Routes(controller: ReturnType<typeof make${pascal}Controller>) {
  return async function ${camel}Routes(app: FastifyInstance): Promise<void> {
    const r = app.withTypeProvider<ZodTypeProvider>();

    r.get(
      '/',
      {
        preHandler: [requireAuth],
        schema: {
          tags: ['${pascal}'],
          security: [{ bearerAuth: [] }],
          querystring: CursorPaginationQuerySchema,
          response: {
            200: createSuccessResponseSchema(z.array(${pascal}ResponseSchema)),
          },
        },
      },
      (req, reply) => controller.list(req, reply),
    );

    r.post(
      '/',
      {
        preHandler: [requireAuth],
        schema: {
          tags: ['${pascal}'],
          security: [{ bearerAuth: [] }],
          body: Create${pascal}InputSchema,
          response: {
            201: createSuccessResponseSchema(${pascal}ResponseSchema),
          },
        },
      },
      (req, reply) => controller.create(req, reply),
    );
  };
}
`,
  'index.ts': `export { ${camel}Table } from './${rawName}.table.js';
export { ${pascal}Repository } from './${rawName}.repository.js';
export { make${pascal}Service, type ${pascal}Service } from './${rawName}.service.js';
export { make${pascal}Controller } from './${rawName}.controller.js';
export { build${pascal}Routes } from './${rawName}.routes.js';
`,
};

for (const [relativePath, content] of Object.entries(files)) {
  await fs.writeFile(path.join(moduleDir, relativePath), content, 'utf8');
}

const unitTestContent = `import { describe, expect, it, vi } from 'vitest';
import { make${pascal}Service } from '@modules/${rawName}';

describe('${pascal}Service', () => {
  it('creates an item', async () => {
    const mockRepo = {
      list: vi.fn(async () => []),
      create: vi.fn(async (input: { name: string }) => ({
        id: '01950000-0000-7000-8000-000000000001',
        name: input.name,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      })),
    };

    const service = make${pascal}Service({ ${camel}Repo: mockRepo as never });
    const result = await service.create({ name: 'Sample' });
    expect(result.name).toBe('Sample');
  });
});
`;

await fs.writeFile(path.join(moduleTestDir, `${rawName}.service.test.ts`), unitTestContent, 'utf8');

console.warn(
  `Module "${rawName}" scaffolded at src/modules/${rawName} and test/modules/${rawName}`,
);
