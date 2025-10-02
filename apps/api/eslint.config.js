// @ts-check
import baseConfig from '../../eslint.config.js';

export default [
  ...baseConfig,
  {
    files: ['**/*.ts'],
    languageOptions: {
      globals: {
        process: 'readonly',
        Buffer: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        global: 'readonly',
        module: 'readonly',
        require: 'readonly',
        exports: 'readonly',
        console: 'readonly',
      },
    },
    rules: {
      // Strict TypeScript rules for API
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],
      'no-console': 'warn',
      'prefer-const': 'error',
      'no-var': 'error',
      eqeqeq: 'error',
    },
  },
  {
    files: ['**/main.ts', '**/repl.ts'],
    rules: {
      'no-console': 'off', // Allow console in entry point files
    },
  },
  {
    files: ['**/seeds/**/*.ts', '**/scripts/**/*.ts', '**/test/**/*.ts'],
    rules: {
      'no-console': 'off', // Allow console in seed files, scripts, and tests
      '@typescript-eslint/no-explicit-any': 'off', // Allow any in test files
    },
  },
  {
    files: ['**/*.js', '**/*.mjs'],
    languageOptions: {
      globals: {
        module: 'writable',
        require: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
        global: 'readonly',
        exports: 'readonly',
        console: 'readonly',
      },
    },
  },
];
