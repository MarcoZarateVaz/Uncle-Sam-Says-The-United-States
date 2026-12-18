import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  { ignores: ['dist', 'dev-dist', 'node_modules', 'graphify-out', 'playwright-report', 'test-results'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // Capas (ADR-004): los motores no importan UI, servicios ni base de datos.
      'no-restricted-imports': 'off',
    },
  },
  {
    // Pruebas y scripts de Node: se permiten aserciones no nulas y globales de Node.
    files: ['**/*.test.{ts,tsx}', 'src/**/testHelpers.ts', 'scripts/**/*.{ts,mjs}', 'e2e/**/*.ts', '*.config.{ts,js}'],
    languageOptions: { globals: { URL: 'readonly', console: 'readonly', process: 'readonly' } },
    rules: { '@typescript-eslint/no-non-null-assertion': 'off' },
  },
  {
    files: ['src/engines/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'react',
                'react-dom',
                'dexie',
                '**/features/**',
                '**/components/**',
                '**/database/**',
                '**/services/**',
              ],
              message: 'Los motores son TypeScript puro (ADR-004).',
            },
          ],
        },
      ],
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Usa el Random con semilla (C05).' },
        { object: 'Date', property: 'now', message: 'Usa el Clock inyectado.' },
      ],
      'no-restricted-syntax': [
        'error',
        { selector: "NewExpression[callee.name='Date'][arguments.length=0]", message: 'Usa el Clock inyectado.' },
      ],
    },
  },
);
