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
| Gates de qualidade | ESLint, Prettier, `tsc`, catálogo, gitleaks (`npm run verify` e CI) | código de teste confiável |

**Roadmap planejado (ainda não instalado)**: carga com k6 (login e busca), acessibilidade com axe nas telas principais, contrato contra o OpenAPI do backend, Allure 3, ZAP baseline, Firefox e WebKit. Detalhes em `knowledge/architecture-and-stack.md`.

**Riscos principais:** acesso indevido, sessão incorreta, perda ou alteração indevida de dados, quebra de contrato.
**Ambientes:** H2 (rápido) e PostgreSQL 18 em Docker (decisão de liberar).
**Entrada:** história e critérios disponíveis, ambiente saudável, massa sintética pronta.
**Suspensão:** ambiente instável ou defeito que impede o fluxo principal.
**Saída:** checklist executado, nenhum teste `@critical` falhando, nenhum defeito Alto aberto, riscos restantes declarados.
**Casos:** `test-catalog.md` (gerado do código, por tipo) e `features/`. **Gestão:** Qase, espelho do repositório.
**Defeitos:** Bug no Jira, vinculado à história e ao épico, criado pelo agente após o OK do responsável (desde 2026-11-28; o Qase fica só com casos e execuções). **Histórico:** `test-runs/`. **Aprovação:** responsável pelo QA.

## Estratégia de trabalho
- Uma história por vez: critérios → checklist → API → UI → execução → veredito.
- Regras e combinações na API; na UI, o que o usuário vê. k6 depois das histórias validadas.
- Desenvolver e decidir em containers com PostgreSQL; ao final, `@smoke` em H2.
- Teste novo passa 3 vezes e prova que consegue falhar (produto adulterado em cópia temporária).
- Defeito mantém o teste vermelho, sem `skip`; o resultado esperado só muda com a história.
- CI: `quality.yml` (PR, smoke em H2) e `regression.yml` (noturno, tudo em PostgreSQL).
