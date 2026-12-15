# Cadastro de medicamentos — SCRUM-21
Risco: Alto | Base: critérios da SCRUM-21 (RN01–RN04, RNI01–RNI04) | Oráculo: critérios; normalização do nome e composição com vários princípios ativos são do código, a confirmar | Técnicas: partição, valor limite (dosagem −1, 0, 0,000001), tabela de decisão (duplicidade), estados (perfil)
Plano aprovado pelo responsável em 2026-11-26 (API e UI). Testado contra backend `feat/SCRUM-21` (PR #15) e frontend `feat/SCRUM-21` (PR #8).

| OK | Comportamento esperado | Técnica | Onde | Suíte/CI |
|---|---|---|---|---|
| [x] | Deve retornar 201, estoque zero, data/hora e responsável quando o ADMIN cadastra um medicamento válido | Partição | API | smoke/PR |
| [x] | Deve recusar sem cadastrar quando: o USER tenta cadastrar (403); não há token (401) | Tabela de decisão | API (2) | regression/noturno |
| [x] | Deve recusar quando a dosagem é: zero; negativa | Valor limite | API (2) | regression/noturno |
| [x] | Deve cadastrar quando a dosagem é a menor positiva aceita (0.000001) | Valor limite | API | regression/noturno |
| [x] | Deve cadastrar quando: o nome tem o máximo de 200 caracteres; há o máximo de 30 princípios ativos; a dosagem tem 12 dígitos inteiros | Valor limite (máximo) | API (3) | regression/noturno |
| [x] | Deve recusar quando: o nome tem 201 caracteres; a lista de princípios ativos está vazia; há 31 princípios ativos; a dosagem tem 13 dígitos inteiros; a dosagem tem 7 casas decimais | Valor limite (máximo) | API (5) | regression/noturno |
| [x] | Deve indicar o campo obrigatório quando falta: o nome; o princípio ativo; a dosagem; a unidade; a categoria; a apresentação; o fabricante | Partição | API (7) | regression/noturno |
| [x] | Deve recusar quando a opção não pertence à lista de: unidade; categoria; apresentação | Partição | API (3) | regression/noturno |
| [x] | Deve retornar as listas de unidades, categorias e apresentações quando o usuário está autenticado | Partição | API | regression/noturno |
| [x] | Deve retornar 409 e "Medicamento já cadastrado." quando nome, dosagem e unidade já existem | Tabela de decisão | API | smoke/PR |
| [x] | Deve cadastrar quando o nome é igual e muda: a dosagem; a unidade | Tabela de decisão | API (2) | regression/noturno |
| [x] | Deve aparecer na listagem quando o cadastro é concluído | Partição | API | regression/noturno |
| [x] | Deve exibir "Novo Medicamento" quando o ADMIN abre a lista | Tabela de decisão | UI | smoke/PR |
| [x] | Não deve exibir "Novo Medicamento" quando o USER abre a lista | Tabela de decisão | UI | regression/noturno |
| [x] | Deve apresentar os campos obrigatórios e as listas de opções quando o formulário abre | Partição | UI | regression/noturno |
| [x] | Deve alertar e não enviar quando há campo obrigatório vazio | Partição | UI | regression/noturno |
| [x] | Deve alertar e não enviar quando a dosagem é zero | Valor limite | UI | regression/noturno — alerta da tela e nenhum POST |
| [x] | Deve aceitar no máximo 200 caracteres quando o nome digitado passa do limite | Valor limite (máximo) | UI | regression/noturno |
| [x] | Deve aceitar o valor no campo quando a dosagem tem: 12 dígitos inteiros; 6 casas decimais | Valor limite (máximo) | UI (2) | regression/noturno — cadastra pela tela |
| [x] | Deve alertar e não enviar quando a dosagem tem: 13 dígitos inteiros; 7 casas decimais | Valor limite (máximo) | UI (2) | regression/noturno — alerta da tela e nenhum POST |
| [x] | Deve preservar o valor decimal quando o ADMIN digita 500,5 na dosagem | Error guessing | UI | regression/noturno — regressão do Jira SCRUM-48 (corrigido) |
| [x] | Deve recusar sem alterar quando o USER (403) ou sem token (401) tenta editar um medicamento (SCRUM-23 RN01) | Tabela de decisão | API (2) | regression/noturno |
| [x] | Deve recusar sem excluir quando o USER (403) ou sem token (401) tenta excluir um medicamento (SCRUM-25) | Tabela de decisão | API (2) | regression/noturno |
| [x] | Deve exibir sucesso e mostrar o medicamento na lista quando todos os campos são válidos | Partição | UI | smoke/PR |
| [x] | Deve exibir "Medicamento já cadastrado." quando o medicamento já existe | Tabela de decisão | UI | regression/noturno |

Massa: nome único por teste, com a etiqueta de origem (`[PW] QA Medicamento <8 hex>`, fabricante `[PW] Fabricante QA`); a fixture `medications` remove por `DELETE /medications/{id}` tudo o que o teste criou, pela API ou pela tela, mesmo em falha. Na UI, a sessão vem da API (token no localStorage), sem login pela tela. Nenhum dado real.
Prova de falha (2026-11-26): backend adulterado em cópia temporária (sem `@PreAuthorize`, dosagem 0 aceita, duplicidade desligada, responsável fixo, fabricante opcional): cada adulteração reprovou exatamente o teste correspondente; os demais 17 passaram. UI: frontend adulterado em cópia temporária (botão para todos, lista sem obrigatoriedade, fabricante opcional, dosagem 0 aceita, texto de sucesso trocado, aviso de duplicidade desligado): 6 de 6 reprovados pelo motivo certo; o teste do botão para ADMIN, não adulterado, passou.
Fora do escopo: edição (SCRUM-23, ver `medications-edit.md`) e exclusão (o DELETE só é usado para limpar massa); estoque; filtro; carga (k6, depois).
Exploratório: feito em 2026-11-28 (link acima); restam: vários princípios ativos (até 30), dosagem com vírgula e 6 casas, nome com acento/caixa/espaços, duplo clique em Cadastrar, teclado, nome longo no toast.
Limites máximos (2026-11-28): oráculo é o código (`@Size`, `@Digits` e colunas do banco), a confirmar na história. Prova de falha em cópias temporárias do backend no PostgreSQL local: limites +1 e lista vazia aceita reprovaram exatamente os 5 testes de recusa daqui e o do nome do usuário; limites −1 reprovaram exatamente os 3 de aceite daqui e o do nome do usuário.
Prova de falha (2026-11-28, cópias temporárias): backend sem `@PreAuthorize` em editar/excluir reprovou os 2 testes do USER (os de sem token seguem barrados pelo filtro de segurança); frontend sem `maxLength`, com máximo e casas maiores reprovou nome 200, 13 dígitos e 7 casas; com máximo de 11 dígitos e 5 casas reprovou os 2 de aceite. A dosagem de 6 casas usa 1.123456, porque o navegador conta o passo a partir do mínimo (0.000001 sempre seria válido).
Exploratório (2026-11-28): ver `../exploratory/2026-11-28-medications.md`; achados confirmados pelo responsável viraram os bugs Jira SCRUM-48 (vírgula) e SCRUM-49 (categoria). Prova (2026-11-29): numa cópia do frontend com os dois corrigidos, os testes deles passaram.
SCRUM-48 corrigido (2026-12-06, PR clinix-frontend #11, develop `04e733f`): a dosagem virou campo de texto (`type="text"`, `inputMode="decimal"`) e aceita ponto ou vírgula como único separador decimal. Sem o balão nativo, os testes de UI de limite e zero conferem o alerta da própria tela (`medications-create-error`) e que nenhum POST sai para a API; os de aceite cadastram pela tela; o da vírgula confere o campo, o toast e a lista (`500,5 mg`). Prova de falha em cópias temporárias do frontend: a versão antiga (`ef2ad24`) reprovou zero, 13 dígitos, 7 casas e 500,5 (`5005`); limites +1, zero aceito e vírgula descartada reprovaram os mesmos 4 (13 dígitos e zero pela ausência de POST, já que a API devolve a mesma mensagem); limites −1 reprovaram os 2 de aceite. Validação completa (técnicas e exploratório, 58/58 em pt-BR e en-US) no Qase, execução 16. Inconclusivo: tecla decimal do teclado numérico.
Observações (baixa severidade, fora dos critérios):
- O 401 sem token não traz `requestId`, e o texto diz "Sessão expirada ou inválido." (concordância). Já existia antes da SCRUM-21.
- `createdAt` do POST tem nanossegundos; o valor persistido no PostgreSQL tem microssegundos. O instante coincide em milissegundos.
- Rota inexistente na API devolve 500 `INTERNAL_ERROR` em vez de 404 (visto na CI contra a `develop` e na branch da história). Já existia antes da SCRUM-21. Bug: Jira SCRUM-45 (migrado do Qase CLINIX-2 em 2026-11-28); teste "deve responder 404 quando a rota não existe" (`tests/api/health.spec.ts`) falha marcado com ele e passou numa cópia do backend com o 404 tratado.
- A `develop` do frontend tem um botão decorativo "Novo medicamento", visível a todos e sem ação. O teste exige o texto exato da história para não aceitá-lo.
Riscos restantes / dúvidas (para o PO):
- Duplicidade: a história usa nome + dosagem + unidade; o código também compara o **nome do princípio ativo** (mesmo nome comercial, 500 mg, princípio ativo diferente = permitido). Qual vale?
- Composição: a história tem um princípio ativo; o código aceita de 1 a 30, cada um com dosagem e unidade.
- Nome igual com caixa/espaços diferentes conta como duplicado? (o código diz que sim; a história não diz).
- Unidades: a história cita "ml", que não está na lista; micrograma aparece como `mgc` (usual: `mcg`/`µg`), enquanto existe `mcg/mL`.
- "Alerta antes de salvar": campo vazio é barrado pelo balão nativo do navegador (o teste verifica `validationMessage` e que nada foi gravado). Desde o SCRUM-48, a dosagem (zero, limites, formato) é barrada pelo alerta próprio da aplicação. O balão nativo atende para os campos vazios?
- RN02: data/hora/usuário ficam na resposta da API e na auditoria; não aparecem na tela. Basta?
Veredito proposto: LIBERADO para os critérios da SCRUM-21 como escritos (28/28) — 2026-11-26, backend `569de32`, frontend `164fde0`; ver `../test-runs/2026-11-26-scrum-21-medications.md`. Ressalvas: as 6 dúvidas acima podem mudar o resultado esperado; decisão final do responsável.
