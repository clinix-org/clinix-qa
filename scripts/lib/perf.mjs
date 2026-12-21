// Monta a chamada do k6 em Docker para o scripts/perf.mjs. Funções puras, testadas em scripts/test/perf.test.mjs.
import { readdirSync } from 'node:fs';
import { sep } from 'node:path';

/** Imagem oficial do k6 fixada por digest: a mesma versão na máquina local e na CI. */
export const PERF_IMAGE =
  'grafana/k6:2.4.0@sha256:d41bb79cd8de5a7ad619b53570e3712633e8bff0937010a5c6c57a4747e7a276';

export const PROFILES = ['smoke', 'load', 'stress', 'volume'];

/** Variáveis repassadas ao container pelo nome; o valor vai pelo ambiente, nunca pela linha de comando. */
export const PASSTHROUGH = [
  'API_URL',
  'QA_LOCAL_DB_CONFIRMED',
  'QA_ADMIN_EMAIL',
  'QA_ADMIN_PASSWORD',
  'PERF_PROFILE',
  'PERF_VUS',
  'PERF_DURATION',
  'PERF_STEPS',
  'PERF_RATES',
  'PERF_STEP_DURATION',
  'PERF_MAX_VUS',
  'PERF_USERS',
  'PERF_VOLUME',
  'PERF_BACKEND_SHA',
  'PERF_QA_SHA',
  'PERF_MACHINE',
  'PERF_IMAGE',
  'PERF_RESULTS_DIR',
  'PERF_ALERT_VUS',
  'PERF_ALERT_LOGIN_MS',
  'PERF_ALERT_READ_MS',
];

/** Scripts de cenário em performance/ (sem lib/ e sem a limpeza), no formato "auth/login". */
export function listScenarios(perfDir) {
  return readdirSync(perfDir, { recursive: true })
    .map(String)
    .filter((f) => f.endsWith('.js') && !f.split(/[\\/]/).includes('lib') && f !== 'cleanup.js')
    .map((f) => f.replace(/\.js$/, '').split(sep).join('/'))
    .sort();
}

/** Recusa alvo fora da máquina local e banco não confirmado (CLAUDE.md, regra 4). */
export function assertLocal(env) {
  const apiUrl = env.API_URL || 'http://localhost:8090';
  if (!['localhost', '127.0.0.1'].includes(new URL(apiUrl).hostname)) {
    throw new Error(
      'API_URL deve apontar para localhost. Carga fora da máquina local é bloqueada.',
    );
  }
  if (env.QA_LOCAL_DB_CONFIRMED !== 'true') {
    throw new Error(
      'Confirme que o banco do backend é local e defina QA_LOCAL_DB_CONFIRMED=true no .env.',
    );
  }
}

/** Argumentos do `docker run` para um script. */
export function dockerArgs({ script, perfDir, resultsDir, uid, gid }) {
  const args = ['run', '--rm', '--network', 'host'];
  if (uid !== undefined) args.push('--user', `${uid}:${gid}`);
  args.push('-v', `${perfDir}:/scripts:ro`, '-v', `${resultsDir}:/results`);
  for (const name of PASSTHROUGH) args.push('-e', name);
  args.push(PERF_IMAGE, 'run', '--quiet', `/scripts/${script}.js`);
  return args;
}

/** Interpreta "<script|all|cleanup> [perfil]". */
export function parseArgs(argv, scenarios) {
  const [target, profile = 'smoke'] = argv;
  if (!target) throw new Error(`Uso: npm run perf -- <script|all|cleanup> [${PROFILES.join('|')}]`);
  if (!PROFILES.includes(profile))
    throw new Error(`Perfil desconhecido: ${profile}. Use: ${PROFILES.join(', ')}.`);
  if (target === 'cleanup') return { scripts: ['cleanup'], profile };
  if (target === 'all') {
    if (profile !== 'smoke')
      throw new Error('"all" só roda o perfil smoke; os demais são um script por vez.');
    return { scripts: scenarios, profile };
  }
  const script = target.replace(/^performance\//, '').replace(/\.js$/, '');
  if (!scenarios.includes(script)) {
    throw new Error(`Script desconhecido: ${target}. Disponíveis: ${scenarios.join(', ')}.`);
  }
  return { scripts: [script], profile };
}
