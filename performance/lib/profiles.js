// Perfis de execução (PERF_PROFILE). Os números vêm de variáveis de ambiente para que cada pessoa
// rode com a capacidade da própria máquina; os padrões são hipótese até a medição de referência.
//
//   smoke   2 usuários virtuais por 30 s. Só confirma que o script e o ambiente funcionam.
//   load    sobe até PERF_VUS (padrão do script) em 1 min, mantém por PERF_DURATION (5m) e desce.
//   stress  degraus de PERF_STEP_DURATION (1m) cada, para achar onde o p95 estoura.
//           Modelo fechado (jornada): rampa contínua por PERF_STEPS usuários (25,50,100,200).
//           Modelo aberto (endpoint): um cenário por degrau de PERF_RATES iterações/s (10,25,50,100).
//   volume  PERF_VUS (10) por PERF_DURATION (2m) sobre um cadastro grande (só o script de volume).
//
// Modelo fechado: um número fixo de usuários, cada um espera a resposta e pensa antes do próximo
// passo (a jornada real). Modelo aberto: chegam N requisições por segundo, responda o sistema ou
// não; é o que mostra a fila se formando quando a API satura.
import { sleep } from 'k6';
import exec from 'k6/execution';
import { intEnv, listEnv } from './config.js';
import { MAX_ERROR_RATE, MIN_CHECK_RATE } from './targets.js';

export const PROFILE = __ENV.PERF_PROFILE || 'smoke';
const STEP_GAP_S = 10; // pausa entre degraus, para a fila do degrau anterior esvaziar

function seconds(duration) {
  const match = /^(\d+)(s|m)$/.exec(duration);
  if (!match) throw new Error(`Duração inválida: ${duration}. Use, por exemplo, 30s ou 5m.`);
  return Number(match[1]) * (match[2] === 'm' ? 60 : 1);
}

const STEP_RAMP_S = 15; // modelo fechado: subida até o degrau seguinte, fora da medição

function stressSteps(model) {
  return model === 'open'
    ? listEnv('PERF_RATES', [10, 25, 50, 100])
    : listEnv('PERF_STEPS', [25, 50, 100, 200]);
}

function stressScenarios(model) {
  const stepDuration = __ENV.PERF_STEP_DURATION || '1m';
  const steps = stressSteps(model);
  if (model !== 'open') {
    // Um cenário só, que sobe em rampa de degrau em degrau sem reiniciar os usuários: degraus
    // separados começariam com todos fazendo login no mesmo instante, e esse pico inicial
    // dominaria o p95. A tag `step` vem de markStep(), só no trecho estável de cada degrau.
    const stages = steps.flatMap((step) => [
      { duration: `${STEP_RAMP_S}s`, target: step },
      { duration: stepDuration, target: step },
    ]);
    stages.push({ duration: '15s', target: 0 });
    const main = { executor: 'ramping-vus', startVUs: 0, stages, gracefulRampDown: '30s' };
    return { scenarios: { main: { ...main, tags: { phase: 'main' } } }, steps };
  }
  const maxVus = intEnv('PERF_MAX_VUS', 200);
  const scenarios = {};
  steps.forEach((step, index) => {
    scenarios[`step_${step}`] = {
      executor: 'constant-arrival-rate',
      rate: step,
      timeUnit: '1s',
      duration: stepDuration,
      preAllocatedVUs: Math.min(step, maxVus),
      maxVUs: maxVus,
      startTime: `${index * (seconds(stepDuration) + STEP_GAP_S)}s`,
      tags: { phase: 'main', step: String(step) },
    };
  });
  return { scenarios, steps };
}

/**
 * Modelo fechado no stress: marca as próximas requisições do usuário virtual com o degrau em
 * curso (`step`), ou "ramp" durante a subida. Chamar no início de cada iteração.
 */
export function markStep(model) {
  if (PROFILE !== 'stress' || model === 'open') return;
  const hold = seconds(__ENV.PERF_STEP_DURATION || '1m');
  let elapsed = (Date.now() - exec.scenario.startTime) / 1000;
  let current = 'ramp';
  for (const step of stressSteps(model)) {
    if (elapsed < STEP_RAMP_S) break;
    elapsed -= STEP_RAMP_S;
    if (elapsed < hold) {
      current = String(step);
      break;
    }
    elapsed -= hold;
  }
  exec.vu.metrics.tags.step = current;
}

function scenariosFor(model, loadVus, profiles) {
  if (!profiles.includes(PROFILE)) {
    throw new Error(
      `Perfil "${PROFILE}" não se aplica a este script. Use: ${profiles.join(', ')}.`,
    );
  }
  const tags = { phase: 'main' };
  switch (PROFILE) {
    case 'smoke':
      return {
        scenarios: {
          main: { executor: 'constant-vus', vus: 2, duration: __ENV.PERF_DURATION || '30s', tags },
        },
      };
    case 'load': {
      const vus = intEnv('PERF_VUS', loadVus);
      const stages = [
        { duration: '1m', target: vus },
        { duration: __ENV.PERF_DURATION || '5m', target: vus },
        { duration: '30s', target: 0 },
      ];
      return {
        scenarios: {
          main: { executor: 'ramping-vus', startVUs: 0, stages, gracefulRampDown: '30s', tags },
        },
      };
    }
    case 'volume':
      return {
        scenarios: {
          main: {
            executor: 'constant-vus',
            vus: intEnv('PERF_VUS', 10),
            duration: __ENV.PERF_DURATION || '2m',
            tags,
          },
        },
      };
    case 'stress':
      return stressScenarios(model);
    default:
      throw new Error(`Perfil desconhecido: ${PROFILE}.`);
  }
}

/**
 * Opções do k6 para um script.
 * @param {object} spec
 * @param {Record<string, number>} spec.endpoints nome do endpoint (tag `name`) → meta de p95 em ms
 * @param {'open'|'closed'} spec.model modelo de carga usado no perfil stress
 * @param {number} spec.loadVus usuários virtuais padrão do perfil load
 * @param {string[]} [spec.profiles] perfis aceitos pelo script
 */
/** Metas de p95 do script em execução (endpoint → ms), usadas pelo resumo no alerta de regressão. */
export const ENDPOINT_TARGETS = {};

export function buildOptions({
  endpoints,
  model,
  loadVus,
  profiles = ['smoke', 'load', 'stress'],
}) {
  const { scenarios, steps = [] } = scenariosFor(model, loadVus, profiles);
  Object.assign(ENDPOINT_TARGETS, endpoints);
  const thresholds = {
    http_req_failed: [`rate<${MAX_ERROR_RATE}`],
    checks: [`rate>${MIN_CHECK_RATE}`],
  };
  for (const [name, p95] of Object.entries(endpoints)) {
    thresholds[`http_req_duration{name:${name}}`] = [`p(95)<${p95}`];
    thresholds[`http_req_failed{name:${name}}`] = [`rate<${MAX_ERROR_RATE}`];
    thresholds[`http_reqs{name:${name}}`] = ['count>=0']; // só para o resumo mostrar a contagem
    for (const step of steps) {
      thresholds[`http_req_duration{name:${name},step:${step}}`] = [`p(95)<${p95}`];
      thresholds[`http_req_failed{name:${name},step:${step}}`] = [`rate<${MAX_ERROR_RATE}`];
      thresholds[`http_reqs{name:${name},step:${step}}`] = ['count>=0'];
    }
  }
  return {
    scenarios,
    thresholds,
    summaryTrendStats: ['avg', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
    setupTimeout: '15m',
    teardownTimeout: '15m',
    userAgent: 'clinix-qa-k6',
  };
}

/**
 * Tempo de reflexão entre passos (1 a 3 s). No modelo aberto do stress não há pausa:
 * quem dita o ritmo é a taxa de chegada.
 */
export function think(model) {
  if (PROFILE === 'stress' && model === 'open') return;
  sleep(1 + Math.random() * 2);
}
