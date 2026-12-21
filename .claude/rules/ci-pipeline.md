---
paths:
  - ".github/**"
---
# CI/CD — GitHub Actions

| Gatilho | Executa | Meta |
|---|---|---|
| PR em `clinix-qa` | lint, formatação, typecheck, testes das travas (`test:hooks`), testes do gate e dos checklists (`test:scripts`), catálogo e checklists em dia (`docs:check`), gitleaks, `@smoke` em H2 (Chromium) | até 10 min |
| Push em `develop` e noturno | suíte completa API + UI em PostgreSQL; publica `results.svg` na branch `results` | até 30 min |
| Manual (`workflow_dispatch`, com refs e `grep`) | a mesma regressão contra branches escolhidas do backend e do frontend | sob demanda |
| Noturno e manual (`performance.yml`) | k6 `smoke` de todos os scripts (manual: um script em `smoke` ou `load`) contra API e PostgreSQL descartáveis; só alerta (`::warning::`) até 5 medições estáveis e o OK do responsável para virar gate; `stress` e `volume` nunca na CI | até 30 min |

Roadmap, ainda não existe na CI: a11y, Firefox/WebKit, ZAP baseline e Allure (`knowledge/architecture-and-stack.md`).

- A partir dos `Dockerfile` do projeto, subir backend, frontend e PostgreSQL 18 descartáveis; aguardar health check, nunca sleep fixo.
- Registrar o SHA do backend e do frontend testados no resumo.
- **Gate da execução** (`node scripts/results.mjs gate`, último passo da `suite.yml`): verde = 0 falha nova e 0 teste marcado como defeito passando; vermelho no contrário ou sem execução. O passo do Playwright não derruba o job. Nunca `test.fail()` nem marcar `defect` sem bug no Jira para deixar verde; a regra do gate é testada por `npm run test:scripts` no job `check`.
- Versão da imagem Playwright igual à de `@playwright/test`. Node 26 LTS; Java 25 para o backend.
- `npm ci`, lockfile versionado, cache, `timeout-minutes`, `concurrency` com cancelamento.
- `permissions: contents: read`; única exceção: o job `publish` da regressão, que não executa código do projeto e só escreve na branch `results`; ações fixadas por SHA; nunca `pull_request_target` com código do PR.
- Credenciais da aplicação descartável são geradas na execução. GitHub Secrets só se inevitável.
- Artefatos: HTML, JUnit e JSON, trace somente em falha; retenção de 7 dias. **O repositório é público**: no CI, trace/vídeo só com credencial descartável e massa sintética; nunca publicar relatório de segurança.
- `schedule` só dispara a partir da branch padrão.
- Gate em PR de backend/frontend exige mudança nesses repositórios: decisão do time, não do agente.
