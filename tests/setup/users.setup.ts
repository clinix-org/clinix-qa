import { test as setup, expect } from '../../src/fixtures/test.ts';
import { env } from '../../src/config/env.ts';
import { responds } from '../../src/config/preflight.ts';
import { getUser } from '../../src/data/users.ts';
import { JWT_PATTERN } from '../../src/schemas/auth.ts';

setup(
  'deve preparar os usuários USER e inativo quando o ADMIN autentica',
  async ({ api, request }) => {
    expect(
      await responds(request, env.apiUrl),
      `API não responde em ${env.apiUrl} (Docker = 8090). Suba o backend antes dos testes.`,
    ).toBe(true);
    const admin = getUser('admin');
    const token = await api.getToken(admin.usuario, admin.senha);
    expect(token, 'o ADMIN do ambiente deve conseguir autenticar').toMatch(JWT_PATTERN);
    await api.ensureUser(token, getUser('user'));
    await api.ensureUser(token, getUser('inactive'));
  },
);
