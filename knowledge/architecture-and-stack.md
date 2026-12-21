# Architecture and stack

## Active stack (instalada e em uso hoje)
| Tema | Escolha | Motivo |
|---|---|---|
| Repositório principal | `clinix-qa` | API e UI com uma pipeline |
| API e UI | Playwright + TypeScript | uma linguagem e um relatório |
| Contrato | Zod nos schemas de resposta (`src/schemas/`) | detecta quebra de formato sem broker; ainda sem o OpenAPI do backend |
| Qualidade do código de teste | ESLint (`eslint-plugin-playwright`, `--max-warnings 0`), Prettier, `tsc` | regras do `.claude/rules/playwright-tests.md` aplicadas pela máquina |
| Segurança | gitleaks no PR (`quality.yml`) e local (`npm run check:secrets`) | baixo custo, mesma imagem fixada por digest |
| Travas do agente | hooks `PreToolUse` (`.claude/hooks/`) e `.githooks/pre-commit` | regras de Git e de arquivos protegidos garantidas por código |
| CI | GitHub Actions: `quality.yml` (PR), `regression.yml` (push em `develop`, noturno e manual), `performance.yml` (k6 noturno e manual, só alerta) | já está no GitHub, sem servidor |
| Desempenho | k6 2.4.0 em `performance/`, pela imagem Docker oficial fixada por digest (`npm run perf`) | metas por endpoint (`thresholds`), sem dependência no npm; mesma versão local e na CI. Não espelhado no Qase |
| Relatório | HTML + JUnit + JSON do Playwright; cartão `results.svg` na branch `results` | equipe e CI |
| Gestão de testes | Qase Free como espelho; repositório é a fonte | ver `test-documentation.md` |
| Agentes de IA | Playwright Test Agents, quando útil | ver `playwright-agents.md` |
| Reprodução manual | Postman, **somente** para reproduzir e depurar falha à mão, fora do repositório (`<local-qa-ops>/postman/`) | confirma um defeito rápido; nunca substitui nem conta como cobertura da suíte automatizada |

Versões consultadas em 2026-11-23: Playwright 1.65.1, Node 26 LTS, Zod 4.6.7.
TypeScript: usar **6.0.x**; a 7.0 está fora da faixa suportada por `typescript-eslint` (`<6.1.0`). "Mais novo" significa última versão estável e compatível.

## Planned roadmap (ainda não instalado)
Nada abaixo existe no repositório. Cada item entra com pedido do responsável, OK para a dependência (regra 8) e checklist próprio. Não citar como cobertura.

| Tema | Ferramenta planejada | Situação |
|---|---|---|
| Acessibilidade | `@axe-core/playwright` nas telas principais | Fase 2B (aprovada em 2026-12-13) |
| Contrato | validar contra o OpenAPI do backend | Fase 2B (aprovada em 2026-12-13) |
| Histórico de relatório | Allure 3 | não instalado |
| Segurança dinâmica | ZAP baseline manual | adiado: risco aceito em `docs/test-plan.md` |
| Navegadores | Firefox e WebKit | adiado: risco aceito em `docs/test-plan.md` (só Chromium hoje) |

Decisões de não usar: Jenkins (duplicaria a pipeline) e Cucumber/Gherkin (camada extra sem leitor definido).

## Target structure (criar só quando usar)
```text
clinix-qa/
├── .claude/rules/      regras por tipo de arquivo
├── .claude/hooks/      travas PreToolUse do agente e seus testes
├── .githooks/          pre-commit versionado
├── .github/workflows/  pipelines
├── knowledge/          conhecimento sob demanda
├── docs/features/      um checklist por funcionalidade
├── docs/exploratory/   charters e sessões
├── src/                api/ fixtures/ pages/ data/ schemas/ config/
├── tests/              setup/ api/ e2e/
├── test-data/          massa sintética em JSON
└── performance/        k6: lib/ e um script por cenário
```
Dependências em uma direção: `tests` → `fixtures` → `api`/`pages` → `config`. Sem camada criada "para o futuro".

## Scope
Cobertura automatizada deste projeto: **Playwright** (API e UI) e **k6** (desempenho). REST Assured, Selenium e Cypress ficam em outro projeto: não criar, sugerir nem contar como cobertura. O Postman tem o uso restrito da tabela acima.
O repositório contém somente testes, regras e documentação de testes.
