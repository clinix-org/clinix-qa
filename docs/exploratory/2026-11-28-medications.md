# Exploratório — Cadastro de medicamentos (SCRUM-21) — 2026-11-28

**Charter:** explorar o formulário "Novo Medicamento" e a lista, com ADMIN sintético, para descobrir falhas de validação, perda ou alteração indevida de dados e problemas de uso não cobertos pelos critérios.
**Ambiente:** containers locais, PostgreSQL 18; backend develop `7522778`, frontend develop `ef2ad24`; Chromium 1280×900 e 390×844 (`--lang=pt-BR` e `en-US`). Firefox não instalado.
**Forma:** roteiro automatizado de apoio (temporário, não versionado), um ponto por vez, com prints; massa `QA Explora…` removida ao final.
**Duração:** cerca de 45 min, incluindo a confirmação dos achados.

| #   | O que foi feito                                 | Observado                                                                                                                               | Avaliação                                             |
| --- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| 1   | Duplo clique em "Cadastrar"                     | 1 envio, 1 cadastro                                                                                                                     | OK                                                    |
| 2   | Digitar `500,5` na dosagem                      | A vírgula é descartada: o campo fica `5005`, válido; o cadastro grava **5005 mg** sem aviso (Chromium pt-BR e en-US)                    | **Achado alto** — aguarda confirmação do responsável  |
| 3   | Dosagem `999999999999.999999` (máximo do campo) | Recusa com "Esta dosagem perderia precisão ao ser enviada. Informe um valor com menos dígitos."                                         | OK (protegido por teste unitário do frontend)         |
| 4   | Nome com 200 caracteres sem espaço              | Cadastra; na lista o texto passa da borda da tabela                                                                                     | Baixo (nome real tem espaços)                         |
| 5   | Mesmo nome com caixa e espaços diferentes       | "Medicamento já cadastrado.", nada gravado                                                                                              | OK (regra do código; dúvida 3 com o PO)               |
| 6   | Cancelar com dados e reabrir                    | Formulário volta vazio                                                                                                                  | OK                                                    |
| 7   | Esc                                             | Fecha o modal (dados descartados, sem confirmação)                                                                                      | Observação de uso                                     |
| 8   | Enter no último campo                           | Envia o cadastro                                                                                                                        | OK                                                    |
| 9   | Adicionar princípios ativos                     | Para em 30; o botão "+" fica desabilitado                                                                                               | OK                                                    |
| 10  | Remover a sessão com o modal aberto e cadastrar | Vai para /login, nada gravado, dados perdidos                                                                                           | Esperado                                              |
| 11  | Foco ao abrir o modal                           | No campo "Nome do medicamento"                                                                                                          | OK                                                    |
| 12  | Largura de celular (390px)                      | Página com rolagem horizontal; a tabela não cabe                                                                                        | Baixo (responsividade)                                |
| —   | Coluna "Categoria" da lista                     | Mostra **"Administrador"** em todos os medicamentos (API devolve "Analgésico"); o componente da pílula foi feito para perfil de usuário | **Achado médio** — aguarda confirmação do responsável |

**Achados para decisão:** 2 (vírgula vira dosagem 10× maior) e categoria "Administrador" na lista. Cada um, se confirmado, vira bug no Jira e teste de regressão no nível mais baixo.
**Não explorado:** duas abas cadastrando o mesmo item, teclado e leitor de tela no modal, zoom 200%, Firefox e WebKit.
