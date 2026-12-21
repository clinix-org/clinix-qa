// story: SCRUM-33
// feature: Busca de medicamentos
// case: deve manter o p95 da lista e da busca abaixo de 500 ms e os erros abaixo de 1% quando usuários consultam ao mesmo tempo
// case: deve manter o p95 do detalhe abaixo de 500 ms quando usuários abrem medicamentos ao mesmo tempo
//
// Massa conhecida: 30 medicamentos "[K6] Busca <execução> 000nn" (3 páginas de 10). O token é de
// um USER criado no preparo, para medir só a leitura (o login tem script próprio).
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
import { buildOptions, think } from '../lib/profiles.js';
import { summaryFor } from '../lib/summary.js';
import { TARGETS } from '../lib/targets.js';

const MODEL = 'open';
const SEED = 30;
export const options = buildOptions({
  endpoints: {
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
  const prefix = tagged(`Busca ${runId}`);
  const ids = createMedications(admin, prefix, SEED);
  const users = createUsers(admin, runId, 1);
  return { admin, users, ids, prefix, token: tokenFor(users[0].email, users[0].password) };
}

export default function ({ token, prefix, ids }) {
  const term = encodeURIComponent(prefix);
  checkPage(http.get(url('/medications'), auth(token, 'list')), 'lista');

  const search = http.get(url(`/medications?search=${term}`), auth(token, 'search'));
  checkPage(search, 'busca');
  check(search, { 'busca: acha os 30 da massa': (r) => field(r, 'totalElements') === SEED });

  const page = http.get(
    url(`/medications?search=${term}&pageNumber=2&sortOrder=desc`),
    auth(token, 'search-page'),
  );
  checkPage(page, 'página da busca');

  const id = ids[Math.floor(Math.random() * ids.length)];
  check(http.get(url(`/medications/${id}`), auth(token, 'detail')), {
    'detalhe: status 200': (r) => r.status === 200,
    'detalhe: devolve o medicamento pedido': (r) => field(r, 'id') === id,
  });
  think(MODEL);
}

export function teardown({ admin, ids, users }) {
  deleteMedications(admin, ids);
  deleteUsers(admin, users);
}

export const handleSummary = summaryFor('medications/search');
