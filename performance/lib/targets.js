// Metas provisórias do QA (knowledge/performance-targets.md). Mudar um valor aqui exige mudar lá também.
// São p95 em milissegundos; a taxa de erro vale para todos os endpoints.

export const TARGETS = {
  login: 1000, // login: hash de senha (BCrypt) custa CPU
  read: 500, // leitura: lista, busca, detalhe, opções, sessão
  write: 800, // escrita: cadastro, edição e exclusão
};

// Alerta de regressão (aprovado pelo responsável em 2026-12-21): na carga de referência (load com
// 200 usuários ou mais), p95 acima destes valores indica que o sistema piorou em relação à linha de
// base de 2026-12-20 (login ~105 ms, leitura ≤ 12 ms). Não reprova o teste: só avisa. Os valores
// valem para a máquina da linha de base; em outra máquina, ajuste por PERF_ALERT_*.
export const REGRESSION = {
  vus: Number(__ENV.PERF_ALERT_VUS || 200),
  login: Number(__ENV.PERF_ALERT_LOGIN_MS || 200),
  read: Number(__ENV.PERF_ALERT_READ_MS || 50),
};

export const MAX_ERROR_RATE = 0.01; // abaixo de 1% de respostas com erro
export const MIN_CHECK_RATE = 0.99; // ao menos 99% das verificações aprovadas
