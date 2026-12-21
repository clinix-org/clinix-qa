# Desempenho da API (k6) — SCRUM-1, SCRUM-20, SCRUM-21, SCRUM-33
Risco: Médio (P2 × I2: sem dado de uso real nem meta do time, metas provisórias do QA; lentidão no login ou na busca para o fluxo principal, com contorno de esperar) | Base: `knowledge/performance-targets.md` (metas provisórias do QA; não há SLO do produto) | Oráculo: thresholds de p95 e taxa de erro por endpoint em `performance/lib/targets.js`, e checks de status e formato da resposta | Técnicas: error guessing (hipóteses H1–H5 lidas no código), perfis de carga (smoke, load, stress em degraus, volume)
Coberto no backend: nenhum (o backend não tem teste de desempenho)
Plano aprovado pelo responsável em 2026-12-20: registro só no repositório (fora do Qase), carga de referência tirada da capacidade, stress local com degraus até 100 usuários ou mais. Como rodar: `performance/README.md`.

| OK | Comportamento esperado | Técnica | Onde | Suíte/CI |
|---|---|---|---|---|
| [x] | deve manter o p95 do login abaixo de 1 s e os erros abaixo de 1% quando usuários fazem login ao mesmo tempo | Error guessing (H1) | k6 `auth/login.js` | smoke noturno; stress manual |
| [x] | deve manter o p95 de cada passo da jornada dentro da meta quando colaboradores navegam ao mesmo tempo | Error guessing (H1) | k6 `journeys/collaborator.js` | smoke noturno; load manual |
| [x] | deve manter o p95 da lista e da busca abaixo de 500 ms e os erros abaixo de 1% quando usuários consultam ao mesmo tempo | Error guessing (H2) | k6 `medications/search.js` | smoke noturno; stress manual |
| [x] | deve manter o p95 do detalhe abaixo de 500 ms quando usuários abrem medicamentos ao mesmo tempo | Partição | k6 `medications/search.js` | smoke noturno |
| [x] | deve manter o p95 da busca abaixo de 500 ms quando o cadastro tem 10.000 medicamentos | Error guessing (H2) | k6 `medications/volume.js` | volume manual |
| [x] | deve manter o p95 da página de 100 itens abaixo de 500 ms quando o cadastro tem 10.000 medicamentos | Error guessing (H3) + Valor limite (página de 10 e 100) | k6 `medications/volume.js` | volume manual |
| [x] | deve manter o p95 de cadastro, edição e exclusão abaixo de 800 ms quando administradores escrevem ao mesmo tempo | Error guessing (H4) | k6 `medications/write.js` | smoke noturno; load manual |
| [x] | deve manter o p95 da lista e da busca de usuários abaixo de 500 ms quando administradores consultam ao mesmo tempo | Error guessing (H5) | k6 `users/list.js` | smoke noturno |

## Hipóteses (lidas no código do backend `develop` @ `7522778`)
| Hipótese | Resultado em 2026-12-20 |
|---|---|
| H1: o login confere a senha com BCrypt, que custa CPU; com muitos logins simultâneos a fila cresce | **Confirmada.** O login isolado aguenta cerca de 80 req/s (p95 de 122 ms); a 90 req/s o p95 vai a 2,3 s, com a CPU do backend em ~770% de 800%. É o primeiro gargalo da jornada |
| H2: a busca usa `lower(nome) LIKE '%termo%'`, sem índice | Crescimento leve: p95 de ~20 ms com 30 registros e de 37–50 ms com 10.000. Longe da meta nesse volume |
| H3: a composição de cada item é carregada à parte (N+1) | **Não confirmada** com 10.000: a página de 100 itens (p95 de 9 ms) não foi mais lenta que a de 10 (15 ms) |
| H4: a escrita conflita quando há edições simultâneas | Fora da medida por desenho: cada usuário virtual edita o próprio registro. O 409 é coberto nos testes funcionais |
| H5: a lista de usuários não é paginada | Sem efeito com a massa atual (p95 de 17 ms). Rever se a base de usuários crescer |

## Capacidade local (stress)
Máquina: 8 CPU Intel i7-7740X, 39 GB; k6 e API na mesma máquina. Backend `develop` @ `7522778`, PostgreSQL 18, `JPA_SHOW_SQL=false`.

| Cenário | Último degrau dentro da meta | Primeiro degrau reprovado |
|---|---|---|
| Login isolado (modelo aberto) | 80 req/s: p95 de 122 ms | 90 req/s: p95 de 2.267 ms, 107 iterações descartadas |
| Jornada do colaborador (modelo fechado, rampa contínua) | 400 usuários: login com p95 de 802 ms | 500 usuários: login com 2.332 ms e lista com 747 ms; a vazão para de crescer em 600 |

Carga de referência local: **200 usuários** na jornada (50% do último degrau aprovado; o lado conservador, porque o k6 divide a CPU com a API). Na CI, 20 usuários.

## Medições de referência (load)
Jornada: 200 usuários (`PERF_VUS=200`, 50 contas USER), 1 min de subida + 5 min + 30 s de descida. Escrita: 5 ADMINs, mesmo perfil. p95 em ms; erros em todas as rodadas: 0,00%; verificações: 100%.

| Rodada (2026-12-20/21) | req/s | login | me | options | list | search | search-page | detail | create | update | delete | CPU máx. do backend |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 202,1 | 135 | 7 | 6 | 9 | 12 | 12 | 10 | 23 | 16 | 13 | 439% |
| 2 | 201,4 | 105 | 3 | 2 | 3 | 10 | 10 | 8 | 22 | 15 | 13 | 373% |
| 3 | 202,5 | 102 | 2 | 2 | 3 | 10 | 10 | 8 | 22 | 15 | 13 | 368% |
| 4 | 203,0 | 103 | 2 | 2 | 3 | 10 | 10 | 8 | 22 | 15 | 13 | 350% |
| 5 | 203,1 | 101 | 2 | 2 | 3 | 10 | 10 | 8 | 22 | 16 | 13 | 361% |
| Meta | — | 1000 | 500 | 500 | 500 | 500 | 500 | 500 | 800 | 800 | 800 | — |

Estável: da 2ª à 5ª rodada, variação de até 4 ms. A 1ª é mais alta porque a JVM do backend acabara de subir (aquecimento do JIT): medir sempre depois de uma rodada de aquecimento.
Decisão do responsável em 2026-12-21: metas mantidas (folga de 7× no login e de 20× ou mais na leitura com 200 usuários) e **alerta de regressão** no `load` com 200 usuários ou mais: p95 do login acima de 200 ms ou da leitura acima de 50 ms, nesta máquina. O alerta não reprova; aparece no resumo do k6 e no JSON. Provado em 2026-12-21: "nenhum" com o login em 93 ms e disparado com o limite rebaixado para 50 ms (`PERF_ALERT_LOGIN_MS=50`).

Fora do escopo: soak e spike (nenhum risco justifica hoje), Web Vitals (INP exige interação; Lighthouse ou Playwright depois), produção e qualquer ambiente compartilhado.
Riscos restantes / dúvidas: as metas são do QA, não do produto; o número local não diz quanto a produção aguenta; a CI ainda não tem 5 execuções estáveis, então estouro lá é só alerta.
Veredito: LIBERADO para uso como linha de base — 2026-12-20, backend `develop` @ `7522778`, frontend não usado (só API), registro em `../test-runs/2026-12-20-performance-baseline.md`.
