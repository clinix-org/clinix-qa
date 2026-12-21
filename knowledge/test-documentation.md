# Test documentation

Um arquivo por funcionalidade em `docs/features/`, até uma página. Detalhes ficam no código; não duplicar passos.

Markdown para documentos, JSON para massa; PDF e TXT não são versionados.
Plano: `docs/test-plan.md`. Histórico: `docs/test-runs/AAAA-MM-DD-scrum-xx-feature.md`, a partir de `_template.md`.
A linha **Prova de falha** do modelo é obrigatória: para cada teste novo, onde ele falhou (alvo ou commit sem a correção) e por qual motivo. Teste que nunca falhou não prova nada.
Catálogo: `docs/test-catalog.md`, separado em API, UI e desempenho (k6). É **gerado** por `npm run docs:catalog`; nunca editar à mão. Teste novo, renomeado ou removido exige gerar de novo; a CI (`docs:check`) reprova a PR com o catálogo desatualizado.
Registrar execução em: história testada, reteste, regressão antes de `develop` → `main` e sessão exploratória. Nunca preencher resultado não executado.
Defeitos: Bug no Jira (seção "Jira"). O Qase fica só com casos e execuções. Falha de segurança não vai para o repositório público nem para o Qase; no Jira (privado) vai sem detalhe explorável além do necessário para corrigir.

## Jira (bugs) — desde 2026-11-28
- **Quando vira card:** só defeito contra regra de negócio ou critério de aceite, achado ao testar uma história (ou na sessão exploratória). Falha da CI não abre card sozinha: passa por triagem.
- **Fluxo:** o agente avisa o responsável (história, critério, esperado, obtido, severidade e rascunho) → o responsável **confirma que é bug** e dá OK → o agente procura duplicado, cria o card e devolve o link → o responsável revisa no Jira e confirma → o agente marca o teste (`Jira SCRUM-n`) e atualiza checklist e `test-runs/`. Um OK por card.
- **Defeito em PR não aprovada (decisão do responsável em 2026-12-07):** não vira card. Vai para o DEV na revisão da própria PR no GitHub. O agente redige a revisão fora do repositório (`<local-qa-ops>/relatorios/AAAA-MM-DD-prNN-revisao-github.md`) e só a publica depois do OK do responsável. A revisão é do tipo "Request changes" e tem um resumo (bloqueantes em tabela: problema, como reproduzir, esperado), comentários nas linhas do código, o que passou, a evidência e o rodapé de IA. Não leva e-mail, URL interna nem link do Jira (repositório público). A reprodução manual fica na coleção do Postman (`<local-qa-ops>/postman/`, só para debug), pasta "03 Revisão de PR". Os testes que falham pelo problema não recebem marcação de defeito. Se a PR for mesclada com o problema, ele vira card pelo fluxo acima. Decisão de produto levantada na revisão (regra ambígua ou incompleta) também vai ao PO.
- **Não vira card:** acento, erro de digitação, texto e ajuste visual simples. O agente informa o responsável, que avisa o DEV.
- Vários problemas da mesma causa ou do mesmo fluxo vão em **um card só**, em tabela (situação, esperado, obtido).
- **Campos:** tipo Bug; pai = épico da história; vínculo **Blocks** com a história quando quebra critério de aceite (`Relates` para ponto menor); prioridade pela severidade; rótulos `qa` e `qa-ia`; print anexado (vídeo e trace por link da CI: o Free tem 2 GB no total). Rodapé fixo: "Registrado pelo agente de QA (Claude, IA) e aprovado pelo responsável de QA." Sem nome de pessoa nem modelo (decisão do responsável em 2026-11-28, por LGPD).
- **Conteúdo:** modelo da seção "Defect template", com sugestão de correção e mensagem sugerida para a tela sempre que houver.
- **Acesso:** API REST v3. Credenciais nunca em arquivo do repositório, log, diff ou saída.
- **Técnica (verificado em 2026-11-28):** projeto `SCRUM` (team-managed), Bug = tipo `10007`; descrição em ADF; o vínculo vai na criação em `update.issuelinks` com `outwardIssue` = história (o card "blocks" a história); anexo por `POST /issue/{key}/attachments` com `X-Atlassian-Token: no-check`. Duplicado: JQL `project = SCRUM AND issuetype = Bug AND text ~ "<termo>"`.
- O endereço do site do Jira não entra no repositório público.
- **Proteção (decisão do responsável em 2026-11-28):** o agente **nunca exclui** card e **nunca altera** o que já existe no Jira (texto, campos, status, sprint, vínculos, comentários de outros) sem OK explícito para aquela ação. Ler é livre.
- Antes de pedir o OK de uma alteração, avisar o que pode se perder ou atrapalhar PO e DEV: história em sprint ativa (quadro rodando), card em andamento, critério de aceite que muda o resultado esperado dos testes. Guardar o texto anterior em `<local-qa-ops>/backups/jira/AAAA-MM-DD/` (fora do repositório) antes de alterar.
- **Bug curto:** o início do card responde em poucas linhas o que o DEV precisa (onde, o que acontece, o que deveria acontecer, como reproduzir). Detalhes, causa provável e evidências ficam depois, numa seção "Detalhes". Meta: metade do tamanho do SCRUM-43.
- **Evidência marcada (decisão do responsável em 2026-11-29):** sempre que possível, o print marca em vermelho (moldura de 3px, `#d32f2f`) o campo, a célula ou a coluna onde o defeito aparece, com recorte só da área relevante. Quando ajudar, mostra o certo e o errado lado a lado (ex.: SCRUM-48: "5.005 mg" digitado com vírgula × "500,5 mg" digitado com ponto) e usa massa com nome que explica o caso (ex.: "QA SCRUM-49 cadastrado como Analgésico"). Arquivo `scrum-<n>-<o-que-mostra>.png`. A massa criada para o print é apagada ao final. Ao trocar a imagem de um card: guardar a antiga no backup, excluí-la só com OK e ajustar a linha "Evidência" da descrição para dizer o que o print mostra.
- Quadro "SCRUM board" (lido em 2026-11-28): colunas To Do, In Progress, Em teste, Revisão (status "Em revisão") e Done. Card criado fica em "Tarefas pendentes", fora de sprint (backlog). Mover de coluna ou colocar numa sprint é alteração: só com OK.

## Histórias do Jira (padrão de escrita) — aprovado em 2026-11-28
Referência: SCRUM-1 reescrita. Base: guia de histórias e critérios da Atlassian, INVEST (Bill Wake) e Dado/Quando/Então (Dan North).
- **Título:** a funcionalidade inteira, não um cenário (ex.: "Login com e-mail e senha").
- **COMO / QUERO / PARA**, uma linha cada: papel real do Clinix (colaborador, administrador), a necessidade (não a tela nem o botão) e o benefício.
- **Regras de negócio** numeradas (RN01…): curtas, uma regra por linha, sem repetir a mesma regra em outra seção.
- **Critérios de aceite** numerados (CA01…), cada um com resultado de passou/falhou. Com condição, usar **Dado / Quando / Então**; mensagens da tela entre aspas, com o texto exato.
- **Fora do escopo:** uma linha.
- **Decisão pendente do PO:** marcada em itálico junto ao item; nenhuma deve sobrar quando a história entra na sprint.
- Não entra: contexto longo, detalhe de implementação, lista de perguntas solta, texto repetido. Detalhe técnico indispensável (contrato de API) vai numa seção curta "Notas técnicas".
- INVEST como checklist: independente, negociável, valiosa, estimável, pequena e testável. História grande demais: sugerir divisão.
- O agente só **propõe** o texto; alterar a história no Jira exige OK (seção "Jira"), backup do texto anterior e aviso se a história está numa sprint ativa.

## k6 scripts
O catálogo lê o cabeçalho de cada script em `performance/` (pastas `lib/` são ignoradas). Um `// case:` por caso, no mesmo padrão "deve X quando Y":
```js
// story: SCRUM-1
// feature: Login
// case: deve manter p95 abaixo da meta quando 20 usuários fazem login ao mesmo tempo
```

## Qase (gestão de testes)
- **Desempenho não é espelhado no Qase** (decisão do responsável em 2026-12-20): o resultado é número e tendência, não passou/falhou por caso. Casos no cabeçalho dos scripts (catálogo), plano e histórico em `docs/features/performance.md`, execuções em `docs/test-runs/AAAA-MM-DD-performance-<perfil>.md` com a tabela impressa pelo k6.
- Em 2026-12-20 a API do Qase recusou a leitura de uma suíte com "Business plan subscription is required to use API" (403), e o contexto do projeto voltou vazio. Antes de sincronizar, testar uma leitura; se continuar recusada, avisar o responsável.
- O repositório é a fonte; o Qase é um espelho para consulta e gestão. O histórico oficial continua em `docs/test-runs/`.
- Limites do Free (docs oficiais, lidos em 2026-11-27): resultados de execução, **defeitos** e histórico de alterações ficam acessíveis por 30 dias; casos e suítes não expiram. 500 MB de armazenamento, 2 projetos, 2 execuções ativas, 5.000 resultados por mês via API, 150 requisições por minuto.
- Sincronização (autorizada pelo responsável em 2026-11-27, sem pedir OK a cada lote): ao concluir testes de uma história e ao alterar um teste que falhava ou estava bloqueado, atualizar casos e execução, citando o bug do Jira no `comment` do resultado. Antes, comparar os títulos do catálogo com os casos do Qase e recriar o que faltar. Depois, exportar a cópia local. Exclusão continua exigindo OK. Defeito novo não é mais criado no Qase (seção "Jira").
- Acesso pelo MCP oficial (`@qase/mcp-server`), com o token configurado no escopo do usuário do Claude Code, fora do repositório. O token nunca entra em arquivo do projeto, log ou diff.
- Estrutura: suíte = tipo › funcionalidade (`API › Login`, `UI › Login`, `Desempenho › Login`). Caso = o mesmo título do código; descrição com o grupo e o caminho do arquivo; tags com a história (`SCRUM-1`), `smoke` e `critical`; marcado como automatizado.
- A identidade do caso é o título, como no código. IDs do Qase não entram no código nem nos títulos.
- Execução: uma por registro em `test-runs/`, com o mesmo nome do arquivo e os SHAs testados; resultados copiados da execução real, nunca de leitura de código.
- Em 2026-11-27, `qase_ci_report` com `defect: true` respondeu sucesso, mas não gravou os resultados (a execução ficou aberta e "untested"). Não usar `defect: true`; citar o defeito no `comment` e reler a execução após gravar.
- Ainda em 2026-11-27, com `qase_result_record`, a releitura imediata da execução mostrou "untested" e, segundos depois, os resultados certos: a leitura do Qase atrasa. Reler depois de alguns segundos antes de concluir que não gravou; não regravar (duplica o resultado). Concluir a execução (`qase_run_complete`) só depois de ver os resultados. Em 2026-11-29, uma execução com 172 resultados (`qase_ci_report`) apareceu como "untested" por cerca de 1 minuto antes de mostrar os números certos; a execução de 23 resultados apareceu na hora.
- Limites do Free vistos em 2026-11-26: sem busca QQL (ler com `qase_get`); a API não liga defeito a resultado existente (citar os títulos dos testes no defeito); resultado individual não é relido sem o hash (o detalhe fica em `test-runs/`).
- Exclusões no Qase e o acesso direto `qase_api` ficam bloqueados nas permissões do usuário do Claude Code.
- Cópia local: após cada sincronização, exportar o projeto do Qase em JSON para `<local-qa-ops>/backups/qase/AAAA-MM-DD/`, fora do repositório (defeitos não vão para o repositório público).

## Writing pattern
Sem números ou IDs sequenciais. A identidade do caso é: **funcionalidade › comportamento › título**.
- Título: "deve <resultado observável> quando <condição>", único no grupo.
- Grupo: `test.describe` com o nome da funcionalidade ou regra. Um arquivo por comportamento: `tests/api/auth/login.spec.ts`.
- O mesmo título vale no checklist e no código. A ordem não importa: insira o caso novo onde fizer sentido.
- Tag diz quando/onde roda; `annotation` do tipo `story` liga à história do Jira. O código `SCRUM-xx` não entra no título.
- `annotation` do tipo `rule` (opcional, desde 2026-12-13) liga o caso à regra que ele verifica: `{ type: 'rule', description: 'RN02' }` (várias regras: uma anotação por regra). Todo teste **novo** declara a regra quando a história numera regras ou critérios (RN, RNI, CA, P do PO); o catálogo mostra a coluna "Regra". Testes antigos sem a anotação continuam válidos.
- `test.step` só em fluxo longo de UI, com nome da ação do usuário.
- Bom: deve retornar 200 e um token utilizável quando o ADMIN informa credenciais válidas.
- Fraco: deve retornar status 200 (sem condição, não prova o comportamento).
- Dois comportamentos independentes viram dois casos. Gherkin não é usado.
- Renomear o título exige atualizar o checklist; o histórico em `test-runs/` não muda.

## Feature template
```markdown
# <Feature> — SCRUM-xx
Risco: Alto (P3 × I3: <motivo de cada eixo>) | Base: <critério> | Oráculo: <fonte> | Técnicas: <quais e por quê>
Coberto no backend: <Classe de teste — o que cobre> | nenhum

| OK | Comportamento esperado | Técnica | Onde | Suíte/CI |
|---|---|---|---|---|
| [ ] | Deve retornar 200 e token utilizável quando a credencial é válida | Partição | API | smoke/PR |

Pairwise: <tabela gerada, só quando a técnica é usada>
Fora do escopo: <...>
Exploratório: <link da sessão>
Riscos restantes / dúvidas: <...>
Veredito: LIBERADO | BLOQUEADO — data, SHA backend, SHA frontend, link da execução
```
`[x]` significa implementado e executado com sucesso no SHA registrado. Nunca marcar por leitura de código.
**Verificado pelo `npm run docs:check`** (`scripts/check-features.mjs`): a linha de cabeçalho com `Risco: Alto|Médio|Baixo`, `Base:`, `Oráculo:` e `Técnicas:`; a coluna Técnica em toda tabela de casos; e cada valor da coluna dentro da lista fechada de `test-design-techniques.md`. A linha "Coberto no backend" é exigida em todo checklist novo; os 5 anteriores a 2026-12-13 estão listados no script como exceção, e a exceção sai quando o checklist ganhar a linha.

## Defect template
Título (onde + o que + condição) · ambiente/SHA · passos mínimos · esperado e **fonte** · obtido · evidência mascarada e marcada em vermelho (seção "Jira") · `requestId` · severidade · reprodutibilidade · sugestão de correção (quando cabível).
Antes de reportar: reproduzir 2 vezes e separar produto, teste, ambiente e massa.

**Sugestão de correção:** incluir **sempre** (pedido do responsável em 2026-11-28), em seção própria, marcada como "Sugestão do QA — a confirmar": o comportamento esperado e, quando houver texto na tela, a mensagem sugerida.
- Válida: coerente com a história e o oráculo, sem criar regra nova de negócio, sem abrir risco (ex.: enumeração de usuários) e verificável pelo teste existente. Ex.: texto da mensagem ao usuário, código HTTP, validação ausente.
- Pista técnica (classe, método, configuração) é permitida em seção separada "Causa provável (análise do QA, a confirmar pelo DEV)", nunca como a correção certa.
- Quando depende de decisão de produto ou a causa é desconhecida: dizer isso e apontar a decisão pendente (ex.: "código 423 ou 403, a confirmar com o PO").
- Falha de segurança: nenhuma sugestão em local público.
- A sugestão não muda o resultado esperado dos testes; só a história confirmada muda. Sugestão aceita pelo responsável passa a ser base no checklist da funcionalidade.
Defeito fechado exige reteste e regressão da área afetada.
