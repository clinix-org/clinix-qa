# Desempenho (k6) — linha de base — 2026-12-20

Veredito: LIBERADO — as 8 metas de desempenho passaram na carga de referência, nas 5 rodadas; a capacidade local e os gargalos estão medidos.
Responsável: agente de QA (Claude, IA), com plano aprovado pelo responsável de QA
Motivo da execução: história (primeira medição de desempenho: SCRUM-1, SCRUM-20, SCRUM-21, SCRUM-33)
Ambiente: PostgreSQL 18 em Docker, API em `localhost:8090` com `JPA_SHOW_SQL=false`; k6 2.4.0 (imagem `grafana/k6` fixada por digest) na mesma máquina: 8 CPU Intel i7-7740X, 39 GB
Backend: develop @ 7522778 | Frontend: não usado (só API) | QA: test/performance-k6-foundation (a partir de develop @ f048c6a)

| Tipo | Executados | Passou | Falhou | Não executado |
|---|---|---|---|---|
| Desempenho (k6), smoke | 8 casos (6 scripts) | 8 | 0 | 0 |
| Desempenho (k6), load | 2 scripts × 5 rodadas | 10 | 0 | 0 |
| Desempenho (k6), stress e volume | 4 execuções | 1 (volume) | 3 (reprovação esperada no degrau de saturação) | 0 |

Checklist: `../features/performance.md`

## Resultados
- **Load** (jornada com 200 usuários e escrita com 5 ADMINs, 5 rodadas): p95 do login de 101–135 ms (meta: 1.000), leitura de 2–12 ms (meta: 500), escrita de 13–23 ms (meta: 800); 0,00% de erros; ~202 req/s. Tabela por rodada no checklist.
- **Stress do login** (modelo aberto): p95 de 122 ms a 80 req/s; 2.267 ms a 90 req/s, com 107 iterações descartadas e a CPU do backend em ~770%. Saturação entre 80 e 90 logins por segundo (BCrypt, hipótese H1).
- **Stress da jornada** (rampa contínua): dentro da meta até 400 usuários (login com p95 de 802 ms); reprovada em 500 (login 2.332 ms, lista 747 ms); a vazão para de crescer em 600.
- **Volume** (10.000 medicamentos, 10 usuários): busca com p95 de 37–50 ms e página de 100 itens com 9 ms. H2 com crescimento leve e H3 (N+1) não confirmada nesse volume.

## Prova de falha
- Latência: o stress do login a 100 req/s e a 90 req/s reprovou o `p(95)<1000` do login (2.630 e 2.267 ms), pela saturação real de CPU do BCrypt.
- Taxa de erro: backend parado aos 15 s e religado aos 23 s, durante um smoke de login de 60 s: 30% de erros no login, reprovando `http_req_failed` e `checks`. Essa rodada teve 1 usuário virtual, não 2 (ver "Correções do próprio teste").
- Checks: as mesmas duas execuções e os dois scripts com verificação errada (abaixo) mostraram que `checks` reprova o script.

## Correções do próprio teste (achadas na execução, antes da linha de base)
1. `field(r)` sem caminho não devolvia o corpo no k6 2.4.0: as verificações de `GET /users` e `/auth/me` reprovavam com a API certa.
2. Stress fechado com um cenário por degrau: todos os usuários faziam login no mesmo instante no início de cada degrau, e esse pico dominava o p95 (1,7 s com 200 usuários, com a CPU em 340%). Corrigido para um cenário com rampa contínua e tag de degrau só no trecho estável; o p95 foi para 121 ms.
3. Variáveis próprias com prefixo `K6_` (`K6_VUS`, `K6_DURATION`) são lidas pelo k6 como opções dele e substituíam os cenários. Renomeadas para `PERF_`, com teste em `scripts/test/perf.test.mjs`. A primeira tentativa de linha de base (uma rodada) foi descartada.
4. O JSON bruto incluía o `setup_data` (token do ADMIN local e senhas sintéticas). Nada saiu da máquina: os usuários já tinham sido apagados e o token expira em 1 h. O resumo deixou de gravar o campo, e os arquivos locais foram limpos.

Defeitos (Jira): nenhum
Não testado e por quê: Web Vitals e telas (fora do escopo do k6); soak e spike (sem risco que justifique); produção (proibido); CI (o `performance.yml` entra nesta PR e ainda não rodou).
Riscos restantes: as metas são do QA, não do produto; o k6 divide a CPU com a API, então a capacidade real da API isolada é maior que a medida; o número local não representa a produção; a lista de usuários não é paginada (H5) e não foi medida com base grande.
Evidência: tabelas impressas pelo `npm run perf`, copiadas no checklist; JSON bruto (sem `setup_data`) guardado fora do repositório.
