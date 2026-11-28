import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'coverage/**', 'src/core/database/migrations/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.ts', 'test/**/*.ts', 'scripts/**/*.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "MemberExpression[object.name='process'][property.name='env']",
          message: 'Access process.env only inside src/config/env.ts; import typed config instead.',
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@modules/*/*', '!@modules/*/index', '!@modules/*/index.js'],
              message: 'Modules may only import other modules through their public index.ts API.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/config/env.ts', 'test/**/*.ts'],
    rules: {
      'no-restricted-syntax': 'off',
    },
  },
  {
    files: ['src/core/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@modules/*', '@modules/**'],
              message: 'src/core/ must not depend on feature modules.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/modules/**/*.service.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'fastify',
              message: 'Services must remain framework-agnostic (no Fastify imports).',
            },
          ],
          patterns: [
            {
              group: ['@modules/*/*', '!@modules/*/index', '!@modules/*/index.js'],
              message: 'Modules may only import other modules through their public index.ts API.',
            },
            {
              group: ['@fastify/*', 'fastify-*'],
              message: 'Services must remain framework-agnostic.',
            },
          ],
        },
      ],
    },
  },
];
