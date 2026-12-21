// story: SCRUM-21
// feature: Escrita de medicamentos
// case: deve manter o p95 de cadastro, edição e exclusão abaixo de 800 ms quando administradores escrevem ao mesmo tempo
//
// Cada iteração cria, edita e apaga o próprio medicamento: dois usuários virtuais nunca editam o
// mesmo registro, então a regra de conflito de edição (409) não entra na medida.
// Poucos ADMINs usam o sistema: o perfil load usa 5 usuários virtuais por padrão.
import http from 'k6/http';
import { check } from 'k6';
import {
  adminToken,
  auth,
  deleteTaggedMedications,
  field,
  medicationPayload,
  newRunId,
  tagged,
  url,
} from '../lib/api.js';
import { buildOptions, markStep, think } from '../lib/profiles.js';
import { summaryFor } from '../lib/summary.js';
import { TARGETS } from '../lib/targets.js';

const MODEL = 'closed';
export const options = buildOptions({
  endpoints: { create: TARGETS.write, update: TARGETS.write, delete: TARGETS.write },
  model: MODEL,
  loadVus: 5,
});

export function setup() {
  return { token: adminToken(), prefix: tagged(`Escrita ${newRunId()}`) };
}

export default function ({ token, prefix }) {
  markStep(MODEL);
  const payload = medicationPayload(`${prefix} ${__VU}-${__ITER}`);
  const created = http.post(url('/medications'), JSON.stringify(payload), auth(token, 'create'));
  const ok = check(created, {
    'cadastro: status 201': (r) => r.status === 201,
    'cadastro: devolve o id': (r) => typeof field(r, 'id') === 'number',
  });
  if (!ok) return;
  const id = field(created, 'id');

  // A edição com controle de concorrência (SCRUM-23) exige o updatedAt atual; antes dela, não há o campo.
  const updatedAt = field(created, 'updatedAt');
  const query = updatedAt ? `?updatedAt=${encodeURIComponent(updatedAt)}` : '';
  const edited = { ...payload, manufacturer: tagged('Fabricante K6 editado') };
  check(
    http.put(url(`/medications/${id}${query}`), JSON.stringify(edited), auth(token, 'update')),
    {
      'edição: status 200': (r) => r.status === 200,
      'edição: grava o fabricante novo': (r) => field(r, 'manufacturer') === edited.manufacturer,
    },
  );

  check(http.del(url(`/medications/${id}`), null, auth(token, 'delete')), {
    'exclusão: status 204': (r) => r.status === 204,
  });
  think(MODEL);
}

// Sobras de iterações interrompidas no meio (ex.: fim do tempo entre o cadastro e a exclusão).
export function teardown({ token, prefix }) {
  deleteTaggedMedications(token, prefix);
}

export const handleSummary = summaryFor('medications/write');
