// Resumo de fim de teste: tabela em Markdown na saída (pronta para colar em docs/test-runs/)
// e o JSON completo em PERF_RESULTS_DIR, com perfil, SHAs e máquina repassados pelo scripts/perf.mjs.
import { PROFILE } from './profiles.js';

const ms = (v) => (typeof v === 'number' ? `${Math.round(v)} ms` : '—');
const pct = (v) => (typeof v === 'number' ? `${(v * 100).toFixed(2)}%` : '—');
const verdict = (metric) =>
  metric && metric.thresholds
    ? Object.values(metric.thresholds).every((t) => t.ok)
      ? 'passou'
      : '**falhou**'
    : '—';

/** Separa "http_req_duration{name:login,step:25}" em métrica e tags. */
function parse(key) {
  const match = /^([^{]+)\{(.+)\}$/.exec(key);
  if (!match) return { metric: key, tags: {} };
  const tags = Object.fromEntries(match[2].split(',').map((pair) => pair.split(':')));
  return { metric: match[1], tags };
}

function rows(data) {
  const groups = new Map();
  for (const [key, metric] of Object.entries(data.metrics)) {
    const { metric: name, tags } = parse(key);
    if (!tags.name || Object.keys(tags).some((t) => !['name', 'step'].includes(t))) continue;
    const id = `${tags.step ?? ''}|${tags.name}`;
    const row = groups.get(id) ?? { step: tags.step, endpoint: tags.name };
    row[name] = metric;
    groups.set(id, row);
  }
  return [...groups.values()].sort(
    (a, b) => Number(a.step ?? 0) - Number(b.step ?? 0) || a.endpoint.localeCompare(b.endpoint),
  );
}

function markdown(script, data) {
  const meta = [
    `Script: performance/${script}.js | Perfil: ${PROFILE} | Duração: ${(data.state.testRunDurationMs / 1000).toFixed(0)} s`,
    `Usuários virtuais (máx.): ${data.metrics.vus_max?.values.max ?? '—'} | Requisições: ${data.metrics.http_reqs?.values.count ?? 0}` +
      ` (${(data.metrics.http_reqs?.values.rate ?? 0).toFixed(1)}/s) | Erros: ${pct(data.metrics.http_req_failed?.values.rate)}` +
      ` | Verificações: ${pct(data.metrics.checks?.values.rate)}` +
      ` | Iterações descartadas (API não acompanhou a taxa): ${data.metrics.dropped_iterations?.values.count ?? 0}`,
    `Backend: ${__ENV.PERF_BACKEND_SHA || '—'} | QA: ${__ENV.PERF_QA_SHA || '—'} | Máquina: ${__ENV.PERF_MACHINE || '—'}`,
  ];
  const all = rows(data);
  const table = (title, list, withStep) => [
    '',
    title,
    '',
    `| ${withStep ? 'Degrau | ' : ''}Endpoint | Req. | Mediana | p95 | p99 | Máx. | Erros | p95 | Erros |`,
    `|${withStep ? '---|' : ''}---|---|---|---|---|---|---|---|---|`,
    ...list.map((r) => {
      const d = r.http_req_duration?.values ?? {};
      const count = r.http_reqs?.values.count ?? '—';
      return (
        `| ${withStep ? `${r.step} | ` : ''}${r.endpoint} | ${count} | ${ms(d.med)} | ${ms(d['p(95)'])} | ` +
        `${ms(d['p(99)'])} | ${ms(d.max)} | ${pct(r.http_req_failed?.values.rate)} | ` +
        `${verdict(r.http_req_duration)} | ${verdict(r.http_req_failed)} |`
      );
    }),
  ];
  const lines = [
    ...meta,
    ...table(
      'Por endpoint (metas: p95 e erros)',
      all.filter((r) => !r.step),
      false,
    ),
  ];
  const steps = all.filter((r) => r.step);
  if (steps.length) lines.push(...table('Por degrau do stress', steps, true));
  lines.push(
    '',
    `Metas globais: erros ${verdict(data.metrics.http_req_failed)} | verificações ${verdict(data.metrics.checks)}`,
  );
  return lines.join('\n') + '\n';
}

/**
 * O k6 põe no resumo o retorno do setup(): token do ADMIN e senhas da massa. O JSON vai para
 * disco e para o artefato da CI (repositório público), então esse campo nunca é gravado.
 */
function withoutSetupData(data) {
  const copy = { ...data };
  delete copy.setup_data;
  return copy;
}

/** Gera o handleSummary de um script (ex.: summaryFor('auth/login')). */
export function summaryFor(script) {
  return function handleSummary(data) {
    const dir = __ENV.PERF_RESULTS_DIR || 'results';
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const file = `${dir}/${script.replace(/\//g, '-')}-${PROFILE}-${stamp}.json`;
    const meta = {
      script,
      profile: PROFILE,
      backendSha: __ENV.PERF_BACKEND_SHA || null,
      qaSha: __ENV.PERF_QA_SHA || null,
      machine: __ENV.PERF_MACHINE || null,
      k6Image: __ENV.PERF_IMAGE || null,
    };
    return {
      stdout: markdown(script, data),
      [file]: JSON.stringify({ meta, ...withoutSetupData(data) }, null, 1),
    };
  };
}
