# Git workflow

- `main`: estável. `develop`: integração. Trabalho em branch curta a partir de `develop`; PR para `develop`; depois `develop` → `main`.
- Organização GitHub: `clinix-org` (repositórios públicos, acesso por times). Repositório de testes: `clinix-qa` (criado em 2026-11-24).
- Backend e frontend: toda PR precisa da revisão e aceite de **outro** membro do time.
- `clinix-qa`: PR sem revisor obrigatório; o responsável pelo QA faz o merge.
- O agente nunca aprova nem faz merge, e não contorna proteção de branch.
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
- [ ] Os mesmos passos do job `check` da CI (`.github/workflows/quality.yml`), na ordem:
  1. `npm run check` (lint, formatação e typecheck);
  2. se a mudança tocou `tests/` ou `src/`: `npm run docs:catalog` e o `docs/test-catalog.md` gerado entra no mesmo commit;
  3. `npm run docs:check` deve responder "em dia".

  O `npm run check` **não** confere o catálogo. O catálogo guarda o número da linha de cada teste, então até um `import` novo o desatualiza; com ele desatualizado, o job `check` falha e o GitHub bloqueia o merge (PR #29, 2026-11-29).

Proteção local: o hook `.git/hooks/pre-commit` (fora do versionamento, instalado em cada clone) recusa commit em `develop`, `main` e `results`.

## Push e PR sem OK (clinix-qa, regra 1)
1. Checklist acima completo; diff da branch contra `origin/develop` lido por completo.
2. Varredura local de segredos: o mesmo comando do passo "Procurar segredos" de `.github/workflows/quality.yml` (mesma imagem fixada por digest; sem dependência nova). Achado → parar e avisar; nada é enviado.
3. `git push -u origin <branch>` só da branch de trabalho; PR só para `develop`, com o modelo abaixo.
4. No relatório: link da PR, arquivos, validação e pendências. A CI obrigatória (`check` e `smoke / test`) e o merge ficam com o responsável.

## Rotina pós-merge (sem OK, após o aviso do responsável)
1. `gh pr view <n>`: PR `MERGED` na base esperada e CI verde.
2. `git fetch --prune`; árvore limpa; trocar para `develop`; `git pull --ff-only`.
3. Conferir que o conteúdo é o da PR (`git diff --quiet <último commit da PR> HEAD`, ou o diff só com o que outras PRs trouxeram).
4. Qualquer divergência (CI vermelha, pull que não é fast-forward, alteração local, conteúdo diferente) → parar e avisar.
5. Não excluir branch; só sinalizar a branch remota que sobrou. Merge em `develop` não atualiza `main`.
Vale só para o clinix-qa; backend e frontend só com autorização.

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
