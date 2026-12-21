// story: SCRUM-1
// feature: Login
// case: deve manter o p95 do login abaixo de 1 s e os erros abaixo de 1% quando usuários fazem login ao mesmo tempo
//
// Hipótese H1: o login confere a senha com BCrypt, que custa CPU de propósito; com muitos logins
// simultâneos a fila cresce. Modelo aberto no stress (requisições por segundo).
import { check } from 'k6';
import { adminToken, createUsers, deleteUsers, field, login, newRunId } from '../lib/api.js';
import { intEnv } from '../lib/config.js';
import { buildOptions, think } from '../lib/profiles.js';
import { summaryFor } from '../lib/summary.js';
import { TARGETS } from '../lib/targets.js';

const MODEL = 'open';
export const options = buildOptions({
  endpoints: { login: TARGETS.login },
  model: MODEL,
  loadVus: 20,
});

export function setup() {
  const token = adminToken();
  return { token, users: createUsers(token, newRunId(), intEnv('PERF_USERS', 10)) };
}

export default function ({ users }) {
  const user = users[Math.floor(Math.random() * users.length)];
  const res = login(user.email, user.password);
  check(res, {
    'login: status 200': (r) => r.status === 200,
    'login: token JWT na resposta': (r) => /^[\w-]+\.[\w-]+\.[\w-]+$/.test(field(r, 'token') ?? ''),
  });
  think(MODEL);
}

export function teardown({ token, users }) {
  deleteUsers(token, users);
}

export const handleSummary = summaryFor('auth/login');
