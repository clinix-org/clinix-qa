// story: SCRUM-1
// feature: Jornada do colaborador
// case: deve manter o p95 de cada passo da jornada dentro da meta quando colaboradores navegam ao mesmo tempo
//
// Uma iteração é uma sessão de um colaborador (perfil USER): entra, carrega a sessão e as opções,
// abre a lista, busca, muda de página e abre um medicamento, pensando de 1 a 3 s entre os passos.
// Modelo fechado: o perfil stress sobe em degraus de usuários (PERF_STEPS, padrão 25,50,100,200).
import http from 'k6/http';
import { check } from 'k6';
import {
  adminToken,
  auth,
  checkPage,
  createMedications,
  createUsers,
  deleteMedications,
  deleteUsers,
  field,
  login,
  newRunId,
  tagged,
  url,
} from '../lib/api.js';
import { intEnv } from '../lib/config.js';
import { buildOptions, markStep, think } from '../lib/profiles.js';
import { summaryFor } from '../lib/summary.js';
import { TARGETS } from '../lib/targets.js';

const MODEL = 'closed';
const SEED = 30;
export const options = buildOptions({
  endpoints: {
    login: TARGETS.login,
    me: TARGETS.read,
    options: TARGETS.read,
    list: TARGETS.read,
    search: TARGETS.read,
    'search-page': TARGETS.read,
    detail: TARGETS.read,
  },
  model: MODEL,
  loadVus: 20,
});

export function setup() {
  const admin = adminToken();
  const runId = newRunId();
  const prefix = tagged(`Jornada ${runId}`);
  return {
    admin,
    prefix,
    ids: createMedications(admin, prefix, SEED),
    users: createUsers(admin, runId, intEnv('PERF_USERS', 10)),
  };
}

export default function ({ users, prefix }) {
  markStep(MODEL);
  const user = users[(__VU - 1) % users.length];
  const session = login(user.email, user.password);
  if (!check(session, { 'login: status 200': (r) => r.status === 200 })) return;
  const token = field(session, 'token');

  check(http.get(url('/auth/me'), auth(token, 'me')), {
    'sessão: status 200': (r) => r.status === 200,
    'sessão: perfil USER': (r) => (field(r, 'roles') ?? []).includes('USER'),
  });
  check(http.get(url('/medications/options'), auth(token, 'options')), {
    'opções: status 200': (r) => r.status === 200,
    'opções: traz as unidades': (r) => (field(r, 'units') ?? []).length > 0,
  });
  checkPage(http.get(url('/medications'), auth(token, 'list')), 'lista');
  think(MODEL);

  const term = encodeURIComponent(prefix);
  const search = http.get(url(`/medications?search=${term}`), auth(token, 'search'));
  checkPage(search, 'busca');
  think(MODEL);

  const page = http.get(
    url(`/medications?search=${term}&pageNumber=1`),
    auth(token, 'search-page'),
  );
  checkPage(page, 'página da busca');
  const items = field(page, 'content') ?? [];
  const chosen = items[Math.floor(Math.random() * items.length)];
  if (chosen) {
    check(http.get(url(`/medications/${chosen.id}`), auth(token, 'detail')), {
      'detalhe: status 200': (r) => r.status === 200,
      'detalhe: devolve o medicamento pedido': (r) => field(r, 'id') === chosen.id,
    });
  }
  think(MODEL);
}

export function teardown({ admin, ids, users }) {
  deleteMedications(admin, ids);
  deleteUsers(admin, users);
}

export const handleSummary = summaryFor('journeys/collaborator');
