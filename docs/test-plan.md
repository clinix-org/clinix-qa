# Plano de testes — Clinix

**Objetivo:** dar sinal claro de LIBERADO ou BLOQUEADO com o mínimo de testes de alto valor.
**Escopo atual:** login e sessão, autorização, usuários e medicamentos. Os demais entram por história do Jira.
**Fora do escopo:** testes unitários (repositórios do produto), produção e dados reais.

**Stack ativa hoje**

| Nível | Ferramenta | Foco |
|---|---|---|
| API e contrato | Playwright + Zod | regras, erros, autorização, formato da resposta |
| UI ponta a ponta | Playwright (Chromium) | poucos fluxos críticos |
| Exploratório e manual | charters; Postman só para reproduzir falha | UX, requisito vago, risco novo |
| Desempenho | k6 (imagem Docker fixada) | p95 e erros por endpoint; capacidade local; regressão de latência |
| Gates de qualidade | ESLint, Prettier, `tsc`, catálogo, checklists (`docs:check`), testes dos hooks e do gate, gitleaks (`npm run verify` e CI) | código e documentação de teste confiáveis |

**Roadmap planejado (ainda não instalado)**: Fase 2B — contrato contra o OpenAPI do backend e acessibilidade com axe nas telas principais; depois, Allure 3. ZAP baseline, Firefox e WebKit estão adiados como risco aceito (abaixo). Detalhes em `knowledge/architecture-and-stack.md`.

**Riscos principais:** acesso indevido, sessão incorreta, perda ou alteração indevida de dados, quebra de contrato.
**Ambientes:** H2 (rápido) e PostgreSQL 18 em Docker (decisão de liberar).
**Entrada:** história e critérios disponíveis, ambiente saudável, massa sintética pronta.
**Suspensão:** ambiente instável ou defeito que impede o fluxo principal.
**Saída:** checklist executado, nenhum teste `@critical` falhando, nenhum defeito Alto aberto, riscos restantes declarados.
**Casos:** `test-catalog.md` (gerado do código, por tipo) e `features/`. **Gestão:** Qase, espelho do repositório (desempenho fica só no repositório: `features/performance.md` e `test-runs/`).
**Defeitos:** Bug no Jira, vinculado à história e ao épico, criado pelo agente após o OK do responsável (desde 2026-11-28; o Qase fica só com casos e execuções). **Histórico:** `test-runs/`. **Aprovação:** responsável pelo QA.

## Estratégia de trabalho
- Uma história por vez: critérios → checklist → API → UI → execução → veredito.
- Regras e combinações na API; na UI, o que o usuário vê. k6 depois das histórias validadas.
- Desenvolver e decidir em containers com PostgreSQL; ao final, `@smoke` em H2.
- Teste novo passa 3 vezes e prova que consegue falhar (produto adulterado em cópia temporária).
- Defeito mantém o teste vermelho, sem `skip`; o resultado esperado só muda com a história.
- CI: `quality.yml` (PR, smoke em H2) e `regression.yml` (noturno, tudo em PostgreSQL).
- Gate da execução (`node scripts/results.mjs gate`): **vermelho** com falha NOVA (sem `annotation` `defect`) ou com teste marcado como defeito que passou (corrigido: remover a marcação); **verde** caso contrário, mesmo com defeitos conhecidos falhando, que continuam no resumo e no cartão. Sem `test.fail()`.

## Risco residual aceito
Riscos sem verificação por decisão do responsável (`knowledge/risk-and-prioritization.md`). Rever na condição indicada ou antes, se o contexto mudar.

| Risco | Motivo | Quem aceitou | Condição de revisão |
|---|---|---|---|
| Vulnerabilidades web comuns sem varredura automática (ZAP baseline) | Fase 2A/2B priorizam contrato, desempenho e acessibilidade; autorização e token já têm testes de API | Responsável pelo QA, 2026-12-13 | Fim da Fase 2B, funcionalidade nova com dado pessoal exposto na tela ou antes do primeiro deploy público |
| Diferença de comportamento em Firefox e WebKit (a UI roda só em Chromium) | Custo de CI e manutenção maior que o risco atual; telas sem componente específico de navegador | Responsável pelo QA, 2026-12-13 | Relato de defeito em outro navegador, tela nova com componente nativo (data, arquivo) ou exigência de suporte formal |
