// story: SCRUM-33
// feature: Volume de medicamentos
// case: deve manter o p95 da busca abaixo de 500 ms quando o cadastro tem 10.000 medicamentos
// case: deve manter o p95 da página de 100 itens abaixo de 500 ms quando o cadastro tem 10.000 medicamentos
//
// Hipóteses: H2 — a busca usa LIKE '%termo%' sobre o nome, que não usa índice e lê a tabela
// inteira; H3 — a composição de cada item é carregada à parte (N+1), então a página de 100
// pode custar muito mais que a de 10. Comparar com o medications/search.js (30 registros).
// PERF_VOLUME muda o tamanho do cadastro (padrão 10000; 200 no smoke). O preparo e a limpeza levam alguns minutos.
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
  newRunId,
  tagged,
  tokenFor,
  url,
} from '../lib/api.js';
import { intEnv } from '../lib/config.js';
import { buildOptions, PROFILE, think } from '../lib/profiles.js';
import { summaryFor } from '../lib/summary.js';
import { TARGETS } from '../lib/targets.js';

const MODEL = 'closed';
const VOLUME = intEnv('PERF_VOLUME', PROFILE === 'smoke' ? 200 : 10000); // smoke só confere o script
export const options = buildOptions({
  endpoints: {
    'volume-search-rare': TARGETS.read,
    'volume-search-wide': TARGETS.read,
    'volume-page-10': TARGETS.read,
    'volume-page-100': TARGETS.read,
  },
  model: MODEL,
  loadVus: 10,
  profiles: ['smoke', 'volume'],
});

export function setup() {
  const admin = adminToken();
  const runId = newRunId();
  const prefix = tagged(`Volume ${runId}`);
  const ids = createMedications(admin, prefix, VOLUME);
  const users = createUsers(admin, runId, 1);
  return { admin, users, ids, prefix, token: tokenFor(users[0].email, users[0].password) };
}

export default function ({ token, prefix }) {
  // Termo que acha um único registro: a busca ainda percorre a tabela toda.
  const rare = http.get(
    url(`/medications?search=${encodeURIComponent(`${prefix} 00042`)}`),
    auth(token, 'volume-search-rare'),
  );
  checkPage(rare, 'busca rara');
  check(rare, { 'busca rara: acha 1 registro': (r) => field(r, 'totalElements') === 1 });

  // Termo que acha o cadastro inteiro da execução: contagem grande e ordenação.
  const wide = http.get(
    url(`/medications?search=${encodeURIComponent(prefix)}`),
    auth(token, 'volume-search-wide'),
  );
  checkPage(wide, 'busca ampla');
  check(wide, { 'busca ampla: acha todo o volume': (r) => field(r, 'totalElements') === VOLUME });

  checkPage(
    http.get(url('/medications?pageSize=10'), auth(token, 'volume-page-10')),
    'página de 10',
  );
  const page100 = http.get(
    url('/medications?pageSize=100&sortBy=createdAt&sortOrder=desc'),
    auth(token, 'volume-page-100'),
  );
  checkPage(page100, 'página de 100');
  check(page100, {
    'página de 100: traz 100 itens': (r) => (field(r, 'content') ?? []).length === 100,
  });
  think(MODEL);
}

export function teardown({ admin, ids, users }) {
  deleteMedications(admin, ids);
  deleteUsers(admin, users);
}

export const handleSummary = summaryFor('medications/volume');
