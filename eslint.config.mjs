import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

// Regras do .claude/rules/playwright-tests.md que a máquina consegue garantir.
// O script `lint` roda com --max-warnings 0: aviso também reprova.
const syncRules = {
  'playwright/no-wait-for-timeout': 'error',
  'playwright/no-networkidle': 'error',
  'playwright/no-wait-for-selector': 'error',
  'playwright/no-element-handle': 'error',
  'playwright/no-force-option': 'error',
  'playwright/no-nth-methods': 'error',
  'playwright/no-eval': 'error',
  'playwright/no-page-pause': 'error',
  'playwright/missing-playwright-await': 'error',
};

export default tseslint.config(
  {
    ignores: [
      'node_modules',
      'playwright-report',
      'test-results',
      'specs',
      // Gerado localmente por extensão do VS Code (não versionado).
      '.github/modernize/**',
    ],
  },
  ...tseslint.configs.recommended,
  {
    ...playwright.configs['flat/recommended'],
    files: ['tests/**/*.ts'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      ...syncRules,
      'playwright/no-skipped-test': 'error',
      'playwright/no-conditional-in-test': 'error',
      'playwright/no-conditional-expect': 'error',
      'playwright/no-focused-test': 'error',
      'playwright/no-identical-title': 'error',
      'playwright/expect-expect': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: 'CallExpression[callee.property.name=/^toBe(Truthy|Falsy)$/]',
          message:
            'Asserção fraca: compare com o valor ou o formato esperado (toBe, toEqual, toMatch).',
        },
      ],
    },
  },
  {
    // Page Objects: as mesmas proibições de sincronização e de locator frágil dos testes.
    files: ['src/pages/**/*.ts'],
    plugins: playwright.configs['flat/recommended'].plugins,
    rules: syncRules,
  },
  {
    files: ['tests/**/*.ts', 'src/**/*.ts'],
    rules: { 'no-console': 'error' },
  },
);
