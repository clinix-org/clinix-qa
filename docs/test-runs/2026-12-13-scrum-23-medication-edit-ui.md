# SCRUM-23 — Edição de medicamentos (tela, PR clinix-frontend #12) — 2026-12-13

Veredito: BLOQUEADO — a tela funciona contra o backend da PR #18, mas o build de produção e o lint falham; P1-A (botão desabilitado) e o texto de sucesso divergem do PO
Responsável: responsável pelo QA
Motivo da execução: PR nova (clinix-frontend #12), validada contra o comportamento atual da PR clinix-backend #18
Ambiente: frontend da PR no servidor de desenvolvimento do Vite (o build de produção falha); API da PR em cópia temporária sobre PostgreSQL 18 descartável local (removidos ao final); Playwright, projeto `e2e`, Chromium, locale pt-BR
Backend: feat/SCRUM-23 @ 87519b6 | Frontend: feat/SCRUM-23 @ 40ac8c3 (base develop @ 04e733f) | QA: test/scrum-23-edit-ui (a partir de test/scrum-23-po-answers @ d84fa25)

| Tipo | Executados | Passou | Falhou | Não executado |
|---|---|---|---|---|
| Lint e build do frontend (`npm run lint`, `npm run build`) | 2 | 0 | 2 | 0 |
| UI — edição, PR, 3 repetições | 9 | 7 | 2 | 0 |
| UI — edição, `develop` (frontend 04e733f, backend 7522778), 1 vez | 9 | 1 | 8 | 0 |
| UI — regressão de cadastro e lista de medicamentos, PR | 23 | 22 | 1 | 0 |
| Exploratório (Playwright guiado) | 1 sessão | — | 5 achados | 0 |

A contagem não inclui o setup. A falha da regressão é a coluna Categoria (SCRUM-49, marcada e igual na `develop`).
Falhas na PR: "Salvar alterações" habilitado sem alteração (P1-A do PO); sucesso "… atualizado com sucesso." no lugar de "editado" (P5).
Exploratório: dados atuais no formulário; salvar sem alteração ("Nenhum dado foi alterado.", formulário aberto); edição válida; nome vazio (balão nativo); dosagem zero ("A dosagem deve ser maior que zero."); duplicidade ("Medicamento já cadastrado."); conflito de edição (mensagem no formulário, nada gravado); USER sem o lápis.
Checklist: `../features/medications-edit.md` | Catálogo: `../test-catalog.md`
Defeitos (Jira): nenhum; os problemas vão na revisão da PR clinix-frontend #12 (não publicada, a pedido do responsável)
Qase: não atualizado (fica para o fechamento da SCRUM-23, decisão do responsável)
Não testado e por quê: imagem Docker e Vercel (o build falha); P4 automatizado (aguarda o PO); navegadores além do Chromium; leitor de tela
Riscos restantes: P4; textos de P5 (duplicado, campo inválido); acessibilidade do lápis (sem teclado)
Evidência: execução local, `API_URL=<API local> BASE_URL=<frontend local> npm run test:flake -- tests/e2e/medications/edit-medication.spec.ts --project=e2e` contra a PR e uma vez contra a `develop`
