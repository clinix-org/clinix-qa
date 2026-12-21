[![Quality](https://img.shields.io/github/actions/workflow/status/clinix-org/clinix-qa/quality.yml?branch=develop&style=for-the-badge&label=Quality&logo=githubactions&logoColor=white)](https://github.com/clinix-org/clinix-qa/actions/workflows/quality.yml?query=branch%3Adevelop)
![Status](https://img.shields.io/badge/Status-em%20desenvolvimento-yellow?style=for-the-badge)

# Clinix QA

<a href="https://github.com/clinix-org/clinix-qa/actions/workflows/regression.yml">
  <img src="https://raw.githubusercontent.com/clinix-org/clinix-qa/results/results.svg" alt="Resultados mais recentes dos testes de API, interface web e desempenho" width="100%">
</a>

<br>

---

## Executar localmente

**Pré-requisitos:** Git, Docker e Node.js 26. No Windows, use o WSL ou o Git Bash.

**1. Baixar os projetos**, lado a lado na mesma pasta

```bash
git clone -b develop https://github.com/clinix-org/clinix-backend.git
git clone -b develop https://github.com/clinix-org/clinix-frontend.git
git clone -b develop https://github.com/clinix-org/clinix-qa.git
```

**2. Subir a aplicação**

```bash
cd clinix-backend
cp -n .env.example .env.local
docker compose up -d --build --wait

cd ../clinix-frontend
docker compose up -d --build --wait
```

**3. Preparar os testes**

```bash
cd ../clinix-qa
npm ci
npx playwright install chromium
npm run env:init
```

No `.env` criado, preencha:

| Variável | Valor |
| :--- | :--- |
| `QA_ADMIN_EMAIL` | `ADMIN_EMAIL` do `clinix-backend/.env.local` |
| `QA_ADMIN_PASSWORD` | `ADMIN_PASSWORD` do `clinix-backend/.env.local` |
| `QA_LOCAL_DB_CONFIRMED` | `true`, após confirmar que o banco do backend é local |

**4. Executar os testes**

| Testes | Comando |
| :--- | :--- |
| Todos | `BASE_URL=http://localhost:8091 npm test` |
| API (Playwright) | `npm run test:api` |
| Interface web (Playwright) | `BASE_URL=http://localhost:8091 npm run test:e2e` |
| Desempenho (k6, via Docker) | `npm run perf -- all` (smoke) ou `npm run perf -- <script> <perfil>`; ver `performance/README.md` |
| Abrir o relatório | `npm run report` |

## Contribuir

Uma vez por clone, ative o pre-commit versionado (bloqueia commit em `develop`, `main` e `results` e roda lint e typecheck):

```bash
npm run setup:hooks
```

| Gate | Comando |
| :--- | :--- |
| Tudo antes do push (lint sem avisos, formatação, typecheck, catálogo, testes das travas, gitleaks via Docker) | `npm run verify` |
| Teste novo ou alterado: 3 repetições seguidas, sem retry | `npm run test:flake -- <arquivo ou --grep>` |
| Atualizar o catálogo depois de criar, renomear ou retaguear teste | `npm run docs:catalog` |
