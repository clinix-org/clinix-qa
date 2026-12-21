// Chamadas à API do Clinix e massa sintética do k6.
// Etiqueta de origem [K6] (knowledge/environments-and-test-data.md): nome "[K6] …" e e-mail "qa.k6.…@clinix.com".
// Cada script apaga a própria massa no teardown e nunca apaga registro sem a etiqueta.
import http from 'k6/http';
import { check, fail } from 'k6';
import { config } from './config.js';

export const SOURCE_TAG = '[K6]';
const JSON_HEADERS = { 'Content-Type': 'application/json' };
// Requisições de preparo e limpeza levam a tag name=setup e ficam fora das metas por endpoint.
const BATCH = 25; // requisições paralelas ao criar ou apagar massa

/** Identificador curto da execução: separa a massa de duas execuções simultâneas. */
export const newRunId = () => crypto.randomUUID().slice(0, 8);
export const tagged = (text) => `${SOURCE_TAG} ${text}`;
const randomPin = () => String(100000 + Math.floor(Math.random() * 900000)); // senha: 6 dígitos

export const url = (path) => `${config.apiUrl}${path}`;
export const auth = (token, name) => ({
  headers: { ...JSON_HEADERS, Authorization: `Bearer ${token}` },
  tags: { name },
});

/** POST /auth/login. Devolve a resposta; quem chama decide a tag e as verificações. */
export function login(email, password, name = 'login') {
  return http.post(url('/auth/login'), JSON.stringify({ username: email, password }), {
    headers: JSON_HEADERS,
    tags: { name },
  });
}

/** Token de um usuário, para o preparo. Interrompe o teste se o login falhar. */
export function tokenFor(email, password) {
  const res = login(email, password, 'setup');
  if (res.status !== 200)
    fail(`Login de preparo recusado (HTTP ${res.status}). Confira o ADMIN no .env.`);
  return res.json('token');
}

export const adminToken = () => tokenFor(config.admin.email, config.admin.password);

function inBatches(items, build) {
  const responses = [];
  for (let i = 0; i < items.length; i += BATCH) {
    responses.push(...http.batch(items.slice(i, i + BATCH).map(build)));
  }
  return responses;
}

/** Cria `count` usuários USER ativos, com senha aleatória de 6 dígitos. */
export function createUsers(token, runId, count) {
  const users = Array.from({ length: count }, (_, i) => ({
    nome: tagged(`Colaborador ${runId} ${i + 1}`),
    usuario: `qa.k6.${runId}.${i + 1}@clinix.com`,
    senha: randomPin(),
    role: 'USER',
    ativo: true,
  }));
  const responses = inBatches(users, (u) => [
    'POST',
    url('/users'),
    JSON.stringify(u),
    auth(token, 'setup'),
  ]);
  return responses.map((res, i) => {
    if (res.status !== 201 && res.status !== 200)
      fail(`Cadastro de usuário de teste recusado (HTTP ${res.status}).`);
    return { id: res.json('id'), email: users[i].usuario, password: users[i].senha };
  });
}

export function deleteUsers(token, users) {
  inBatches(users, (u) => ['DELETE', url(`/users/${u.id}`), null, auth(token, 'setup')]);
}

/** Medicamento sintético e válido; a dosagem distinta evita a regra de duplicidade. */
export function medicationPayload(name, index = 0) {
  return {
    medicationName: name,
    activeIngredient: [{ name: 'Princípio K6', dosage: index + 1, unitMeasurement: 'mg' }],
    category: 'ANALGESIC',
    presentationFormat: 'TABLET',
    manufacturer: tagged('Fabricante K6'),
  };
}

/** Cria `count` medicamentos "<prefixo> 00001…" e devolve os ids. */
export function createMedications(token, prefix, count) {
  const names = Array.from(
    { length: count },
    (_, i) => `${prefix} ${String(i + 1).padStart(5, '0')}`,
  );
  const responses = inBatches(names, (name, i) => [
    'POST',
    url('/medications'),
    JSON.stringify(medicationPayload(name, i)),
    auth(token, 'setup'),
  ]);
  return responses.map((res) => {
    if (res.status !== 201) fail(`Cadastro de medicamento de teste recusado (HTTP ${res.status}).`);
    return res.json('id');
  });
}

export function deleteMedications(token, ids) {
  inBatches(ids, (id) => ['DELETE', url(`/medications/${id}`), null, auth(token, 'setup')]);
}

/** Ids de todos os medicamentos cujo nome contém `term`, página a página. */
export function findMedicationIds(token, term) {
  const ids = [];
  for (let page = 0; ; page++) {
    const query = `search=${encodeURIComponent(term)}&pageNumber=${page}&pageSize=100&sortBy=id`;
    const res = http.get(url(`/medications?${query}`), auth(token, 'setup'));
    if (res.status !== 200) break;
    ids.push(...res.json('content').map((m) => m.id));
    if (res.json('lastPage')) break;
  }
  return ids;
}

/** Apaga só medicamentos com a etiqueta [K6] e o termo informado (sobras de execução interrompida). */
export function deleteTaggedMedications(token, term) {
  if (!term.startsWith(SOURCE_TAG))
    throw new Error(`Limpeza recusada: o termo deve começar com ${SOURCE_TAG}.`);
  const ids = findMedicationIds(token, term);
  deleteMedications(token, ids);
  return ids.length;
}

/** Campo do corpo JSON, ou undefined se o corpo não for JSON (erro 5xx em HTML, conexão recusada). */
export function field(res, path) {
  try {
    return path === undefined ? res.json() : res.json(path);
  } catch {
    return undefined;
  }
}

/** Verificações comuns de uma página de medicamentos. */
export function checkPage(res, label) {
  return check(res, {
    [`${label}: status 200`]: (r) => r.status === 200,
    [`${label}: página com content e totalElements`]: (r) =>
      Array.isArray(field(r, 'content')) && typeof field(r, 'totalElements') === 'number',
  });
}
