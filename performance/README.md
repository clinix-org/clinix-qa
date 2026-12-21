# Testes de desempenho (k6)

Testes de carga da API do Clinix com [k6](https://grafana.com/docs/k6/latest/). Rodam pela imagem Docker oficial, fixada por digest: não é preciso instalar o k6, e a versão é a mesma na sua máquina e na CI.

> Só contra a API **local** (`localhost`). O executor recusa outro endereço e exige `QA_LOCAL_DB_CONFIRMED=true`. Nunca rode carga em um ambiente que não é seu.

## Como rodar

Pré-requisitos: Docker, o backend rodando em `http://localhost:8090` e o `.env` do clinix-qa preenchido (`npm run env:init`, veja o README principal).

```bash
npm run perf -- all                              # smoke de todos os scripts (2 usuários, 30 s cada)
npm run perf -- auth/login smoke                 # um script, um perfil
npm run perf -- journeys/collaborator load       # carga de referência (20 usuários, 5 min)
PERF_VUS=100 npm run perf -- journeys/collaborator load
npm run perf -- journeys/collaborator stress     # degraus de 25, 50, 100 e 200 usuários
PERF_RATES=60,70,80,90 npm run perf -- auth/login stress
npm run perf -- medications/volume volume        # busca com 10.000 medicamentos
npm run perf -- cleanup                          # apaga a massa [K6] de uma execução interrompida
```

Para medir de verdade, desligue o log de SQL do backend (`JPA_SHOW_SQL=false`): o perfil `local` grava cada consulta e deixa a API mais lenta.

## Scripts

| Script                     | O que mede                                                                                                | Hipótese que investiga                                                       |
| -------------------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `auth/login.js`            | `POST /auth/login`                                                                                        | O BCrypt custa CPU de propósito: muitos logins simultâneos formam fila       |
| `journeys/collaborator.js` | Sessão de um colaborador: login → sessão → opções → lista → busca → página → detalhe, com pausas de 1–3 s | A jornada real, passo a passo                                                |
| `medications/search.js`    | Lista, busca, página e detalhe com 30 medicamentos                                                        | Linha de base da leitura                                                     |
| `medications/volume.js`    | Busca e páginas de 10 e 100 itens com 10.000 medicamentos                                                 | `LIKE '%termo%'` lê a tabela inteira; composição carregada item a item (N+1) |
| `medications/write.js`     | Cadastro, edição e exclusão (ADMIN)                                                                       | Custo da escrita com auditoria                                               |
| `users/list.js`            | Lista e busca de usuários (ADMIN)                                                                         | A lista não é paginada                                                       |

Cada script cria a própria massa no `setup` (nome `[K6] …`, e-mail `qa.k6.…@clinix.com`) e a apaga no `teardown`.

## Perfis

| Perfil   | Carga                                                            | Para quê                                         |
| -------- | ---------------------------------------------------------------- | ------------------------------------------------ |
| `smoke`  | 2 usuários virtuais por 30 s                                     | O script e o ambiente funcionam?                 |
| `load`   | sobe até `PERF_VUS` em 1 min, mantém por `PERF_DURATION` (5m)    | Medição de referência e comparação entre versões |
| `stress` | degraus em sequência, 1 min cada (`PERF_STEP_DURATION`)          | Onde o p95 estoura (ponto de saturação)          |
| `volume` | `PERF_VUS` (10) por 2 min sobre `PERF_VOLUME` (10.000) registros | O cadastro grande deixa a busca lenta?           |

Dois modelos de carga, nos termos da documentação do k6:

- **Fechado** (jornada, escrita): um número fixo de usuários; cada um espera a resposta e pensa antes do próximo passo. Se a API ficar lenta, os usuários também ficam e a carga cai sozinha. É o mais parecido com pessoas usando a tela.
- **Aberto** (stress de login e busca): chegam N iterações por segundo (`PERF_RATES`), responda a API ou não. Quando ela satura, a fila cresce e o k6 avisa "Insufficient VUs" e conta as iterações descartadas. É assim que se acha a capacidade de um endpoint.

## Metas

Provisórias, definidas pelo QA (não são SLO do produto). Estão em `lib/targets.js` e `knowledge/performance-targets.md`.

| Tipo    | p95      | Erros |
| ------- | -------- | ----- |
| Login   | < 1 s    | < 1%  |
| Leitura | < 500 ms | < 1%  |
| Escrita | < 800 ms | < 1%  |

Alerta de regressão: no `load` com 200 usuários ou mais, o resumo avisa se o p95 do login passar de 200 ms ou o de uma leitura passar de 50 ms (a linha de base, nesta máquina, é ~105 ms e ≤ 12 ms). O alerta não reprova o teste. Em outra máquina, meça a sua linha de base e ajuste `PERF_ALERT_LOGIN_MS`, `PERF_ALERT_READ_MS` e `PERF_ALERT_VUS`.

Cada endpoint tem a própria meta (`thresholds` com a tag `name`) e as respostas passam por `checks` de status e formato. Meta estourada encerra o k6 com o código 99.

## Resultado

O k6 imprime uma tabela Markdown por endpoint (e por degrau, no stress) com mediana, p95, p99, máximo e erros, mais o SHA do backend, o do QA e a máquina. O JSON completo fica em `performance/results/` (fora do Git). O histórico das medições está em `docs/features/performance.md` e `docs/test-runs/`.

Números de uma máquina local mostram **tendência** e regressão entre versões. Não mostram quanto o servidor de produção aguenta.
