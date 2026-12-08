# Catálogo de testes automatizados

> Gerado por `npm run docs:catalog` a partir do código. Não edite à mão: altere o teste e gere de novo.
> Resultado das execuções: `test-runs/`. Plano: `test-plan.md`. Checklist por funcionalidade: `features/`.

| Tipo | Casos | Smoke (PR) | Críticos |
|---|---|---|---|
| API | 132 | 11 | 56 |
| Interface web (UI) | 59 | 8 | 19 |
| Desempenho (k6) | 0 | 0 | 0 |
| **Total** | **191** | **19** | **75** |

## API

### Cadastro de medicamentos — SCRUM-21

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| cadastro válido | deve retornar 201, estoque zero, data/hora e responsável quando o ADMIN cadastra um medicamento válido | smoke + regressão | sim | [create-medication.spec.ts:20](../tests/api/medications/create-medication.spec.ts#L20) |
| acesso administrativo | deve recusar sem cadastrar quando o USER tenta cadastrar | regressão | sim | [create-medication.spec.ts:60](../tests/api/medications/create-medication.spec.ts#L60) |
| acesso administrativo | deve recusar sem cadastrar quando não há token | regressão | sim | [create-medication.spec.ts:70](../tests/api/medications/create-medication.spec.ts#L70) |
| dosagem positiva | deve recusar quando a dosagem é zero | regressão | sim | [create-medication.spec.ts:93](../tests/api/medications/create-medication.spec.ts#L93) |
| dosagem positiva | deve recusar quando a dosagem é negativa | regressão | sim | [create-medication.spec.ts:93](../tests/api/medications/create-medication.spec.ts#L93) |
| dosagem positiva | deve cadastrar quando a dosagem é a menor positiva aceita | regressão | sim | [create-medication.spec.ts:110](../tests/api/medications/create-medication.spec.ts#L110) |
| tamanho do nome | deve cadastrar quando o nome tem o máximo de 200 caracteres | regressão |  | [create-medication.spec.ts:143](../tests/api/medications/create-medication.spec.ts#L143) |
| tamanho do nome | deve recusar e indicar o nome quando ele tem 201 caracteres | regressão |  | [create-medication.spec.ts:160](../tests/api/medications/create-medication.spec.ts#L160) |
| quantidade de princípios ativos | deve cadastrar quando há o máximo de 30 princípios ativos | regressão |  | [create-medication.spec.ts:179](../tests/api/medications/create-medication.spec.ts#L179) |
| quantidade de princípios ativos | deve recusar quando a lista de princípios ativos está vazia | regressão |  | [create-medication.spec.ts:208](../tests/api/medications/create-medication.spec.ts#L208) |
| quantidade de princípios ativos | deve recusar quando há 31 princípios ativos | regressão |  | [create-medication.spec.ts:208](../tests/api/medications/create-medication.spec.ts#L208) |
| precisão da dosagem | deve cadastrar quando a dosagem tem 12 dígitos inteiros | regressão |  | [create-medication.spec.ts:227](../tests/api/medications/create-medication.spec.ts#L227) |
| precisão da dosagem | deve recusar quando a dosagem tem 13 dígitos inteiros | regressão |  | [create-medication.spec.ts:252](../tests/api/medications/create-medication.spec.ts#L252) |
| precisão da dosagem | deve recusar quando a dosagem tem 7 casas decimais | regressão |  | [create-medication.spec.ts:252](../tests/api/medications/create-medication.spec.ts#L252) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta o nome | regressão |  | [create-medication.spec.ts:300](../tests/api/medications/create-medication.spec.ts#L300) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta o princípio ativo | regressão |  | [create-medication.spec.ts:300](../tests/api/medications/create-medication.spec.ts#L300) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta a dosagem | regressão |  | [create-medication.spec.ts:300](../tests/api/medications/create-medication.spec.ts#L300) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta a unidade | regressão |  | [create-medication.spec.ts:300](../tests/api/medications/create-medication.spec.ts#L300) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta a categoria | regressão |  | [create-medication.spec.ts:300](../tests/api/medications/create-medication.spec.ts#L300) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta a apresentação | regressão |  | [create-medication.spec.ts:300](../tests/api/medications/create-medication.spec.ts#L300) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta o fabricante | regressão |  | [create-medication.spec.ts:300](../tests/api/medications/create-medication.spec.ts#L300) |
| listas predefinidas | deve retornar as listas de unidades, categorias e apresentações quando o usuário está autenticado | regressão |  | [create-medication.spec.ts:319](../tests/api/medications/create-medication.spec.ts#L319) |
| listas predefinidas | deve recusar quando a opção não pertence à lista de unidade | regressão |  | [create-medication.spec.ts:355](../tests/api/medications/create-medication.spec.ts#L355) |
| listas predefinidas | deve recusar quando a opção não pertence à lista de categoria | regressão |  | [create-medication.spec.ts:355](../tests/api/medications/create-medication.spec.ts#L355) |
| listas predefinidas | deve recusar quando a opção não pertence à lista de apresentação | regressão |  | [create-medication.spec.ts:355](../tests/api/medications/create-medication.spec.ts#L355) |
| medicamento já cadastrado | deve retornar 409 e "Medicamento já cadastrado." quando nome, dosagem e unidade já existem | smoke + regressão | sim | [create-medication.spec.ts:376](../tests/api/medications/create-medication.spec.ts#L376) |
| mesmo nome com outra dosagem ou unidade | deve cadastrar quando o nome é igual e muda a dosagem | regressão |  | [create-medication.spec.ts:402](../tests/api/medications/create-medication.spec.ts#L402) |
| mesmo nome com outra dosagem ou unidade | deve cadastrar quando o nome é igual e muda a unidade | regressão |  | [create-medication.spec.ts:402](../tests/api/medications/create-medication.spec.ts#L402) |
| lista principal | deve aparecer na listagem quando o cadastro é concluído | regressão |  | [create-medication.spec.ts:428](../tests/api/medications/create-medication.spec.ts#L428) |

### Cadastro de usuários — SCRUM-15

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| cadastro válido | deve retornar 201 sem senha, ativo, com responsável e data/hora quando o ADMIN cadastra um Colaborador | smoke + regressão | sim | [create-user.spec.ts:21](../tests/api/users/create-user.spec.ts#L21) |
| cadastro válido | deve retornar 201 sem senha, ativo, com responsável e data/hora quando o ADMIN cadastra um Administrador | smoke + regressão | sim | [create-user.spec.ts:21](../tests/api/users/create-user.spec.ts#L21) |
| cadastro válido | deve autenticar com a senha cadastrada quando o usuário acabou de ser criado | smoke + regressão | sim | [create-user.spec.ts:60](../tests/api/users/create-user.spec.ts#L60) |
| campos obrigatórios | deve recusar e indicar o campo quando falta o nome | regressão |  | [create-user.spec.ts:92](../tests/api/users/create-user.spec.ts#L92) |
| campos obrigatórios | deve recusar e indicar o campo quando falta o e-mail | regressão |  | [create-user.spec.ts:92](../tests/api/users/create-user.spec.ts#L92) |
| campos obrigatórios | deve recusar e indicar o campo quando falta a senha | regressão |  | [create-user.spec.ts:92](../tests/api/users/create-user.spec.ts#L92) |
| campos obrigatórios | deve recusar e indicar o campo quando falta o perfil | regressão |  | [create-user.spec.ts:92](../tests/api/users/create-user.spec.ts#L92) |
| tamanho do nome | deve cadastrar quando o nome tem o máximo de 255 caracteres | regressão |  | [create-user.spec.ts:116](../tests/api/users/create-user.spec.ts#L116) |
| tamanho do nome | deve recusar e indicar o nome quando ele tem 256 caracteres | regressão |  | [create-user.spec.ts:128](../tests/api/users/create-user.spec.ts#L128) |
| e-mail corporativo | deve recusar quando o e-mail não pertence ao domínio @clinix.com | regressão |  | [create-user.spec.ts:149](../tests/api/users/create-user.spec.ts#L149) |
| e-mail corporativo | deve recusar quando o e-mail não tem formato válido | regressão |  | [create-user.spec.ts:164](../tests/api/users/create-user.spec.ts#L164) |
| senha de 6 dígitos | deve recusar quando a senha tem 5 dígitos | regressão |  | [create-user.spec.ts:192](../tests/api/users/create-user.spec.ts#L192) |
| senha de 6 dígitos | deve recusar quando a senha tem 7 dígitos | regressão |  | [create-user.spec.ts:192](../tests/api/users/create-user.spec.ts#L192) |
| senha de 6 dígitos | deve recusar quando a senha tem letra | regressão |  | [create-user.spec.ts:192](../tests/api/users/create-user.spec.ts#L192) |
| e-mail único | deve retornar 409 com mensagem e manter um só cadastro quando o e-mail já existe (idêntico) | regressão | sim | [create-user.spec.ts:219](../tests/api/users/create-user.spec.ts#L219) |
| e-mail único | deve retornar 409 com mensagem e manter um só cadastro quando o e-mail já existe (com letras maiúsculas) | regressão | sim | [create-user.spec.ts:219](../tests/api/users/create-user.spec.ts#L219) |
| acesso administrativo | deve recusar sem cadastrar quando o USER tenta cadastrar | regressão | sim | [create-user.spec.ts:243](../tests/api/users/create-user.spec.ts#L243) |
| acesso administrativo | deve recusar sem cadastrar quando não há token | regressão | sim | [create-user.spec.ts:255](../tests/api/users/create-user.spec.ts#L255) |

### Edição de medicamentos — SCRUM-23

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| acesso administrativo | deve recusar a edição com 403 sem alterar quando quem pede é o USER | regressão | sim | [manage-medication-access.spec.ts:27](../tests/api/medications/manage-medication-access.spec.ts#L27) |
| acesso administrativo | deve recusar a edição com 401 sem alterar quando não há token | regressão | sim | [manage-medication-access.spec.ts:27](../tests/api/medications/manage-medication-access.spec.ts#L27) |
| edição válida | deve retornar 200 e gravar nome, categoria, apresentação e fabricante quando o ADMIN edita o medicamento | smoke + regressão | sim | [update-medication.spec.ts:25](../tests/api/medications/update-medication.spec.ts#L25) |
| princípios ativos | deve gravar a nova composição quando o ADMIN muda só a dosagem do princípio ativo de um medicamento já editado | regressão | sim | [update-medication.spec.ts:87](../tests/api/medications/update-medication.spec.ts#L87) |
| princípios ativos | deve gravar a nova composição quando o ADMIN muda só a unidade de medida do princípio ativo de um medicamento já editado | regressão | sim | [update-medication.spec.ts:87](../tests/api/medications/update-medication.spec.ts#L87) |
| princípios ativos | deve gravar a nova composição quando o ADMIN inclui um princípio ativo de um medicamento já editado | regressão | sim | [update-medication.spec.ts:87](../tests/api/medications/update-medication.spec.ts#L87) |
| princípios ativos | deve gravar a nova composição quando o ADMIN remove um princípio ativo de um medicamento já editado | regressão | sim | [update-medication.spec.ts:87](../tests/api/medications/update-medication.spec.ts#L87) |
| princípios ativos | deve devolver os princípios ativos do próprio medicamento quando medicamentos diferentes são editados ao mesmo tempo | regressão | sim | [update-medication.spec.ts:111](../tests/api/medications/update-medication.spec.ts#L111) |
| duplicidade | deve retornar 409 e "Medicamento já cadastrado." sem alterar quando a edição repete nome, dosagem e unidade de outro medicamento | regressão | sim | [update-medication.spec.ts:168](../tests/api/medications/update-medication.spec.ts#L168) |
| duplicidade | deve salvar quando o ADMIN mantém nome, dosagem e unidade do próprio medicamento e muda o fabricante | regressão | sim | [update-medication.spec.ts:190](../tests/api/medications/update-medication.spec.ts#L190) |
| duplicidade | deve salvar a edição seguinte quando o ADMIN antes salvou o medicamento sem nenhuma alteração | regressão | sim | [update-medication.spec.ts:207](../tests/api/medications/update-medication.spec.ts#L207) |
| campos não editáveis e listagem | deve manter id, quantidade, status, data e responsável do cadastro quando o corpo da edição tenta alterá-los | regressão |  | [update-medication.spec.ts:234](../tests/api/medications/update-medication.spec.ts#L234) |
| campos não editáveis e listagem | deve mostrar o nome novo na listagem e não o antigo quando o ADMIN renomeia o medicamento | regressão |  | [update-medication.spec.ts:263](../tests/api/medications/update-medication.spec.ts#L263) |
| campos não editáveis e listagem | deve responder com o medicamento editado, com o mesmo id e os dados do cadastro, quando o ADMIN salva a edição | regressão |  | [update-medication.spec.ts:282](../tests/api/medications/update-medication.spec.ts#L282) |
| validações | deve recusar com 400 sem alterar quando a edição não informa o nome comercial | regressão |  | [update-medication.spec.ts:325](../tests/api/medications/update-medication.spec.ts#L325) |
| validações | deve recusar com 400 sem alterar quando a edição não informa a lista de princípios ativos | regressão |  | [update-medication.spec.ts:325](../tests/api/medications/update-medication.spec.ts#L325) |
| validações | deve recusar com 400 sem alterar quando a edição não informa a dosagem | regressão |  | [update-medication.spec.ts:325](../tests/api/medications/update-medication.spec.ts#L325) |
| validações | deve recusar com 400 sem alterar quando a edição não informa a categoria | regressão |  | [update-medication.spec.ts:325](../tests/api/medications/update-medication.spec.ts#L325) |
| validações | deve recusar com 400 sem alterar quando a edição não informa a forma de apresentação | regressão |  | [update-medication.spec.ts:325](../tests/api/medications/update-medication.spec.ts#L325) |
| validações | deve recusar com 400 sem alterar quando a edição não informa o fabricante | regressão |  | [update-medication.spec.ts:325](../tests/api/medications/update-medication.spec.ts#L325) |
| validações | deve retornar 404 e "Medicamento não encontrado." quando o medicamento não existe | regressão |  | [update-medication.spec.ts:340](../tests/api/medications/update-medication.spec.ts#L340) |

### Exclusão de medicamentos — SCRUM-25

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| acesso administrativo | deve recusar a exclusão com 403 sem excluir quando quem pede é o USER | regressão | sim | [manage-medication-access.spec.ts:59](../tests/api/medications/manage-medication-access.spec.ts#L59) |
| acesso administrativo | deve recusar a exclusão com 401 sem excluir quando não há token | regressão | sim | [manage-medication-access.spec.ts:59](../tests/api/medications/manage-medication-access.spec.ts#L59) |

### Gestão de usuários — SCRUM-14

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| listagem | deve listar administradores, colaboradores, ativos e inativos sem expor a senha quando o ADMIN consulta | smoke + regressão | sim | [list-users.spec.ts:16](../tests/api/users/list-users.spec.ts#L16) |
| busca sem resultado | deve retornar 200 e lista vazia quando nenhum usuário corresponde à busca | regressão |  | [list-users.spec.ts:72](../tests/api/users/list-users.spec.ts#L72) |
| acesso à listagem | deve recusar com 403 quando o USER consulta a lista de usuários | regressão | sim | [list-users.spec.ts:91](../tests/api/users/list-users.spec.ts#L91) |
| acesso à listagem | deve recusar com 401 quando a lista de usuários é consultada sem token | regressão | sim | [list-users.spec.ts:101](../tests/api/users/list-users.spec.ts#L101) |

### Gestão de usuários — SCRUM-16

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| exclusão | deve remover o registro quando o ADMIN exclui um usuário | regressão | sim | [delete-user.spec.ts:13](../tests/api/users/delete-user.spec.ts#L13) |
| exclusão | deve recusar sem excluir quando o ADMIN tenta excluir a si mesmo | regressão | sim | [delete-user.spec.ts:31](../tests/api/users/delete-user.spec.ts#L31) |
| exclusão | deve retornar 404 quando o usuário excluído não existe | regressão | sim | [delete-user.spec.ts:52](../tests/api/users/delete-user.spec.ts#L52) |
| acesso à exclusão | deve recusar com 403 sem excluir quando o USER tenta excluir | regressão | sim | [delete-user.spec.ts:84](../tests/api/users/delete-user.spec.ts#L84) |
| acesso à exclusão | deve recusar com 401 sem excluir quando não há token | regressão | sim | [delete-user.spec.ts:84](../tests/api/users/delete-user.spec.ts#L84) |
| pesquisa | deve encontrar somente o usuário correspondente quando a busca usa parte do nome | regressão |  | [list-users.spec.ts:49](../tests/api/users/list-users.spec.ts#L49) |
| pesquisa | deve encontrar somente o usuário correspondente quando a busca usa parte do e-mail | regressão |  | [list-users.spec.ts:49](../tests/api/users/list-users.spec.ts#L49) |
| pesquisa | deve encontrar somente o usuário correspondente quando a busca usa o nome em maiúsculas | regressão |  | [list-users.spec.ts:49](../tests/api/users/list-users.spec.ts#L49) |
| edição | deve gravar nome, perfil e status com responsável e data/hora quando o ADMIN edita o usuário | smoke + regressão | sim | [update-user.spec.ts:23](../tests/api/users/update-user.spec.ts#L23) |
| edição | deve recusar com 409 sem alterar quando o novo e-mail pertence a outro usuário | regressão | sim | [update-user.spec.ts:48](../tests/api/users/update-user.spec.ts#L48) |
| edição | deve retornar 404 quando o usuário editado não existe | regressão | sim | [update-user.spec.ts:72](../tests/api/users/update-user.spec.ts#L72) |
| usuário inativo | deve recusar com 401 o token já emitido quando o ADMIN torna o usuário inativo | regressão | sim | [update-user.spec.ts:94](../tests/api/users/update-user.spec.ts#L94) |
| usuário inativo | deve recusar sem alterar quando o ADMIN tenta tornar a si mesmo inativo | regressão | sim | [update-user.spec.ts:113](../tests/api/users/update-user.spec.ts#L113) |
| acesso à edição | deve recusar com 403 sem alterar quando o USER tenta editar | regressão | sim | [update-user.spec.ts:155](../tests/api/users/update-user.spec.ts#L155) |
| acesso à edição | deve recusar com 401 sem alterar quando não há token | regressão | sim | [update-user.spec.ts:155](../tests/api/users/update-user.spec.ts#L155) |
| perfil do próprio ADMIN | deve recusar sem alterar quando o ADMIN tenta tirar o próprio perfil de administrador | regressão | sim | [update-user.spec.ts:181](../tests/api/users/update-user.spec.ts#L181) |
| validações da edição | deve recusar sem alterar quando o e-mail não pertence ao domínio @clinix.com | regressão |  | [update-user.spec.ts:231](../tests/api/users/update-user.spec.ts#L231) |
| validações da edição | deve recusar sem alterar quando o nome tem só espaços | regressão |  | [update-user.spec.ts:231](../tests/api/users/update-user.spec.ts#L231) |
| validações da edição | deve recusar sem alterar quando o nome tem 256 caracteres | regressão |  | [update-user.spec.ts:231](../tests/api/users/update-user.spec.ts#L231) |
| validações da edição | deve recusar sem alterar quando a nova senha tem 5 dígitos | regressão |  | [update-user.spec.ts:231](../tests/api/users/update-user.spec.ts#L231) |
| validações da edição | deve gravar quando o nome editado tem o máximo de 255 caracteres | regressão |  | [update-user.spec.ts:250](../tests/api/users/update-user.spec.ts#L250) |
| validações da edição | deve manter o usuário ativo quando a edição não envia o campo ativo | regressão |  | [update-user.spec.ts:266](../tests/api/users/update-user.spec.ts#L266) |
| log do sistema | deve registrar a ação com data, hora e o ADMIN responsável quando o ADMIN edita um usuário | regressão | sim | [user-audit-log.spec.ts:44](../tests/api/users/user-audit-log.spec.ts#L44) |
| log do sistema | deve registrar a ação com data, hora e o ADMIN responsável quando o ADMIN exclui um usuário | regressão | sim | [user-audit-log.spec.ts:44](../tests/api/users/user-audit-log.spec.ts#L44) |

### Login — SCRUM-1

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| credenciais válidas | deve retornar token aceito em /auth/me quando as credenciais são válidas | smoke + regressão | sim | [login.spec.ts:14](../tests/api/auth/login.spec.ts#L14) |
| credenciais inválidas | deve recusar com a mesma mensagem quando a senha está incorreta | regressão | sim | [login.spec.ts:40](../tests/api/auth/login.spec.ts#L40) |
| credenciais inválidas | deve recusar com a mesma mensagem quando o e-mail não está cadastrado | regressão | sim | [login.spec.ts:40](../tests/api/auth/login.spec.ts#L40) |
| credenciais inválidas | deve recusar o acesso quando a senha tem 5 dígitos | regressão | sim | [login.spec.ts:51](../tests/api/auth/login.spec.ts#L51) |
| credenciais inválidas | deve recusar o acesso quando a senha tem 7 dígitos | regressão | sim | [login.spec.ts:51](../tests/api/auth/login.spec.ts#L51) |
| credenciais inválidas | deve recusar o acesso quando a senha tem 6 caracteres com letra | regressão | sim | [login.spec.ts:63](../tests/api/auth/login.spec.ts#L63) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta o e-mail | regressão |  | [login.spec.ts:83](../tests/api/auth/login.spec.ts#L83) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta a senha | regressão |  | [login.spec.ts:83](../tests/api/auth/login.spec.ts#L83) |
| usuário inativo | deve recusar com conta inativa e sem token quando o usuário está inativo | regressão | sim | [login.spec.ts:99](../tests/api/auth/login.spec.ts#L99) |
| e-mail com maiúsculas | deve autenticar quando o usuário digita o e-mail com as maiúsculas usadas no cadastro | regressão | sim | [login.spec.ts:121](../tests/api/auth/login.spec.ts#L121) |

### Paginação de medicamentos — SCRUM-33

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| páginas e totais | deve devolver 2 itens, total 5, 3 páginas e não ser a última quando a primeira página tem tamanho 2 | smoke + regressão |  | [list-medications.spec.ts:36](../tests/api/medications/list-medications.spec.ts#L36) |
| páginas e totais | deve devolver o item restante e indicar a última página quando a página 2 de tamanho 2 é pedida | regressão |  | [list-medications.spec.ts:62](../tests/api/medications/list-medications.spec.ts#L62) |
| páginas e totais | deve devolver 200 com lista vazia quando a página pedida passa da última | regressão |  | [list-medications.spec.ts:82](../tests/api/medications/list-medications.spec.ts#L82) |
| páginas e totais | deve usar a página 0 e 10 itens por página quando nenhum parâmetro é enviado | regressão |  | [list-medications.spec.ts:101](../tests/api/medications/list-medications.spec.ts#L101) |
| páginas e totais | deve aceitar a listagem quando o tamanho da página é 1 | regressão |  | [list-medications.spec.ts:115](../tests/api/medications/list-medications.spec.ts#L115) |
| páginas e totais | deve aceitar a listagem quando o tamanho da página é 100 | regressão |  | [list-medications.spec.ts:115](../tests/api/medications/list-medications.spec.ts#L115) |
| ordem entre páginas | deve seguir a ordem alfabética do nome em todas as páginas quando a ordenação é a padrão | regressão |  | [list-medications.spec.ts:142](../tests/api/medications/list-medications.spec.ts#L142) |
| ordem entre páginas | deve listar cada medicamento uma única vez quando nomes iguais se espalham por várias páginas | regressão |  | [list-medications.spec.ts:158](../tests/api/medications/list-medications.spec.ts#L158) |
| busca | deve contar só os medicamentos da busca quando o termo tem outra caixa e espaços extras | regressão |  | [list-medications.spec.ts:181](../tests/api/medications/list-medications.spec.ts#L181) |
| busca | deve tratar "%" como texto quando aparece no termo da busca | regressão |  | [list-medications.spec.ts:203](../tests/api/medications/list-medications.spec.ts#L203) |
| busca | deve tratar "_" como texto quando aparece no termo da busca | regressão |  | [list-medications.spec.ts:203](../tests/api/medications/list-medications.spec.ts#L203) |
| parâmetros inválidos | deve recusar com 400 e "Paginação inválida. Use páginas de 1 a 100 itens." quando a página é negativa | regressão |  | [list-medications.spec.ts:256](../tests/api/medications/list-medications.spec.ts#L256) |
| parâmetros inválidos | deve recusar com 400 e "Paginação inválida. Use páginas de 1 a 100 itens." quando o tamanho da página é 0 | regressão |  | [list-medications.spec.ts:256](../tests/api/medications/list-medications.spec.ts#L256) |
| parâmetros inválidos | deve recusar com 400 e "Paginação inválida. Use páginas de 1 a 100 itens." quando o tamanho da página é 101 | regressão |  | [list-medications.spec.ts:256](../tests/api/medications/list-medications.spec.ts#L256) |
| parâmetros inválidos | deve recusar com 400 e "Ordenação inválida." quando o campo de ordenação não é permitido | regressão |  | [list-medications.spec.ts:256](../tests/api/medications/list-medications.spec.ts#L256) |
| parâmetros inválidos | deve recusar com 400 e "Ordenação inválida." quando a direção da ordenação não é asc nem desc | regressão |  | [list-medications.spec.ts:256](../tests/api/medications/list-medications.spec.ts#L256) |
| parâmetros inválidos | deve recusar com 400 e "Confira o formato dos dados informados." quando a página não é numérica | regressão |  | [list-medications.spec.ts:256](../tests/api/medications/list-medications.spec.ts#L256) |
| parâmetros inválidos | deve recusar com 400 e "Confira o formato dos dados informados." quando o tamanho da página é decimal | regressão |  | [list-medications.spec.ts:256](../tests/api/medications/list-medications.spec.ts#L256) |
| acesso | deve recusar com 401 quando a listagem é pedida sem token | regressão |  | [list-medications.spec.ts:274](../tests/api/medications/list-medications.spec.ts#L274) |

### Sessão

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| token adulterado | deve recusar com 401 quando a assinatura foi alterada | regressão | sim | [login.spec.ts:174](../tests/api/auth/login.spec.ts#L174) |
| token adulterado | deve recusar com 401 quando o conteúdo foi trocado para outro usuário | regressão | sim | [login.spec.ts:174](../tests/api/auth/login.spec.ts#L174) |
| token adulterado | deve recusar com 401 quando o algoritmo foi trocado para none | regressão | sim | [login.spec.ts:174](../tests/api/auth/login.spec.ts#L174) |

### Ambiente

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| Disponibilidade da API | deve informar status UP quando o backend está disponível | smoke + regressão |  | [health.spec.ts:8](../tests/api/health.spec.ts#L8) |
| Disponibilidade da API › rota inexistente | deve responder 404 quando a rota não existe | regressão |  | [health.spec.ts:21](../tests/api/health.spec.ts#L21) |

## Interface web (UI)

### Cadastro de medicamentos — SCRUM-21

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| acesso ao cadastro | deve exibir "Novo Medicamento" quando o ADMIN abre a lista | smoke + regressão | sim | [create-medication.spec.ts:11](../tests/e2e/medications/create-medication.spec.ts#L11) |
| acesso ao cadastro | não deve exibir "Novo Medicamento" quando o USER abre a lista | regressão | sim | [create-medication.spec.ts:24](../tests/e2e/medications/create-medication.spec.ts#L24) |
| formulário | deve apresentar os campos obrigatórios e as listas de opções quando o formulário abre | regressão |  | [create-medication.spec.ts:50](../tests/e2e/medications/create-medication.spec.ts#L50) |
| formulário | deve alertar e não enviar quando há campo obrigatório vazio | regressão |  | [create-medication.spec.ts:71](../tests/e2e/medications/create-medication.spec.ts#L71) |
| formulário | deve aceitar no máximo 200 caracteres quando o nome digitado passa do limite | regressão |  | [create-medication.spec.ts:90](../tests/e2e/medications/create-medication.spec.ts#L90) |
| formulário | deve aceitar o valor no campo quando a dosagem tem 12 dígitos inteiros | regressão |  | [create-medication.spec.ts:105](../tests/e2e/medications/create-medication.spec.ts#L105) |
| formulário | deve aceitar o valor no campo quando a dosagem tem 6 casas decimais | regressão |  | [create-medication.spec.ts:105](../tests/e2e/medications/create-medication.spec.ts#L105) |
| formulário | deve alertar e não enviar quando a dosagem tem 13 dígitos inteiros | regressão |  | [create-medication.spec.ts:133](../tests/e2e/medications/create-medication.spec.ts#L133) |
| formulário | deve alertar e não enviar quando a dosagem tem 7 casas decimais | regressão |  | [create-medication.spec.ts:133](../tests/e2e/medications/create-medication.spec.ts#L133) |
| formulário | deve alertar e não enviar quando a dosagem é zero | regressão |  | [create-medication.spec.ts:133](../tests/e2e/medications/create-medication.spec.ts#L133) |
| salvar | deve exibir sucesso e mostrar o medicamento na lista quando todos os campos são válidos | smoke + regressão | sim | [create-medication.spec.ts:168](../tests/e2e/medications/create-medication.spec.ts#L168) |
| salvar | deve preservar o valor decimal quando o ADMIN digita 500,5 na dosagem | regressão | sim | [create-medication.spec.ts:196](../tests/e2e/medications/create-medication.spec.ts#L196) |
| salvar | deve exibir "Medicamento já cadastrado." quando o medicamento já existe | regressão | sim | [create-medication.spec.ts:218](../tests/e2e/medications/create-medication.spec.ts#L218) |

### Cadastro de usuários — SCRUM-15

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| formulário | deve apresentar Nome, E-mail, Senha, Confirmação de senha e Perfil obrigatórios quando o formulário abre | regressão |  | [create-user.spec.ts:16](../tests/e2e/users/create-user.spec.ts#L16) |
| formulário | deve oferecer os perfis User e Administrador quando o formulário abre | regressão |  | [create-user.spec.ts:31](../tests/e2e/users/create-user.spec.ts#L31) |
| formulário | deve exibir sucesso e mostrar o usuário na lista quando o ADMIN preenche dados válidos | smoke + regressão | sim | [create-user.spec.ts:40](../tests/e2e/users/create-user.spec.ts#L40) |
| formulário | deve alertar e não enviar quando um campo obrigatório está vazio | regressão |  | [create-user.spec.ts:58](../tests/e2e/users/create-user.spec.ts#L58) |
| formulário | deve exibir "As senhas precisam ser iguais." e não enviar quando a confirmação é diferente | regressão |  | [create-user.spec.ts:76](../tests/e2e/users/create-user.spec.ts#L76) |
| formulário | deve manter só dígitos e no máximo 6 quando o ADMIN digita letras e 7 dígitos na senha | regressão |  | [create-user.spec.ts:91](../tests/e2e/users/create-user.spec.ts#L91) |
| formulário | deve alertar e não enviar quando a senha tem 5 dígitos | regressão |  | [create-user.spec.ts:101](../tests/e2e/users/create-user.spec.ts#L101) |
| formulário | deve informar o limite e não cadastrar quando o nome tem 256 caracteres | regressão |  | [create-user.spec.ts:117](../tests/e2e/users/create-user.spec.ts#L117) |
| formulário | deve informar que o e-mail já está cadastrado quando o ADMIN usa um e-mail existente | regressão | sim | [create-user.spec.ts:138](../tests/e2e/users/create-user.spec.ts#L138) |

### Gestão de usuários — SCRUM-14

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| acesso pelo dashboard | deve abrir a lista de usuários quando o ADMIN clica em "Usuários" no menu do dashboard | regressão | sim | [list-users.spec.ts:12](../tests/e2e/users/list-users.spec.ts#L12) |
| acesso pelo dashboard | não deve exibir o módulo Usuários quando o USER abre o dashboard | regressão | sim | [list-users.spec.ts:28](../tests/e2e/users/list-users.spec.ts#L28) |
| acesso pelo dashboard | deve exibir acesso negado quando o USER abre /usuarios pelo endereço | regressão | sim | [list-users.spec.ts:44](../tests/e2e/users/list-users.spec.ts#L44) |
| lista | deve exibir usuário, e-mail, acesso, status e os ícones de editar e excluir quando o ADMIN abre a lista | smoke + regressão | sim | [list-users.spec.ts:63](../tests/e2e/users/list-users.spec.ts#L63) |
| pesquisa na tela | deve exibir "Nenhum usuário encontrado." quando a busca não encontra usuários | regressão |  | [list-users.spec.ts:106](../tests/e2e/users/list-users.spec.ts#L106) |

### Gestão de usuários — SCRUM-16

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| pesquisa na tela | deve mostrar somente o usuário correspondente quando o ADMIN pesquisa por parte do e-mail | regressão |  | [list-users.spec.ts:91](../tests/e2e/users/list-users.spec.ts#L91) |
| pesquisa na tela | deve impedir que o ADMIN exclua a si mesmo quando abre a própria linha | regressão |  | [list-users.spec.ts:118](../tests/e2e/users/list-users.spec.ts#L118) |
| edição na tela | deve abrir a edição com nome, e-mail, perfil e status do usuário quando o ADMIN clica no lápis | regressão |  | [manage-users.spec.ts:11](../tests/e2e/users/manage-users.spec.ts#L11) |
| edição na tela | deve atualizar a lista quando o ADMIN salva nome e status alterados | regressão | sim | [manage-users.spec.ts:29](../tests/e2e/users/manage-users.spec.ts#L29) |
| exclusão na tela | deve pedir confirmação e manter o usuário quando o ADMIN cancela a exclusão | regressão | sim | [manage-users.spec.ts:61](../tests/e2e/users/manage-users.spec.ts#L61) |
| exclusão na tela | deve remover o usuário da lista quando o ADMIN confirma a exclusão | regressão | sim | [manage-users.spec.ts:83](../tests/e2e/users/manage-users.spec.ts#L83) |

### Lista de medicamentos — SCRUM-24

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| colunas | deve exibir a categoria cadastrada quando o medicamento aparece na lista | regressão |  | [list-medications.spec.ts:263](../tests/e2e/medications/list-medications.spec.ts#L263) |

### Login — SCRUM-1

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| tela | deve exibir a logo e o título quando o visitante abre a tela | smoke + regressão |  | [login.spec.ts:13](../tests/e2e/auth/login.spec.ts#L13) |
| tela | deve aceitar o e-mail e mascarar a senha quando o usuário digita | regressão |  | [login.spec.ts:22](../tests/e2e/auth/login.spec.ts#L22) |
| botão Entrar | deve ficar desabilitado quando os dois campos estão vazios | regressão |  | [login.spec.ts:48](../tests/e2e/auth/login.spec.ts#L48) |
| botão Entrar | deve ficar desabilitado quando só o e-mail está preenchido | regressão |  | [login.spec.ts:48](../tests/e2e/auth/login.spec.ts#L48) |
| botão Entrar | deve ficar desabilitado quando só a senha está preenchida | regressão |  | [login.spec.ts:48](../tests/e2e/auth/login.spec.ts#L48) |
| botão Entrar | deve ficar desabilitado quando a senha tem 5 caracteres | regressão |  | [login.spec.ts:48](../tests/e2e/auth/login.spec.ts#L48) |
| botão Entrar | deve ficar desabilitado quando o e-mail não tem domínio | regressão |  | [login.spec.ts:48](../tests/e2e/auth/login.spec.ts#L48) |
| botão Entrar | deve ficar habilitado quando o e-mail é válido e a senha tem 6 caracteres | regressão |  | [login.spec.ts:60](../tests/e2e/auth/login.spec.ts#L60) |
| botão Entrar | deve ficar habilitado quando o e-mail tem só o primeiro nome | regressão |  | [login.spec.ts:60](../tests/e2e/auth/login.spec.ts#L60) |
| botão Entrar | deve exibir "Entrando" quando a validação está em andamento | regressão |  | [login.spec.ts:67](../tests/e2e/auth/login.spec.ts#L67) |
| credenciais válidas | deve abrir o dashboard quando as credenciais são válidas | smoke + regressão | sim | [login.spec.ts:92](../tests/e2e/auth/login.spec.ts#L92) |
| credenciais inválidas | deve exibir erro e permanecer no login quando a senha está incorreta | regressão | sim | [login.spec.ts:117](../tests/e2e/auth/login.spec.ts#L117) |
| credenciais inválidas | deve exibir erro e permanecer no login quando o e-mail não está cadastrado | regressão | sim | [login.spec.ts:117](../tests/e2e/auth/login.spec.ts#L117) |
| credenciais inválidas | deve exibir erro e permanecer no login quando o e-mail tem só o primeiro nome | regressão | sim | [login.spec.ts:117](../tests/e2e/auth/login.spec.ts#L117) |
| usuário inativo | deve informar que a conta está inativa e permanecer no login quando o usuário está inativo | regressão | sim | [login.spec.ts:136](../tests/e2e/auth/login.spec.ts#L136) |

### Paginação de medicamentos — SCRUM-33

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| navegação | deve mostrar 10 medicamentos, o total e a página 1 destacada quando a lista abre com 12 resultados | smoke + regressão |  | [list-medications.spec.ts:17](../tests/e2e/medications/list-medications.spec.ts#L17) |
| navegação | deve mostrar a página seguinte e voltar à anterior quando uso Próxima e Anterior | regressão |  | [list-medications.spec.ts:33](../tests/e2e/medications/list-medications.spec.ts#L33) |
| navegação | deve desabilitar Anterior na primeira página e Próxima na última quando há 2 páginas | regressão |  | [list-medications.spec.ts:54](../tests/e2e/medications/list-medications.spec.ts#L54) |
| navegação | deve ir à página clicada e mostrar só a primeira, a vizinha e a última quando há 5 páginas | regressão |  | [list-medications.spec.ts:74](../tests/e2e/medications/list-medications.spec.ts#L74) |
| mudança de filtro | deve voltar à página 1 e mostrar os 12 itens quando mudo para 20 itens por página | regressão |  | [list-medications.spec.ts:105](../tests/e2e/medications/list-medications.spec.ts#L105) |
| mudança de filtro | deve voltar à página 1 e atualizar o total quando a busca muda estando na página 2 | regressão |  | [list-medications.spec.ts:122](../tests/e2e/medications/list-medications.spec.ts#L122) |
| estados da lista | deve mostrar "Nenhum medicamento encontrado.", 0 resultados e a navegação desabilitada quando a busca não encontra nada | regressão |  | [list-medications.spec.ts:150](../tests/e2e/medications/list-medications.spec.ts#L150) |
| estados da lista | deve mostrar a mensagem de erro da API quando a listagem falha | regressão |  | [list-medications.spec.ts:162](../tests/e2e/medications/list-medications.spec.ts#L162) |
| após o cadastro | deve limpar a busca e abrir a última página quando o cadastro é concluído | regressão |  | [list-medications.spec.ts:229](../tests/e2e/medications/list-medications.spec.ts#L229) |

### Ambiente

| Grupo | Caso | Suíte | Crítico | Código |
|---|---|---|---|---|
| Disponibilidade da aplicação | deve exibir a tela de acesso quando o visitante abre /login | smoke + regressão |  | [app-shell.spec.ts:7](../tests/e2e/app-shell.spec.ts#L7) |

## Desempenho (k6)

Nenhum caso implementado.
