import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env.ts';

const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: {
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'setup',
      testMatch: 'setup/users.setup.ts',
      use: { baseURL: env.apiUrl, trace: 'off' },
    },
    // Pré-checagem do frontend: separada para que rodar só a API não exija a tela no ar.
    {
      name: 'setup-ui',
      testMatch: 'setup/frontend.setup.ts',
      use: { baseURL: env.baseUrl, trace: 'off' },
    },
    { name: 'api', testDir: './tests/api', dependencies: ['setup'], use: { baseURL: env.apiUrl } },
    {
      name: 'e2e',
      testDir: './tests/e2e',
      dependencies: ['setup', 'setup-ui'],
      use: { ...devices['Desktop Chrome'], baseURL: env.baseUrl },
    },
  ],
});
