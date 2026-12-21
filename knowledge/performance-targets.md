# Performance targets

O time não tem meta. Estas são metas **provisórias do QA**, a calibrar com o primeiro baseline; não são SLO do produto.

| Métrica | Meta | Origem |
|---|---|---|
| LCP / INP / CLS (p75) | até 2,5 s / 200 ms / 0,1 | Core Web Vitals, web.dev |
| Erros HTTP | abaixo de 1% | valor de exemplo da documentação do k6 |
| API de leitura, p95 | abaixo de 500 ms | escolha do QA, dentro do limite de 1 s da Nielsen Norman |
| Login, p95 | abaixo de 1 s | escolha do QA: hash de senha custa CPU; limite de 1 s da Nielsen Norman |
| Escrita, p95 | abaixo de 800 ms | escolha do QA |

- Não há dado de uso real nem estimativa do time (o sistema é open source). A carga de referência vem da capacidade: o stress em degraus acha onde o p95 estoura e o `load` fica em cerca de 50–70% desse ponto (decisão do responsável em 2026-12-20).
- Perfis: smoke com 2 VUs por 30 s; load com 20 VUs por 5 min na CI; stress em degraus de 25, 50, 100 e 200 usuários (jornada) ou de 10, 25, 50 e 100 req/s (endpoint), só local. Valores em `performance/lib/profiles.js`, mudados por variável.
- Os valores da tabela também estão em `performance/lib/targets.js`; mudar um exige mudar o outro.
- Web Vitals são medidos em campo; em laboratório servem como tendência (INP exige interação).
- **Metas mantidas** após a linha de base de 2026-12-20 (decisão do responsável em 2026-12-21): folga de 7× no login e de 20× ou mais na leitura com 200 usuários.
- **Alerta de regressão** (decisão do responsável em 2026-12-21): no `load` com 200 usuários ou mais, p95 do login acima de 200 ms ou de qualquer leitura acima de 50 ms. Não reprova: o resumo do k6 imprime "ALERTA DE REGRESSÃO" e grava em `meta.regression` no JSON. Os limites valem para a máquina da linha de base (8 CPU, 39 GB); em outra, ajustar por `PERF_ALERT_LOGIN_MS`, `PERF_ALERT_READ_MS` e `PERF_ALERT_VUS`. Valores em `performance/lib/targets.js` (`REGRESSION`).
- Estouro na CI é alerta até haver 5 baselines estáveis. Depois, propor gate e aguardar OK.
