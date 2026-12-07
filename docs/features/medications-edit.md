# Edição de medicamentos — SCRUM-23
Risco: Alto | Base: SCRUM-23 (RN01–RN03, RNI03–RNI05; RNI01, RNI02 e mensagens de tela dependem do frontend) | Oráculo: critérios da história; contrato do PUT pela `develop` e pelo teste do próprio backend (a confirmar) | Técnicas: partição, tabela de decisão (duplicidade × próprio medicamento), estados (perfil), error guessing (edição após edição, concorrência)
Testado contra backend `feat/SCRUM-23` (PR clinix-backend #18, `bbf9fe1`) em cópia temporária com H2, porque a imagem Docker da PR não compila. Base de comparação: `develop` `7522778` (H2 e PostgreSQL).

| OK | Comportamento esperado | Técnica | Onde | Suíte/CI |
|---|---|---|---|---|
| [x] | Deve retornar 200 e gravar nome, categoria, apresentação e fabricante quando o ADMIN edita o medicamento | Partição | API | smoke/PR |
| [ ] | Deve gravar a nova composição quando o ADMIN, num medicamento já editado: muda só a dosagem; muda só a unidade; inclui um princípio ativo; remove um princípio ativo (RNI03) | Error guessing | API (4) | regression/noturno — falha na PR (409), passa na `develop` |
| [ ] | Deve devolver os princípios ativos do próprio medicamento quando medicamentos diferentes são editados ao mesmo tempo | Error guessing | API | regression/noturno — falha na PR |
| [x] | Deve retornar 409 e "Medicamento já cadastrado." sem alterar quando a edição repete nome, dosagem e unidade de outro medicamento (RN03) | Tabela de decisão | API | regression/noturno |
| [x] | Deve salvar quando o ADMIN mantém nome, dosagem e unidade do próprio medicamento e muda o fabricante (RN03) | Tabela de decisão | API | regression/noturno |
| [x] | Deve manter id, quantidade, status, data e responsável do cadastro quando o corpo da edição tenta alterá-los (RNI03) | Partição | API | regression/noturno |
| [x] | Deve mostrar o nome novo na listagem e não o antigo quando o ADMIN renomeia o medicamento (RNI05, nível API) | Partição | API | regression/noturno |
| [ ] | Deve responder com o medicamento editado, com o mesmo id e os dados do cadastro, quando o ADMIN salva a edição | Contrato | API | regression/noturno — falha na PR; oráculo a confirmar |
| [x] | Deve recusar com 400 sem alterar quando a edição não informa: o nome; a lista de princípios ativos; a dosagem; a categoria; a apresentação; o fabricante (RNI04) | Partição | API (6) | regression/noturno |
| [x] | Deve retornar 404 e "Medicamento não encontrado." quando o medicamento não existe | Partição | API | regression/noturno |
| [x] | Deve recusar sem alterar quando o USER (403) ou sem token (401) tenta editar (RN01) | Estados | API (2) | regression/noturno — em `manage-medication-access.spec.ts` |
| [ ] | RN02: cada edição registra quem, quando, quais campos mudaram e os valores anteriores e novos | — | — | sem API de consulta; verificado no banco (ver "Achados") |

`[ ]` = implementado e executado, falhando na PR pelos problemas apontados na revisão dela. Na `develop` os 18 testes deste arquivo passam (H2 e PostgreSQL, 3 vezes).
Massa: `newMedication()` com a etiqueta `[PW]`, removida pela fixture `medications`. Nenhum dado real.
Prova de falha: os mesmos 18 testes, sem alteração, passam na `develop` e 6 falham na PR pelo motivo esperado (409 do histórico; composição de outro medicamento; `id` do histórico e sem `createdAt`/`createdBy`).

Achados (enviados ao DEV na revisão da PR clinix-backend #18; sem card no Jira, porque a PR não foi aprovada):
- A PR quebra a compilação dos testes do backend (`MedicationControllerTest`), e por isso `docker compose build` falha: `-DskipTests` pula a execução, mas compila os testes. O backend não tem CI que pegaria isso.
- Princípio ativo: a partir da 2ª edição, mudar só dosagem, unidade ou a lista é recusado com 409 "Versão do medicamento já reservada no último histórico". Na `develop` funciona.
- Edições simultâneas de medicamentos diferentes devolvem princípios ativos trocados na resposta (31 de 60 numa rajada manual). O cadastro persistido fica correto.
- RN02 incompleto: o histórico grava só o estado novo (sem valores anteriores, sem a lista de campos alterados), não grava os princípios ativos, não registra o estado do cadastro original e não tem endpoint de consulta. A data da edição fica numa coluna chamada `duplicate_key`.
- A resposta do PUT mudou: `id` passou a ser o do histórico e saíram `createdAt`/`createdBy`.

Fora do escopo: tela de edição (RNI01, RNI02, mensagem de sucesso, alerta de campo inválido): o frontend não tem a funcionalidade; carga (k6).
Riscos restantes / dúvidas (para o PO e o DEV):
- Edição sem nenhuma alteração: a PR devolve 409 "Versão do medicamento já reservada no último histórico". A história não define; a mensagem é técnica para o usuário. Qual o comportamento desejado (200 sem nova versão, ou 409/422 com outra mensagem)?
- Onde e como o histórico será consultado (API, tela, só banco)? Sem isso, RN02 não tem teste automatizado de ponta a ponta.
- Contrato do PUT: manter `MedicationResponse` (como na `develop`) ou devolver o registro do histórico?
- Produção usa `ddl-auto=validate` por padrão no perfil `prod` e não há Flyway: a tabela nova precisa de migração.
- Não verificado: a PR rodando sobre PostgreSQL (a imagem não compila); duas edições simultâneas do mesmo medicamento (vi 409 "Nao foi possivel salvar..." em 3 de 30, sem comparar com a `develop`).
Veredito proposto: BLOQUEADO — 2026-12-07, backend `feat/SCRUM-23` `bbf9fe1`, frontend não se aplica; ver `../test-runs/2026-12-07-scrum-23-medication-edit.md`.
