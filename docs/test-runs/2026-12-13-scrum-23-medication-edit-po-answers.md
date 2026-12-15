# SCRUM-23 — Edição de medicamentos (respostas do PO e reteste) — 2026-12-13

Veredito: BLOQUEADO — B5 e B6 corrigidos e RN02 verificada no banco, mas a PR contraria a resposta do PO em P4, os testes do backend não compilam e a PR não sobe sobre um banco que já tem medicamentos
Responsável: responsável pelo QA
Motivo da execução: respostas do PO (P1–P5) no refinamento do card e 2 commits novos na PR clinix-backend #18
Ambiente: cópias temporárias do backend (`git archive`) sobre um PostgreSQL 18 descartável local (container temporário, removido ao final); Playwright, projeto `api`
Backend: feat/SCRUM-23 @ 87519b6 (antes: edd936f; base develop @ 7522778) | Frontend: não se aplica (PR #12 não validada nesta execução) | QA: test/scrum-23-po-answers (a partir de develop @ 60048c4)

| Tipo | Executados | Passou | Falhou | Não executado |
|---|---|---|---|---|
| Build e testes do backend (`mvnw test`), PR | — | — | compilação | — |
| API — edição e acesso, PR (PostgreSQL), 3 repetições | 27 | 27 | 0 | 0 |
| API — edição e acesso, `develop` (PostgreSQL), 1 vez | 27 | 23 | 4 | 0 |
| Migração: `develop` com dados → PR no mesmo banco | 1 | 0 | 1 | 0 |
| Manual (API, curl): edição com leitura antiga, `PUT` sem `updatedAt` | 3 | — | 2 achados | 0 |

A contagem não inclui o setup. As 4 falhas na `develop` são os testes novos de P1/RN02 (a `develop` não tem a funcionalidade): prova de que conseguem falhar.
Bloqueantes anteriores: B4 (RN02) — o histórico guarda a versão anterior completa, com a lista de princípios ativos (P3), e o autor e a data de cada versão; os campos alterados saem da comparação entre versões (decisão pendente); B5 — corrigido (`compareTo`); B6 — corrigido (resposta com o estado salvo).
Novos achados: P4 implementada como opção B, com trava e 400 "Este medicamento foi alterado por outra pessoa…", mas o PO escolheu a A; compilação dos testes do backend quebrada (`ResponseContractTest`); `ALTER TABLE … ADD updated_at … NOT NULL` falha com dados existentes, e a listagem responde 500; `PUT` sem `updatedAt` responde 500.
Checklist: `../features/medications-edit.md` | Catálogo: `../test-catalog.md`
Defeitos (Jira): nenhum; os problemas vão na revisão da PR clinix-backend #18 (PR não aprovada)
Qase: não atualizado nesta execução
Não testado e por quê: UI (PR clinix-frontend #12 fica para o VALIDAR dela); P4 por teste automatizado (aguarda a decisão do conflito PO × PR); suíte completa; carga (k6)
Riscos restantes: P4; migração dos dados existentes (produção sem Flyway); texto do toast de duplicado (P5, "iremos rever")
Evidência: execução local, `API_URL=<API local> QA_DB_CONTAINER=<PostgreSQL descartável> npm run test:flake -- tests/api/medications/update-medication.spec.ts tests/api/medications/manage-medication-access.spec.ts --project=api` contra a PR e uma vez contra a `develop`
