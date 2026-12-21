// story: SCRUM-20
// feature: Lista de usuários
// case: deve manter o p95 da lista e da busca de usuários abaixo de 500 ms quando administradores consultam ao mesmo tempo
//
// Hipótese H5: a lista de usuários não é paginada e a busca usa LIKE nos dois campos; risco baixo
// (só ADMIN usa), então o perfil load usa 5 usuários virtuais por padrão.
import http from 'k6/http';
import { check } from 'k6';
import { adminToken, auth, field, url } from '../lib/api.js';
import { buildOptions, markStep, think } from '../lib/profiles.js';
import { summaryFor } from '../lib/summary.js';
import { TARGETS } from '../lib/targets.js';

const MODEL = 'closed';
export const options = buildOptions({
  endpoints: { 'users-list': TARGETS.read, 'users-search': TARGETS.read },
  model: MODEL,
  loadVus: 5,
});

export function setup() {
  return { token: adminToken() };
}

export default function ({ token }) {
  markStep(MODEL);
  check(http.get(url('/users'), auth(token, 'users-list')), {
    'lista de usuários: status 200': (r) => r.status === 200,
    'lista de usuários: devolve uma lista': (r) => Array.isArray(field(r)),
  });
  check(http.get(url('/users?search=clinix'), auth(token, 'users-search')), {
    'busca de usuários: status 200': (r) => r.status === 200,
    'busca de usuários: devolve uma lista': (r) => Array.isArray(field(r)),
  });
  think(MODEL);
}

export const handleSummary = summaryFor('users/list');
