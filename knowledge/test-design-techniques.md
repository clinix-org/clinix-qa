# Test design techniques

Escolha a menor combinação que cubra o risco e registre o motivo em uma linha. Vocabulário: ISTQB CTFL 4.0 e ISO/IEC/IEEE 29119-4 (técnicas de especificação).

| Situação | Técnica (rótulo do checklist) | Item de cobertura | Exemplo Clinix |
|---|---|---|---|
| Grupos tratados igual | `Partição` | cada partição válida e inválida | categoria válida × vazia × fora da lista |
| Limites e tamanhos | `Valor limite` | mínimo e máximo, cada um com o vizinho | senha 5/6/7; página 0/1 e 100/101 |
| Regras combinadas | `Tabela de decisão` | cada regra viável (coluna) | papel × estado do usuário × ação × token |
| Ciclo de vida | `Transição de estados` | transições válidas e inválidas críticas | ativo → inativo → login; salvar sem alteração → editar |
| Muitos parâmetros | `Pairwise` | cada par de valores | busca × ordenação × tamanho de página |
| Oráculo difícil | `Metamórfico` | relação entre execuções | filtro é subconjunto do total |
| Histórico/experiência | `Error guessing` | hipótese registrada | JSON malformado, e-mail duplicado, escala `750` × `750.000000` |
| Código existente | `Caixa-branca` | decisão (branch) sem teste | handlers de exceção |
| Formato da resposta | `Contrato` | campos, tipos e códigos do contrato | schema Zod da resposta do `PUT` |

**Lista fechada:** a coluna Técnica dos checklists aceita só os rótulos acima, combinados com ` + ` e com qualificador opcional entre parênteses (ex.: `Valor limite (3 pontos)`, `Error guessing (segurança)`, `Partição + Valor limite`). O `npm run docs:check` reprova rótulo fora da lista.

## Valor limite: mínimo e máximo (obrigatório quando cabe)
Decisão do responsável em 2026-11-28: sempre que a regra tiver faixa, tamanho, quantidade ou formato de comprimento fixo, testar **os dois lados**, não só o mínimo.
- Faixa `[mín, máx]`, **2 pontos** (padrão): `mín−1` (recusa), `mín` (aceita), `máx` (aceita), `máx+1` (recusa). Ex.: tamanho de página 0, 1, 100, 101.
- Valor exato N: `N−1`, `N`, `N+1`. Ex.: senha com 5, 6 e 7 dígitos (no cadastro **e** no login).
- Tamanho de texto: o máximo aceito e um a mais. Ex.: nome do usuário 255/256; nome do medicamento 200/201.
- Quantidade em lista: vazia, 1, máximo e máximo+1. Ex.: princípios ativos 0, 1, 30, 31.
- Precisão numérica: maior parte inteira e maior número de casas aceitos, e um a mais em cada. Ex.: dosagem com 12/13 dígitos inteiros e 6/7 casas.
- Limite que existe só no código (sem história): testar mesmo assim, citar a fonte do oráculo ("código, a confirmar") e levar a dúvida ao PO.
- Onde: as combinações ficam na API; na UI, só o limite que a tela trata (campo bloqueado, contador, mensagem).
- Não cabe quando não há ordem nem tamanho (ex.: perfil ADMIN/USER): aí é partição.
- Registrar no checklist quais lados foram cobertos; um lado sem teste é lacuna declarada.

### Valor limite de 3 pontos
Usar `mín−1`, `mín`, `mín+1` (e `máx−1`, `máx`, `máx+1`) quando um erro de um a mais ou um a menos tem impacto 3 (ver `risk-and-prioritization.md`) ou quando a comparação pode ser `<` no lugar de `<=`:
- **dosagens e quantidades clínicas** (ex.: dosagem mínima `0`, `0,000001`, `0,000002`);
- **valores financeiros** e qualquer número com casas decimais, em que arredondamento e escala mudam o resultado;
- limite que já teve defeito (regressão) ou que a história escreve com "a partir de"/"até".
Rótulo: `Valor limite (3 pontos)`. Fora desses casos, 2 pontos bastam: o terceiro ponto raramente acha defeito novo.

## Tabela de decisão
Modelo: condições nas linhas de cima, ações nas de baixo; cada coluna é uma regra.

| | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| C1: token válido | N | S | S | S |
| C2: papel ADMIN | – | N | S | S |
| C3: usuário ativo | – | – | N | S |
| A1: resultado | 401 | 403 | 401 | 200 |

- **Colapso:** quando uma condição não muda o resultado (ex.: sem token, o papel não importa), marque `–` e junte as colunas. Conte os casos pelas colunas que sobraram, não por 2ⁿ.
- **Regra inviável** (combinação impossível no produto) sai da tabela, com uma linha explicando por quê.
- Cada coluna vira um caso (ou uma linha de um teste parametrizado). A tabela fica no checklist da funcionalidade quando tiver mais de 3 condições.

### Matriz de controle de acesso de referência (RBAC)
Fonte única para os casos de autorização. Valores do produto observados em 2026-12; mudança de regra muda esta tabela antes dos testes.

| Ação | Sem token | Token inválido/adulterado | USER ativo | ADMIN ativo | Usuário inativo (token emitido antes) |
|---|---|---|---|---|---|
| Ler medicamentos (listar/consultar) | 401 | 401 | 200 | 200 | 401 |
| Ler usuários (listar/consultar) | 401 | 401 | 403 | 200 | 401 |
| Criar | 401 | 401 | 403 | 201 | 401 |
| Editar | 401 | 401 | 403 | 200 | 401 |
| Excluir | 401 | 401 | 403 | 204 | 401 |
| Ver o controle na tela (botão, lápis, módulo) | — | — | oculto | visível | — |

- Na API, cada funcionalidade cobre as colunas **sem token, USER e ADMIN** (regra dos testes Playwright). Token adulterado e usuário inativo têm teste próprio uma vez (autenticação), não por funcionalidade: o filtro de segurança é o mesmo para todas as rotas.
- Na UI, só a linha "Ver o controle": esconder o controle não prova autorização.

## Transição de estados
Modelo: estados nas linhas, eventos nas colunas; a célula traz o próximo estado ou `inválida`.

| Estado \ Evento | editar com mudança | salvar sem mudança | editar a partir de leitura antiga |
|---|---|---|---|
| Cadastrado | Editado | Cadastrado (nada gravado) | conforme a regra de concorrência |
| Editado | Editado | Editado (nada gravado) | conforme a regra de concorrência |

- **Cobertura mínima:** todas as transições válidas (0-switch) e as inválidas de impacto 3. Sequências de dois eventos (1-switch) só onde o estado anterior muda o resultado. Caso real: "salvar sem alteração → editar de novo" travava o medicamento (B5 da SCRUM-23) e só apareceu na sequência, não no evento isolado.
- Estados de tela (carregando, vazio, erro, desabilitado) também são transições: um caso por estado que o usuário vê.

## Pairwise (teste combinatorial)
- **Gatilho:** 3 ou mais parâmetros independentes com 3 ou mais valores cada (ex.: busca × ordenação × tamanho de página). Com 2 parâmetros, a tabela completa é pequena: use-a.
- **Como montar sem ferramenta:** liste os parâmetros do que tem mais valores para o que tem menos; preencha linha a linha garantindo que cada par de valores de dois parâmetros apareça ao menos uma vez (para 3 parâmetros com 3 valores, 9 linhas no lugar de 27, como numa tabela ortogonal L9). Confira os pares no fim, contando-os.
- **Restrições:** combinação inviável sai; valor de alto risco (limite, vazio) entra também num caso isolado, fora da tabela.
- **Onde documentar:** a tabela gerada fica no checklist da funcionalidade, numa seção "Pairwise", e os casos a citam (`Pairwise`).

## Matriz de deduplicação por camada (obrigatória)
Antes de criar um teste, confira se outra camada já detecta a falha. A camada de cima **não repete** o que a de baixo cobre.

| Tipo de regra | Camada dona | O que a camada de cima NÃO repete |
|---|---|---|
| Validação de campo, tamanho, limite e formato | Unitário do backend (quando existir) ou API | A UI cobre só **1 obrigatório** e **1 inválido representativo**, mais o limite que a tela trata sozinha (campo bloqueado, contador) |
| Autorização (RBAC) | API (matriz acima) | A UI cobre só a visibilidade ou habilitação do controle por perfil |
| Regra de negócio (duplicidade, cálculo, estado) | API | A UI cobre o fluxo feliz e a mensagem que o usuário vê, uma vez |
| Contrato (campos, tipos, códigos) | API (`Contrato`) | A UI não confere formato de resposta |
| Persistência e auditoria | API + banco (leitura) | A UI não confere o banco |
| Texto, layout, navegação, foco | UI | — |
| Lógica interna (método, classe, branch) | Unitário do repositório do produto | O `clinix-qa` não compensa unitário ausente: reporta a lacuna |

**Antes de criar teste de API:** procure no `clinix-backend` (`src/test/java`, somente leitura) o teste do controller ou do serviço da funcionalidade e registre no checklist a linha "Coberto no backend: `<Classe>` — `<o que cobre>`" (ou "nenhum"). Se o unitário já cobre a regra, o teste de API fica com o caminho principal e o contrato; as variações ficam no unitário.

## Regras gerais
- Todo caso positivo importante tem o negativo de maior risco. Não combine dois inválidos no mesmo caso.
- Não multiplique matriz completa na UI: combinações na API, um fluxo representativo na UI.
- Testes unitários pertencem ao repositório do backend/frontend: reporte lacunas, não as compense com E2E.
- Rastreabilidade: o teste declara a regra que verifica (`annotation` `rule`, ver `test-documentation.md`).
