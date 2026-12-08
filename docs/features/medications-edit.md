# Edição de medicamentos — SCRUM-23
Risco: Alto | Base: SCRUM-23 (RN01–RN03, RNI03–RNI05; RNI01, RNI02 e mensagens de tela dependem do frontend) | Oráculo: critérios da história; contrato do PUT pela `develop` e pelo teste do próprio backend (a confirmar) | Técnicas: partição, tabela de decisão (duplicidade × próprio medicamento), estados (perfil), error guessing (edição após edição, concorrência)
Testado contra backend `feat/SCRUM-23` (PR clinix-backend #18): `bbf9fe1` em 2026-12-07 e reteste de `edd936f` em 2026-12-08, em cópia temporária com H2. Base de comparação: `develop` `7522778` (H2 e PostgreSQL).

| OK | Comportamento esperado | Técnica | Onde | Suíte/CI |
|---|---|---|---|---|
| [x] | Deve retornar 200 e gravar nome, categoria, apresentação e fabricante quando o ADMIN edita o medicamento | Partição | API | smoke/PR |
| [x] | Deve gravar a nova composição quando o ADMIN, num medicamento já editado: muda só a dosagem; muda só a unidade; inclui um princípio ativo; remove um princípio ativo (RNI03) | Error guessing | API (4) | regression/noturno — corrigido em `edd936f` |
| [ ] | Deve devolver os princípios ativos do próprio medicamento quando medicamentos diferentes são editados ao mesmo tempo | Error guessing | API | regression/noturno — `edd936f`: sem troca de composição, mas edições simultâneas do mesmo medicamento recebem 409 |
| [x] | Deve retornar 409 e "Medicamento já cadastrado." sem alterar quando a edição repete nome, dosagem e unidade de outro medicamento (RN03) | Tabela de decisão | API | regression/noturno |
| [x] | Deve salvar quando o ADMIN mantém nome, dosagem e unidade do próprio medicamento e muda o fabricante (RN03) | Tabela de decisão | API | regression/noturno |
| [ ] | Deve salvar a edição seguinte quando o ADMIN antes salvou o medicamento sem nenhuma alteração | Error guessing (estados) | API | regression/noturno — falha em `edd936f` (409 permanente) |
| [x] | Deve manter id, quantidade, status, data e responsável do cadastro quando o corpo da edição tenta alterá-los (RNI03) | Partição | API | regression/noturno |
| [x] | Deve mostrar o nome novo na listagem e não o antigo quando o ADMIN renomeia o medicamento (RNI05, nível API) | Partição | API | regression/noturno |
| [ ] | Deve responder com o medicamento editado, com o mesmo id e os dados do cadastro, quando o ADMIN salva a edição | Contrato | API | regression/noturno — falha na PR; em `edd936f` a resposta traz os valores anteriores à edição; oráculo a confirmar |
| [x] | Deve recusar com 400 sem alterar quando a edição não informa: o nome; a lista de princípios ativos; a dosagem; a categoria; a apresentação; o fabricante (RNI04) | Partição | API (6) | regression/noturno |
| [x] | Deve retornar 404 e "Medicamento não encontrado." quando o medicamento não existe | Partição | API | regression/noturno |
| [x] | Deve recusar sem alterar quando o USER (403) ou sem token (401) tenta editar (RN01) | Estados | API (2) | regression/noturno — em `manage-medication-access.spec.ts` |
| [ ] | RN02: cada edição registra quem, quando, quais campos mudaram e os valores anteriores e novos | — | — | sem API de consulta; verificado no banco (ver "Achados") |

`[ ]` = implementado e executado, falhando na PR pelos problemas apontados na revisão dela. Na `develop` os 19 testes deste arquivo passam (H2 e PostgreSQL, 3 vezes).
Massa: `newMedication()` com a etiqueta `[PW]`, removida pela fixture `medications`. Nenhum dado real.
Prova de falha: os mesmos 18 testes, sem alteração, passam na `develop` e 6 falham na PR pelo motivo esperado (409 do histórico; composição de outro medicamento; `id` do histórico e sem `createdAt`/`createdBy`).

Achados (vão ao DEV na revisão da PR clinix-backend #18; sem card no Jira, porque a PR não foi aprovada):
- A PR quebra a compilação dos testes do backend (`MedicationControllerTest`), e por isso `docker compose build` falha: `-DskipTests` pula a execução, mas compila os testes. O backend não tem CI que pegaria isso.
- Princípio ativo: a partir da 2ª edição, mudar só dosagem, unidade ou a lista é recusado com 409 "Versão do medicamento já reservada no último histórico". Na `develop` funciona.
- Edições simultâneas de medicamentos diferentes devolvem princípios ativos trocados na resposta (31 de 60 numa rajada manual). O cadastro persistido fica correto.
- RN02 incompleto: o histórico grava só o estado novo (sem valores anteriores, sem a lista de campos alterados), não grava os princípios ativos, não registra o estado do cadastro original e não tem endpoint de consulta. A data da edição fica numa coluna chamada `duplicate_key`.
- A resposta do PUT mudou: `id` passou a ser o do histórico e saíram `createdAt`/`createdBy`.

Reteste de `edd936f` (2026-12-08): build e 73 testes do backend passam; 16 de 19 testes de API passam (3 repetições).
- Corrigidos: build; 409 ao editar princípio ativo; composição de outro medicamento na resposta; o histórico tem tabela própria e coluna `updated_at`.
- Novo (bloqueante): salvar sem alteração cria uma versão igual no histórico, porque a dosagem enviada (`750`) é comparada com a gravada (`750.000000`) com `BigDecimal.equals`. A partir daí, **toda edição do medicamento responde 409**, inclusive com mudança real.
- Novo (bloqueante): a resposta do PUT traz os valores **anteriores** à edição (o snapshot gravado no histórico), não os salvos.
- RN02 parcial: o histórico guarda quem, quando e os valores anteriores; faltam os campos alterados e o valor novo explícitos, e não há consulta.
- Edições simultâneas do mesmo medicamento: 9 de 20 respondem 409 "Versão do medicamento já reservada no último histórico".

Fora do escopo: tela de edição (RNI01, RNI02, mensagem de sucesso, alerta de campo inválido): o frontend não tem a funcionalidade; carga (k6).
Riscos restantes / dúvidas (para o PO e o DEV):
- Edição sem nenhuma alteração: em `edd936f` o DEV escolheu 204 (mas só funciona quando a dosagem vem com a mesma escala do banco). A história não define: confirmar com o PO.
- Onde e como o histórico será consultado (API, tela, só banco)? Sem isso, RN02 não tem teste automatizado de ponta a ponta.
- Contrato do PUT: manter `MedicationResponse` (como na `develop`) ou devolver o registro do histórico?
- Produção usa `ddl-auto=validate` por padrão no perfil `prod` e não há Flyway: a tabela nova precisa de migração.
- Não verificado: a PR rodando sobre PostgreSQL (a imagem não compila); duas edições simultâneas do mesmo medicamento (vi 409 "Nao foi possivel salvar..." em 3 de 30, sem comparar com a `develop`).
Veredito proposto: BLOQUEADO — 2026-12-08, backend `feat/SCRUM-23` `edd936f`, frontend não se aplica; ver `../test-runs/2026-12-08-scrum-23-medication-edit-retest.md` (anterior: `2026-12-07-scrum-23-medication-edit.md`, `bbf9fe1`).
