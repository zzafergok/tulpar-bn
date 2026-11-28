import path from 'node:path';
import { defineConfig } from 'vitest/config';

const aliases = {
  '@config': path.resolve(__dirname, 'src/config'),
  '@core': path.resolve(__dirname, 'src/core'),
  '@modules': path.resolve(__dirname, 'src/modules'),
  '@plugins': path.resolve(__dirname, 'src/plugins'),
  '@tests': path.resolve(__dirname, 'test'),
};

export default defineConfig({
  resolve: { alias: aliases },
  test: {
    environment: 'node',
    include: ['test/**/*.int.test.ts', 'test/e2e/**/*.test.ts'],
    setupFiles: ['test/setup.ts'],
    testTimeout: 120_000,
    hookTimeout: 120_000,
  },
});
