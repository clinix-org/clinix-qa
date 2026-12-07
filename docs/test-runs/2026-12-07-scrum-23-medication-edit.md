# SCRUM-23 — Edição de medicamentos — 2026-12-07

Veredito: BLOQUEADO — a imagem do backend não compila e a edição de princípio ativo, que funciona na `develop`, passa a ser recusada; RN02 incompleto
Responsável: responsável pelo QA
Motivo da execução: história (PR clinix-backend #18)
Ambiente: cópia temporária da PR com H2 em arquivo (a imagem Docker da PR não compila); comparação com a `develop` em H2 (cópia temporária) e em PostgreSQL 18 (container do projeto). Playwright 1.65.1, projeto `api`
Backend: feat/SCRUM-23 @ bbf9fe1 (base develop @ 7522778) | Frontend: não se aplica (sem tela de edição) | QA: test/scrum-23-medication-edit (a partir de develop @ fae6782)

| Tipo | Executados | Passou | Falhou | Não executado |
|---|---|---|---|---|
| Build do backend (`mvnw test` e `docker compose build`) | 2 | 0 | 2 | 0 |
| API — edição, PR (H2), 3 repetições | 18 | 12 | 6 | 0 |
| API — edição, `develop` (H2 e PostgreSQL), 3 repetições cada | 18 | 18 | 0 | 0 |
| API — suíte completa, PR (H2) | 114 | 105 | 9 | 0 |
| API — suíte completa, `develop` (H2) | 114 | 105 | 9 | 0 |
| UI | 0 | 0 | 0 | 0 |
| Manual/exploratório (API, curl) | 14 | 9 | 5 | 0 |

A contagem não inclui o setup. As 9 falhas da suíte completa são as mesmas na PR e na `develop` em H2: 4 já conhecidas (login inativo SCRUM-1, e-mail com maiúsculas, rota inexistente SCRUM-45, edição de usuário sem `ativo`) e 5 de log de usuários, que leem o PostgreSQL direto e não rodam em H2. A PR não quebrou nenhum teste existente.
Exploratório (API): edição válida, duplicidade (inclusive caixa e espaços), próprio medicamento, campos não editáveis no corpo, validações, 404, edição idêntica, edição só de princípio ativo (dosagem, unidade, inclusão), rajada de 60 edições simultâneas e leitura da tabela `medications_overtime` no H2.
Checklist: `../features/medications-edit.md` | Catálogo: `../test-catalog.md`
Defeitos (Jira): nenhum; os problemas vão na revisão da PR clinix-backend #18 (PR não aprovada). Reprodução manual: coleção Postman, pasta "03 Revisão de PR"
Qase: suíte `API › Edição de medicamentos` (18 casos); execução "2026-12-07 — SCRUM-23 Edição de medicamentos — API local (PR backend #18)" (12/18)
Não testado e por quê: UI (sem tela de edição no frontend); PR sobre PostgreSQL (imagem não compila); RN02 por teste automatizado (sem API de consulta do histórico); carga (k6)
Riscos restantes: comportamento da edição sem alteração; contrato do PUT; migração da tabela nova no perfil `prod`; duas edições simultâneas do mesmo medicamento
Evidência: execução local, `API_URL=<API local> npx playwright test tests/api/medications/update-medication.spec.ts --project=api --repeat-each=3` contra a PR e contra a `develop`
