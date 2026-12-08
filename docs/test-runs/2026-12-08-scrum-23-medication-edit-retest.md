# SCRUM-23 — Edição de medicamentos (reteste) — 2026-12-08

Veredito: BLOQUEADO — os 4 bloqueantes anteriores foram tratados (3 corrigidos, RN02 parcial), mas surgiram 2 novos: uma edição sem alteração trava o medicamento (toda edição seguinte responde 409) e a resposta do PUT traz os valores anteriores à edição
Responsável: responsável pelo QA
Motivo da execução: reteste da revisão da PR clinix-backend #18 (commit novo do DEV)
Ambiente: cópia temporária da PR com H2 em memória (porta 8095); comparação com a `develop` em PostgreSQL 18 (containers do projeto). Playwright, projeto `api`
Backend: feat/SCRUM-23 @ edd936f (antes: bbf9fe1; base develop @ 7522778) | Frontend: não se aplica (sem tela de edição) | QA: test/scrum-23-edit-after-no-change (a partir de develop @ a4bcd82)

| Tipo | Executados | Passou | Falhou | Não executado |
|---|---|---|---|---|
| Build e testes do backend (`mvnw test`) | 73 | 73 | 0 | 0 |
| API — edição, PR (H2), 3 repetições | 19 | 16 | 3 | 0 |
| API — edição, `develop` (PostgreSQL), 3 repetições | 19 | 19 | 0 | 0 |
| API — suíte completa, PR (H2) | 132 | 120 | 12 | 0 |
| UI | 0 | 0 | 0 | 0 |
| Manual/exploratório (API, curl) | 2 sessões | — | 3 achados | 0 |

A contagem não inclui o setup. Das 12 falhas da suíte completa, 9 são as mesmas da `develop` em H2 (4 bugs conhecidos e 5 testes de log que leem o PostgreSQL direto); 3 são da PR (edição).
Situação dos bloqueantes da revisão anterior: (1) build — corrigido; (2) 409 ao editar princípio ativo — corrigido; (3) composição de outro medicamento na resposta — corrigido; (4) RN02 — parcial (guarda quem, quando e valores anteriores; faltam campos alterados e valor novo explícitos).
Novos achados: edição sem alteração com a dosagem em outra escala (`750` × `750.000000`) grava uma versão igual no histórico e, a partir daí, toda edição responde 409 "Versão do medicamento já reservada no último histórico"; a resposta do PUT traz os valores anteriores à edição; 9 de 20 edições simultâneas do mesmo medicamento recebem 409.
Exploratório (API): sequência criar → editar fabricante → editar dosagem → salvar idêntico (2 escalas) → voltar fabricante; rajada de 20 edições simultâneas em 2 medicamentos.
Checklist: `../features/medications-edit.md` | Catálogo: `../test-catalog.md`
Defeitos (Jira): nenhum; os problemas vão na revisão da PR clinix-backend #18 (PR não aprovada)
Qase: suíte `API › Edição de medicamentos` (19 casos); execução "2026-12-08 — SCRUM-23 reteste edd936f — API local (PR backend #18)"
Não testado e por quê: UI (sem tela de edição no frontend); PR sobre PostgreSQL (bloqueada pelos achados; fica para o próximo reteste); RN02 por teste automatizado (sem API de consulta do histórico); carga (k6)
Riscos restantes: comportamento da edição sem alteração (PO); contrato do PUT (PO); migração da tabela nova no perfil `prod` (sem Flyway)
Evidência: execução local, `API_URL=<API local> npx playwright test tests/api/medications/update-medication.spec.ts --project=api --repeat-each=3` contra a PR e contra a `develop`
