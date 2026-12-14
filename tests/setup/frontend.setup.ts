import { test as setup, expect } from '@playwright/test';
import { env } from '../../src/config/env.ts';
import { responds } from '../../src/config/preflight.ts';

// Projeto setup-ui: só a interface depende dele, então rodar apenas a API não exige o frontend.
setup('deve alcançar o frontend quando a suíte de interface começa', async ({ request }) => {
  expect(
    await responds(request, env.baseUrl),
    `Frontend não responde em ${env.baseUrl} (Docker = 8091, Vite = 5173).`,
  ).toBe(true);
});
