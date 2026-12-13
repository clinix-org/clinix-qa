# Git workflow

Fonte única da regra de Git do projeto. `CLAUDE.md`, a skill `/qa` e os prompts só resumem e apontam para cá.

## Permissions (o que o agente pode fazer)
| Repositório | Livre | Exige OK explícito (um OK por ação) | Nunca |
|---|---|---|---|
| `clinix-qa` | commit na branch de trabalho; push dela; PR para `develop` (depois da DoD, do diff lido e da varredura de segredos); rotina pós-merge após o aviso do responsável | PR para `main`; tag; release; issue; disparo manual de pipeline; configuração do GitHub; publicar revisão ou comentário em PR (`gh pr review`); excluir branch | merge; commit em `develop`/`main`/`results`; push em `develop`/`main`/`results`; `--force`; `--no-verify` |
| `clinix-backend` e `clinix-frontend` | leitura e sincronização segura com árvore limpa: `git status`, `git fetch`, `git switch <branch>`, `git pull --ff-only`, `git log`, `git diff` | infraestrutura (regra 2 do `CLAUDE.md`), sempre com o responsável executando o Git | commit; push; merge; reset; stash; aprovar PR; editar `src/` |

- O merge é sempre humano, em qualquer repositório. Em PR de backend/frontend o agente só informa **"LIBERADO para mesclar"** com as evidências.
- Travas automáticas (não substituem a regra, só a garantem): hooks `PreToolUse` em `.claude/hooks/` (Git e arquivos protegidos) e `.githooks/pre-commit` (branch protegida, lint e typecheck). Ativar o pre-commit em cada clone: `npm run setup:hooks`.

- `main`: estável. `develop`: integração. Trabalho em branch curta a partir de `develop`; PR para `develop`; depois `develop` → `main`.
- Organização GitHub: `clinix-org` (repositórios públicos, acesso por times). Repositório de testes: `clinix-qa` (criado em 2026-11-24).
- Backend e frontend: toda PR precisa da revisão e aceite de **outro** membro do time.
- `clinix-qa`: PR sem revisor obrigatório; o responsável pelo QA faz o merge.
- O agente nunca aprova nem faz merge, e não contorna proteção de branch nem trava local (hook).
- Os repositórios têm `main` e `develop`; ambas estão protegidas no backend e no frontend.
- Branch em inglês, kebab-case: `test/scrum-21-user-permissions`, `ci/add-smoke-pipeline`, `docs/auth-checklist`.
- Commit: prefixo em inglês, descrição em português: `test(api): valida limite da senha no cadastro`.

| Tipo | Uso |
|---|---|
| `test(api)` `test(e2e)` `test(contract)` `test(perf)` `test(security)` `test(a11y)` | testes |
| `chore(qa)` | configuração e dependências |
| `ci` | pipeline |
| `docs(plan)` `docs(rules)` | documentação |
| `fix(test)` `refactor(test)` | correção ou melhoria de teste |

`test(unit)` só se o repositório tiver testes unitários. Um propósito por commit; presente do indicativo, até 72 caracteres.

## AI identification (obrigatória em todo trabalho feito com IA)
Vale para os três repositórios. Usar o modelo **real** da sessão, nunca um valor copiado. Não usar em trabalho feito só por pessoas.

| Onde | O que registrar |
|---|---|
| Branch | só `tipo/assunto`; o modelo não entra no nome |
| Código | nada; o histórico do Git já identifica |
| Commit | corpo curto (o quê e por quê) e trailers |
| PR | bloco "Identificação" |

Commit:
```text
<tipo>(<escopo>): <descrição em português>

<o que mudou e por quê, até 3 linhas>

Refs: SCRUM-xx            (somente se houver história)
Co-Authored-By: <modelo> <noreply@anthropic.com>
```
PR:
```text
## Resumo
<o que mudou e por quê>
## Validação
<comandos e resultado real; o que não foi testado>
## Identificação
- IA: <modelo> via Claude Code
- História: SCRUM-xx ou nenhuma
- [ ] Diff revisado por uma pessoa

🤖 Generated with [Claude Code](https://claude.com/claude-code)
```
O agente nunca marca a caixa de revisão humana nem declara que houve revisão.

## Pre-commit checklist
- [ ] Definition of Done do `CLAUDE.md`
- [ ] Branch conferida **no mesmo comando** do commit: `test "$(git branch --show-current)" = <branch> && git commit ...` (em 2026-11-27 o editor trocou a branch no meio da tarefa e o commit caiu na `develop` local)
- [ ] `git status` e diff staged lidos por completo
- [ ] Nenhum `.env`, token, relatório, trace ou PDF da ISO
- [ ] Somente arquivos da tarefa (nunca `git add .`)
- [ ] Se a mudança criou, renomeou, moveu ou retagueou teste: `npm run docs:catalog` e o `docs/test-catalog.md` gerado entra no mesmo commit.
- [ ] `npm run verify` verde: lint sem avisos, formatação, typecheck, catálogo em dia (`docs:check`), testes dos hooks e varredura de segredos (mesmos passos do job `check` da CI, mais os locais).

  O `npm run check` **não** confere o catálogo; com ele desatualizado, o job `check` da CI falha e o GitHub bloqueia o merge (PR #29, 2026-11-29). Desde 2026-12-13 o catálogo não guarda mais o número da linha, então mudar só o corpo de um teste ou um `import` não o desatualiza.

Proteção local versionada: `.githooks/pre-commit` recusa commit em `develop`, `main` e `results` e roda lint e typecheck. Ativar uma vez por clone com `npm run setup:hooks`.

## Push e PR sem OK (clinix-qa, regra 1)
1. Checklist acima completo; diff da branch contra `origin/develop` lido por completo.
2. Varredura local de segredos: `npm run check:secrets` (lê a imagem do gitleaks, fixada por digest, do próprio `.github/workflows/quality.yml`; precisa do Docker). Achado → parar e avisar; nada é enviado.
3. `git push -u origin <branch>` só da branch de trabalho; PR só para `develop`, com o modelo abaixo.
4. No relatório: link da PR, arquivos, validação e pendências. A CI obrigatória (`check` e `smoke / test`) e o merge ficam com o responsável.

## Rotina pós-merge (sem OK, após o aviso do responsável)
1. `gh pr view <n>`: PR `MERGED` na base esperada e CI verde.
2. `git fetch --prune`; árvore limpa; trocar para `develop`; `git pull --ff-only`.
3. Conferir que o conteúdo é o da PR (`git diff --quiet <último commit da PR> HEAD`, ou o diff só com o que outras PRs trouxeram).
4. Qualquer divergência (CI vermelha, pull que não é fast-forward, alteração local, conteúdo diferente) → parar e avisar.
5. Não excluir branch; só sinalizar a branch remota que sobrou. Merge em `develop` não atualiza `main`.
Vale só para o clinix-qa. Em backend e frontend, só a sincronização segura da seção "Permissions".

## Authorization request (ações que ainda exigem OK: mostrar e esperar)
```text
Ação: commit | push | pull | PR
Repositório/branch: <nome> → <destino>
Mensagem: <mensagem completa>
Arquivos: <lista e resumo do diff>
Validação: <comandos e resultado real>
Pendências: <...>
Autoriza? (sim/não)
```
OK de commit não autoriza push. Se o diff mudar depois do OK, pedir de novo.
