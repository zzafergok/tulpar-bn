import { defineConfig } from 'drizzle-kit';
import 'dotenv/config';

export default defineConfig({
  schema: ['./src/core/database/schema/index.ts', './src/modules/**/*.table.ts'],
  out: './src/core/database/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/tulpar_bn',
  },
  verbose: true,
  strict: true,
});
