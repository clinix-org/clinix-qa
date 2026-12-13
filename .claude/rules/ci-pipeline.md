---
paths:
  - ".github/**"
---
# CI/CD — GitHub Actions

| Gatilho | Executa | Meta |
|---|---|---|
| PR em `clinix-qa` | lint, formatação, typecheck, testes das travas (`test:hooks`), catálogo em dia (`docs:check`), gitleaks, `@smoke` em H2 (Chromium) | até 10 min |
| Push em `develop` e noturno | suíte completa API + UI em PostgreSQL; publica `results.svg` na branch `results` | até 30 min |
| Manual (`workflow_dispatch`, com refs) | a mesma regressão contra branches escolhidas do backend e do frontend | sob demanda |

Roadmap, ainda não existe na CI: a11y, Firefox/WebKit, k6, ZAP baseline e Allure (`knowledge/architecture-and-stack.md`).

- A partir dos `Dockerfile` do projeto, subir backend, frontend e PostgreSQL 18 descartáveis; aguardar health check, nunca sleep fixo.
- Registrar o SHA do backend e do frontend testados no resumo.
- Versão da imagem Playwright igual à de `@playwright/test`. Node 26 LTS; Java 25 para o backend.
- `npm ci`, lockfile versionado, cache, `timeout-minutes`, `concurrency` com cancelamento.
- `permissions: contents: read`; única exceção: o job `publish` da regressão, que não executa código do projeto e só escreve na branch `results`; ações fixadas por SHA; nunca `pull_request_target` com código do PR.
- Credenciais da aplicação descartável são geradas na execução. GitHub Secrets só se inevitável.
- Artefatos: HTML, JUnit e JSON, trace somente em falha; retenção de 7 dias. **O repositório é público**: no CI, trace/vídeo só com credencial descartável e massa sintética; nunca publicar relatório de segurança.
- `schedule` só dispara a partir da branch padrão.
- Gate em PR de backend/frontend exige mudança nesses repositórios: decisão do time, não do agente.
