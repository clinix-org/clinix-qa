// Configuração lida das variáveis de ambiente (repassadas pelo scripts/perf.mjs a partir do .env).
// Trava de segurança igual à do Playwright (src/config/env.ts): só localhost e banco confirmado como local.

function required(name) {
  const value = __ENV[name];
  if (!value)
    throw new Error(`Variável ausente: ${name}. Rode "npm run env:init" e preencha o .env.`);
  return value;
}

function localUrl(name, fallback) {
  const value = __ENV[name] || fallback;
  const host = value.replace(/^https?:\/\//, '').split(/[/:]/)[0];
  if (!['localhost', '127.0.0.1'].includes(host)) {
    throw new Error(
      `${name} deve apontar para localhost. Carga fora da máquina local é bloqueada.`,
    );
  }
  return value.replace(/\/$/, '');
}

if (__ENV.QA_LOCAL_DB_CONFIRMED !== 'true') {
  throw new Error('Confirme que o banco do backend é local e defina QA_LOCAL_DB_CONFIRMED=true.');
}

export const config = {
  apiUrl: localUrl('API_URL', 'http://localhost:8090'),
  admin: { email: required('QA_ADMIN_EMAIL'), password: required('QA_ADMIN_PASSWORD') },
};

/** Número inteiro de uma variável de ambiente, com valor padrão. */
export function intEnv(name, fallback) {
  const raw = __ENV[name];
  if (raw === undefined || raw === '') return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1)
    throw new Error(`${name} deve ser um inteiro positivo.`);
  return value;
}

/** Lista de inteiros separados por vírgula (ex.: PERF_STEPS=25,50,100). */
export function listEnv(name, fallback) {
  const raw = __ENV[name];
  if (!raw) return fallback;
  const values = raw.split(',').map((v) => Number(v.trim()));
  if (values.some((v) => !Number.isInteger(v) || v < 1)) {
    throw new Error(`${name} deve ser uma lista de inteiros positivos, ex.: 25,50,100.`);
  }
  return values;
}
