---
paths:
  - "performance/**"
---
# Performance — k6

- Playwright não gera carga. k6 fica em `performance/`, no mesmo repositório, e roda pela imagem Docker fixada por digest em `scripts/lib/perf.mjs` (`npm run perf -- <script> <perfil>`). Trocar a versão é trocar o digest, com teste.
- Só ambiente descartável ou local. Carga em ambiente compartilhado ou em produção exige OK explícito com data, alvo e limite. O executor e `performance/lib/config.js` recusam alvo fora de localhost e banco não confirmado.
- Perfis (`performance/lib/profiles.js`): `smoke` (2 VUs, 30 s), `load` (carga de referência), `stress` (degraus, só manual) e `volume` (cadastro grande, só no script de volume). Os números vêm de variáveis (`PERF_VUS`, `PERF_STEPS`, `PERF_RATES`, `PERF_DURATION`). Não criar soak/spike sem risco que justifique.
- Variável própria usa o prefixo `PERF_`, nunca `K6_`: o k6 lê `K6_VUS`, `K6_DURATION`, `K6_ITERATIONS` e outras como opção dele e atropela os cenários (visto em 2026-12-20). `scripts/test/perf.test.mjs` garante isso.
- Modelo fechado (usuários com pausa de 1–3 s) para a jornada; modelo aberto (requisições por segundo) para o stress por endpoint.
- Todo script tem `thresholds` (p95 e taxa de erro por endpoint, via `buildOptions`) e `checks` de status e de formato da resposta. Requisições de preparo usam a tag `name: setup` e ficam fora das metas.
- Metas e alerta de regressão em `knowledge/performance-targets.md` e `performance/lib/targets.js`, sempre iguais. O alerta (`REGRESSION`) só avisa, nunca reprova; mudar limite exige OK do responsável.
- Massa conhecida e sintética com a etiqueta `[K6]`, criada no `setup` e apagada no `teardown`. Sobra: `npm run perf -- cleanup`, que só apaga o que tem a etiqueta.
- Endpoints reais: `POST /auth/login`, `GET /auth/me`, `GET /medications` (`search`, `pageNumber`, `pageSize`, `sortBy`, `sortOrder`), `/medications/options`, `/medications/{id}`, escrita ADMIN em `/medications` e `GET /users`.
- Antes de medir no backend local: rodar na `develop` com `JPA_SHOW_SQL=false` (o perfil `local` grava cada SQL no log e distorce a latência).
- Runner da CI é compartilhado: resultado serve de tendência, não de capacidade de produção.
- Registro: o desempenho não é espelhado no Qase. Casos no cabeçalho do script (catálogo), plano em `docs/features/performance.md`, resultado em `docs/test-runs/` com a tabela que o k6 imprime: commit testado, massa, máquina, perfil e resultado. O JSON bruto fica em `performance/results/` (fora do Git) ou no artefato da CI.
- O retorno do `setup()` (token do ADMIN, senhas da massa) nunca vai para o JSON nem para a saída: `summaryFor` remove o `setup_data`. Não logar token, senha nem corpo de login.
- Prova de falha de um script novo: um degrau do stress que estoura a meta ou o backend parado no meio da execução.
