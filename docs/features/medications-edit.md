# Edição de medicamentos — SCRUM-23
Risco: Alto | Base: SCRUM-23 (RN01–RN03, RNI03–RNI05) e respostas do PO P1–P5 no refinamento do card (2026-12-09); RNI01, RNI02 e mensagens de tela dependem do frontend (PR clinix-frontend #12) | Oráculo: critérios da história, respostas do PO; contrato do PUT pela consulta (`GET /medications/{id}`) | Técnicas: partição, tabela de decisão (duplicidade × próprio medicamento), estados (perfil, edição sem alteração), error guessing (edição após edição, concorrência)
Testado contra backend `feat/SCRUM-23` (PR clinix-backend #18): `bbf9fe1` (2026-12-07, H2), `edd936f` (2026-12-08, H2) e `87519b6` (2026-12-13, PostgreSQL 18 descartável). Base de comparação: `develop` `7522778`.

## Respostas do PO (refinamento do SCRUM-23, 2026-12-09)
| # | Pergunta | Resposta | Efeito no teste |
|---|---|---|---|
| P1 | Salvar sem alterar nada | Sugestão do QA aceita: botão desabilitado na tela e, se a requisição chegar, nada é gravado (nem no histórico) e o sistema mostra "Nenhum dado foi alterado." | Testes de API: resposta com a mensagem, sem gravar; histórico vazio (banco) |
| P2 | Onde consultar o histórico | Só o registro no banco nesta história; a tela de consulta será outra tarefa | RN02 verificada no PostgreSQL |
| P3 | Princípios ativos no histórico | Opção A: lista completa antes e depois | Teste de banco compara a lista completa da versão anterior |
| P4 | Dois administradores editando ao mesmo tempo | **Opção A: a última gravação vence** (contrária à sugestão do QA) | **Conflito com a PR** (ver "Achados"); teste aguarda decisão |
| P5 | Textos das mensagens (parcial, "iremos rever") | Sucesso: "Medicamento (+ nome +) editado com sucesso."; duplicado: toast "Medicamento cadastrado. Verifique as informações abaixo."; obrigatório em branco: "Preencha este campo."; inválido: "Valor inválido." | Oráculo da tela (PR clinix-frontend #12); a API mantém "Medicamento já cadastrado." |

## Checklist
| OK | Comportamento esperado | Técnica | Onde | Suíte/CI |
|---|---|---|---|---|
| [x] | Deve retornar 200 e gravar nome, categoria, apresentação e fabricante quando o ADMIN edita o medicamento | Partição | API | smoke/PR |
| [x] | Deve gravar a nova composição quando o ADMIN, num medicamento já editado: muda só a dosagem; muda só a unidade; inclui um princípio ativo; remove um princípio ativo (RNI03) | Error guessing | API (4) | regression/noturno |
| [x] | Deve devolver os princípios ativos do próprio medicamento quando medicamentos diferentes são editados ao mesmo tempo (20 medicamentos, 1 edição cada) | Error guessing | API | regression/noturno |
| [x] | Deve retornar 409 e "Medicamento já cadastrado." sem alterar quando a edição repete nome, dosagem e unidade de outro medicamento (RN03) | Tabela de decisão | API | regression/noturno |
| [x] | Deve salvar quando o ADMIN mantém nome, dosagem e unidade do próprio medicamento e muda o fabricante (RN03) | Tabela de decisão | API | regression/noturno |
| [x] | Deve responder "Nenhum dado foi alterado." sem gravar nada quando o ADMIN salva sem mudar nenhum campo, com a dosagem em outra escala (`750` × `750.000000`) (P1) | Estados | API | regression/noturno — corrigido em `87519b6` |
| [x] | Deve salvar a edição seguinte quando o ADMIN antes salvou o medicamento sem nenhuma alteração | Error guessing (estados) | API | regression/noturno — corrigido em `87519b6` |
| [x] | Deve manter id, quantidade, status, data e responsável do cadastro quando o corpo da edição tenta alterá-los (RNI03) | Partição | API | regression/noturno |
| [x] | Deve mostrar o nome novo na listagem e não o antigo quando o ADMIN renomeia o medicamento (RNI05, nível API) | Partição | API | regression/noturno |
| [x] | Deve responder com o medicamento como ficou salvo (mesmo id, valor novo, data e responsável do cadastro) quando o ADMIN salva a edição | Contrato | API | regression/noturno — corrigido em `87519b6` |
| [x] | Deve recusar com 400 sem alterar quando a edição não informa: o nome; a lista de princípios ativos; a dosagem; a categoria; a apresentação; o fabricante (RNI04) | Partição | API (6) | regression/noturno |
| [x] | Deve retornar 404 e "Medicamento não encontrado." quando o medicamento não existe | Partição | API | regression/noturno |
| [x] | Deve recusar sem alterar quando o USER (403) ou sem token (401) tenta editar (RN01) | Estados | API (2) | regression/noturno — em `manage-medication-access.spec.ts` |
| [x] | Deve registrar o ADMIN e a hora da edição no medicamento quando o ADMIN salva a edição (RN02: quem e quando) | Partição | API | regression/noturno |
| [x] | Deve guardar no histórico a versão anterior completa, com todos os princípios ativos, quando o ADMIN edita (RN02, P3) | Partição | API + banco | regression/noturno — precisa de PostgreSQL |
| [x] | Deve manter o histórico vazio quando o ADMIN salva sem mudar nenhum campo (P1) | Estados | API + banco | regression/noturno — precisa de PostgreSQL |
| [ ] | P4: duas edições do mesmo medicamento a partir da mesma leitura — a segunda grava e vence | Estados | API | **aguarda decisão** (conflito PO × PR) |

`[x]` = passa na PR `87519b6` (PostgreSQL, 3 repetições). Os 4 testes da P1 e da RN02 (mensagem, `updatedBy`/`updatedAt`, histórico) falham na `develop`, que não tem a funcionalidade: o PR do clinix-qa deve ser mesclado depois da PR clinix-backend #18.
Cliente: o `PUT` envia `?updatedAt=` com a data lida na consulta, como o frontend da PR #12; na `develop` o campo não existe e a requisição vai sem ele.
Massa: `newMedication()` com a etiqueta `[PW]`, removida pela fixture `medications`. O histórico não é apagado com o medicamento (sem chave estrangeira, decisão do produto). Nenhum dado real.
Banco: leitura só com SELECT pelo `docker exec` do container (`src/db/postgres.ts`); `QA_DB_CONTAINER` aponta para um PostgreSQL descartável quando a API em teste não pode usar o do projeto.

## Desenho do histórico (RN02) observado em `87519b6`
Cada edição grava em `medications_history` a **versão anterior completa** (com a lista de princípios ativos em `medication_history_active_ingredients`) e o autor e a data dessa versão. Quem fez a edição atual e quando ficam em `medications.updated_by`/`updated_at`. Os campos alterados não são gravados explicitamente: saem da comparação entre versões consecutivas.

## Achados em `87519b6` (vão ao DEV na revisão da PR clinix-backend #18)
- **Conflito com o PO (P4):** a PR implementa a opção B (trava de concorrência). O `PUT` exige `?updatedAt=` e recusa com 400 "Este medicamento foi alterado por outra pessoa. Recarregue a página e tente novamente." a edição feita a partir de uma leitura antiga. O PO escolheu a opção A (a última gravação vence). O frontend #12 também envia `updatedAt`.
- **Bloqueante:** os testes do backend não compilam (`ResponseContractTest` usa o construtor antigo de `MedicationResponse`), então `mvnw test` e `docker compose build` falham de novo (mesma falha do antigo B1).
- **Bloqueante (migração):** num banco que já tem medicamentos, a PR não consegue criar `medications.updated_at`/`updated_by` (`NOT NULL` sem valor para as linhas existentes). A aplicação sobe, mas a listagem de medicamentos responde 500. Em produção (`ddl-auto=validate`, sem Flyway) a aplicação não sobe sem um script de migração.
- `PUT` sem `?updatedAt=` responde 500 em vez de 400 (só importa se a trava ficar).
- `GlobalExceptionHandler`: o handler de `DataIntegrityException` recebe `DataIntegrityViolationException` como parâmetro (tipos diferentes); `MedicationHistoryService` captura `DataIntegrityException`, que o `saveAndFlush` nunca lança.
- Corrigidos desde `edd936f`: salvar sem alteração trava o medicamento (B5); a resposta do PUT traz os valores anteriores (B6).

Fora do escopo: tela de edição (RNI01, RNI02, mensagens de P5): PR clinix-frontend #12, ainda não validada; carga (k6).
Riscos restantes: decisão de P4; migração dos dados existentes; o texto do toast de duplicado (P5) ainda será revisto pelo PO.
Veredito proposto: BLOQUEADO — 2026-12-13, backend `feat/SCRUM-23` `87519b6`; ver `../test-runs/2026-12-13-scrum-23-medication-edit-po-answers.md` (anteriores: `2026-12-08-…-retest.md`, `2026-12-07-…-edit.md`).
