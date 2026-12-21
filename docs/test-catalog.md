# Catálogo de testes automatizados

> Gerado por `npm run docs:catalog` a partir do código. Não edite à mão: altere o teste e gere de novo.
> Resultado das execuções: `test-runs/`. Plano: `test-plan.md`. Checklist por funcionalidade: `features/`.

| Tipo | Casos | Smoke (PR) | Críticos |
|---|---|---|---|
| API | 137 | 11 | 61 |
| Interface web (UI) | 69 | 8 | 26 |
| Desempenho (k6) | 8 | 0 | 0 |
| **Total** | **214** | **19** | **87** |

## API

### Cadastro de medicamentos — SCRUM-21

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| cadastro válido | deve retornar 201, estoque zero, data/hora e responsável quando o ADMIN cadastra um medicamento válido |  | smoke + regressão | sim | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| acesso administrativo | deve recusar sem cadastrar quando o USER tenta cadastrar |  | regressão | sim | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| acesso administrativo | deve recusar sem cadastrar quando não há token |  | regressão | sim | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| dosagem positiva | deve recusar quando a dosagem é zero |  | regressão | sim | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| dosagem positiva | deve recusar quando a dosagem é negativa |  | regressão | sim | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| dosagem positiva | deve cadastrar quando a dosagem é a menor positiva aceita |  | regressão | sim | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| tamanho do nome | deve cadastrar quando o nome tem o máximo de 200 caracteres |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| tamanho do nome | deve recusar e indicar o nome quando ele tem 201 caracteres |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| quantidade de princípios ativos | deve cadastrar quando há o máximo de 30 princípios ativos |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| quantidade de princípios ativos | deve recusar quando a lista de princípios ativos está vazia |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| quantidade de princípios ativos | deve recusar quando há 31 princípios ativos |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| precisão da dosagem | deve cadastrar quando a dosagem tem 12 dígitos inteiros |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| precisão da dosagem | deve recusar quando a dosagem tem 13 dígitos inteiros |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| precisão da dosagem | deve recusar quando a dosagem tem 7 casas decimais |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta o nome |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta o princípio ativo |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta a dosagem |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta a unidade |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta a categoria |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta a apresentação |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta o fabricante |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| listas predefinidas | deve retornar as listas de unidades, categorias e apresentações quando o usuário está autenticado |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| listas predefinidas | deve recusar quando a opção não pertence à lista de unidade |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| listas predefinidas | deve recusar quando a opção não pertence à lista de categoria |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| listas predefinidas | deve recusar quando a opção não pertence à lista de apresentação |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| medicamento já cadastrado | deve retornar 409 e "Medicamento já cadastrado." quando nome, dosagem e unidade já existem |  | smoke + regressão | sim | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| mesmo nome com outra dosagem ou unidade | deve cadastrar quando o nome é igual e muda a dosagem |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| mesmo nome com outra dosagem ou unidade | deve cadastrar quando o nome é igual e muda a unidade |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |
| lista principal | deve aparecer na listagem quando o cadastro é concluído |  | regressão |  | [create-medication.spec.ts](../tests/api/medications/create-medication.spec.ts) |

### Cadastro de usuários — SCRUM-15

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| cadastro válido | deve retornar 201 sem senha, ativo, com responsável e data/hora quando o ADMIN cadastra um Colaborador |  | smoke + regressão | sim | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |
| cadastro válido | deve retornar 201 sem senha, ativo, com responsável e data/hora quando o ADMIN cadastra um Administrador |  | smoke + regressão | sim | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |
| cadastro válido | deve autenticar com a senha cadastrada quando o usuário acabou de ser criado |  | smoke + regressão | sim | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |
| campos obrigatórios | deve recusar e indicar o campo quando falta o nome |  | regressão |  | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |
| campos obrigatórios | deve recusar e indicar o campo quando falta o e-mail |  | regressão |  | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |
| campos obrigatórios | deve recusar e indicar o campo quando falta a senha |  | regressão |  | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |
| campos obrigatórios | deve recusar e indicar o campo quando falta o perfil |  | regressão |  | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |
| tamanho do nome | deve cadastrar quando o nome tem o máximo de 255 caracteres |  | regressão |  | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |
| tamanho do nome | deve recusar e indicar o nome quando ele tem 256 caracteres |  | regressão |  | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |
| e-mail corporativo | deve recusar quando o e-mail não pertence ao domínio @clinix.com |  | regressão |  | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |
| e-mail corporativo | deve recusar quando o e-mail não tem formato válido |  | regressão |  | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |
| senha de 6 dígitos | deve recusar quando a senha tem 5 dígitos |  | regressão |  | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |
| senha de 6 dígitos | deve recusar quando a senha tem 7 dígitos |  | regressão |  | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |
| senha de 6 dígitos | deve recusar quando a senha tem letra |  | regressão |  | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |
| e-mail único | deve retornar 409 com mensagem e manter um só cadastro quando o e-mail já existe (idêntico) |  | regressão | sim | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |
| e-mail único | deve retornar 409 com mensagem e manter um só cadastro quando o e-mail já existe (com letras maiúsculas) |  | regressão | sim | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |
| acesso administrativo | deve recusar sem cadastrar quando o USER tenta cadastrar |  | regressão | sim | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |
| acesso administrativo | deve recusar sem cadastrar quando não há token |  | regressão | sim | [create-user.spec.ts](../tests/api/users/create-user.spec.ts) |

### Edição de medicamentos — SCRUM-23

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| acesso administrativo | deve recusar a edição com 403 sem alterar quando quem pede é o USER |  | regressão | sim | [manage-medication-access.spec.ts](../tests/api/medications/manage-medication-access.spec.ts) |
| acesso administrativo | deve recusar a edição com 401 sem alterar quando não há token |  | regressão | sim | [manage-medication-access.spec.ts](../tests/api/medications/manage-medication-access.spec.ts) |
| edição válida | deve retornar 200 e gravar nome, categoria, apresentação e fabricante quando o ADMIN edita o medicamento |  | smoke + regressão | sim | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| princípios ativos | deve gravar a nova composição quando o ADMIN muda só a dosagem do princípio ativo de um medicamento já editado |  | regressão | sim | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| princípios ativos | deve gravar a nova composição quando o ADMIN muda só a unidade de medida do princípio ativo de um medicamento já editado |  | regressão | sim | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| princípios ativos | deve gravar a nova composição quando o ADMIN inclui um princípio ativo de um medicamento já editado |  | regressão | sim | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| princípios ativos | deve gravar a nova composição quando o ADMIN remove um princípio ativo de um medicamento já editado |  | regressão | sim | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| princípios ativos | deve devolver os princípios ativos do próprio medicamento quando medicamentos diferentes são editados ao mesmo tempo |  | regressão | sim | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| duplicidade e edição sem alteração | deve retornar 409 e "Medicamento já cadastrado." sem alterar quando a edição repete nome, dosagem e unidade de outro medicamento |  | regressão | sim | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| duplicidade e edição sem alteração | deve salvar quando o ADMIN mantém nome, dosagem e unidade do próprio medicamento e muda o fabricante |  | regressão | sim | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| duplicidade e edição sem alteração | deve responder "Nenhum dado foi alterado." sem gravar nada quando o ADMIN salva o medicamento sem mudar nenhum campo |  | regressão | sim | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| duplicidade e edição sem alteração | deve salvar a edição seguinte quando o ADMIN antes salvou o medicamento sem nenhuma alteração |  | regressão | sim | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| campos não editáveis, resposta e listagem | deve manter id, quantidade, status, data e responsável do cadastro quando o corpo da edição tenta alterá-los |  | regressão |  | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| campos não editáveis, resposta e listagem | deve mostrar o nome novo na listagem e não o antigo quando o ADMIN renomeia o medicamento |  | regressão |  | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| campos não editáveis, resposta e listagem | deve responder com o medicamento como ficou salvo, com o mesmo id e os dados do cadastro, quando o ADMIN salva a edição |  | regressão |  | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| validações | deve recusar com 400 sem alterar quando a edição não informa o nome comercial |  | regressão |  | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| validações | deve recusar com 400 sem alterar quando a edição não informa a lista de princípios ativos |  | regressão |  | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| validações | deve recusar com 400 sem alterar quando a edição não informa a dosagem |  | regressão |  | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| validações | deve recusar com 400 sem alterar quando a edição não informa a categoria |  | regressão |  | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| validações | deve recusar com 400 sem alterar quando a edição não informa a forma de apresentação |  | regressão |  | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| validações | deve recusar com 400 sem alterar quando a edição não informa o fabricante |  | regressão |  | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| validações | deve retornar 404 e "Medicamento não encontrado." quando o medicamento não existe |  | regressão |  | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| dois administradores | deve recusar com "Este medicamento foi alterado por outra pessoa." e manter a primeira gravação quando a segunda edição parte da mesma leitura | RNI08 | regressão | sim | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| histórico de edições | deve registrar o ADMIN e a hora da edição no medicamento quando o ADMIN salva a edição |  | regressão | sim | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| histórico de edições no banco | deve guardar no histórico a versão anterior completa, com todos os princípios ativos, quando o ADMIN edita o medicamento |  | regressão | sim | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |
| histórico de edições no banco | deve manter o histórico vazio quando o ADMIN salva o medicamento sem mudar nenhum campo |  | regressão | sim | [update-medication.spec.ts](../tests/api/medications/update-medication.spec.ts) |

### Exclusão de medicamentos — SCRUM-25

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| acesso administrativo | deve recusar a exclusão com 403 sem excluir quando quem pede é o USER |  | regressão | sim | [manage-medication-access.spec.ts](../tests/api/medications/manage-medication-access.spec.ts) |
| acesso administrativo | deve recusar a exclusão com 401 sem excluir quando não há token |  | regressão | sim | [manage-medication-access.spec.ts](../tests/api/medications/manage-medication-access.spec.ts) |

### Gestão de usuários — SCRUM-14

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| listagem | deve listar administradores, colaboradores, ativos e inativos sem expor a senha quando o ADMIN consulta |  | smoke + regressão | sim | [list-users.spec.ts](../tests/api/users/list-users.spec.ts) |
| busca sem resultado | deve retornar 200 e lista vazia quando nenhum usuário corresponde à busca |  | regressão |  | [list-users.spec.ts](../tests/api/users/list-users.spec.ts) |
| acesso à listagem | deve recusar com 403 quando o USER consulta a lista de usuários |  | regressão | sim | [list-users.spec.ts](../tests/api/users/list-users.spec.ts) |
| acesso à listagem | deve recusar com 401 quando a lista de usuários é consultada sem token |  | regressão | sim | [list-users.spec.ts](../tests/api/users/list-users.spec.ts) |

### Gestão de usuários — SCRUM-16

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| exclusão | deve remover o registro quando o ADMIN exclui um usuário |  | regressão | sim | [delete-user.spec.ts](../tests/api/users/delete-user.spec.ts) |
| exclusão | deve recusar sem excluir quando o ADMIN tenta excluir a si mesmo |  | regressão | sim | [delete-user.spec.ts](../tests/api/users/delete-user.spec.ts) |
| exclusão | deve retornar 404 quando o usuário excluído não existe |  | regressão | sim | [delete-user.spec.ts](../tests/api/users/delete-user.spec.ts) |
| acesso à exclusão | deve recusar com 403 sem excluir quando o USER tenta excluir |  | regressão | sim | [delete-user.spec.ts](../tests/api/users/delete-user.spec.ts) |
| acesso à exclusão | deve recusar com 401 sem excluir quando não há token |  | regressão | sim | [delete-user.spec.ts](../tests/api/users/delete-user.spec.ts) |
| pesquisa | deve encontrar somente o usuário correspondente quando a busca usa parte do nome |  | regressão |  | [list-users.spec.ts](../tests/api/users/list-users.spec.ts) |
| pesquisa | deve encontrar somente o usuário correspondente quando a busca usa parte do e-mail |  | regressão |  | [list-users.spec.ts](../tests/api/users/list-users.spec.ts) |
| pesquisa | deve encontrar somente o usuário correspondente quando a busca usa o nome em maiúsculas |  | regressão |  | [list-users.spec.ts](../tests/api/users/list-users.spec.ts) |
| edição | deve gravar nome, perfil e status com responsável e data/hora quando o ADMIN edita o usuário |  | smoke + regressão | sim | [update-user.spec.ts](../tests/api/users/update-user.spec.ts) |
| edição | deve recusar com 409 sem alterar quando o novo e-mail pertence a outro usuário |  | regressão | sim | [update-user.spec.ts](../tests/api/users/update-user.spec.ts) |
| edição | deve retornar 404 quando o usuário editado não existe |  | regressão | sim | [update-user.spec.ts](../tests/api/users/update-user.spec.ts) |
| usuário inativo | deve recusar com 401 o token já emitido quando o ADMIN torna o usuário inativo |  | regressão | sim | [update-user.spec.ts](../tests/api/users/update-user.spec.ts) |
| usuário inativo | deve recusar sem alterar quando o ADMIN tenta tornar a si mesmo inativo |  | regressão | sim | [update-user.spec.ts](../tests/api/users/update-user.spec.ts) |
| acesso à edição | deve recusar com 403 sem alterar quando o USER tenta editar |  | regressão | sim | [update-user.spec.ts](../tests/api/users/update-user.spec.ts) |
| acesso à edição | deve recusar com 401 sem alterar quando não há token |  | regressão | sim | [update-user.spec.ts](../tests/api/users/update-user.spec.ts) |
| perfil do próprio ADMIN | deve recusar sem alterar quando o ADMIN tenta tirar o próprio perfil de administrador |  | regressão | sim | [update-user.spec.ts](../tests/api/users/update-user.spec.ts) |
| validações da edição | deve recusar sem alterar quando o e-mail não pertence ao domínio @clinix.com |  | regressão |  | [update-user.spec.ts](../tests/api/users/update-user.spec.ts) |
| validações da edição | deve recusar sem alterar quando o nome tem só espaços |  | regressão |  | [update-user.spec.ts](../tests/api/users/update-user.spec.ts) |
| validações da edição | deve recusar sem alterar quando o nome tem 256 caracteres |  | regressão |  | [update-user.spec.ts](../tests/api/users/update-user.spec.ts) |
| validações da edição | deve recusar sem alterar quando a nova senha tem 5 dígitos |  | regressão |  | [update-user.spec.ts](../tests/api/users/update-user.spec.ts) |
| validações da edição | deve gravar quando o nome editado tem o máximo de 255 caracteres |  | regressão |  | [update-user.spec.ts](../tests/api/users/update-user.spec.ts) |
| validações da edição | deve manter o usuário ativo quando a edição não envia o campo ativo |  | regressão |  | [update-user.spec.ts](../tests/api/users/update-user.spec.ts) |
| log do sistema | deve registrar a ação com data, hora e o ADMIN responsável quando o ADMIN edita um usuário |  | regressão | sim | [user-audit-log.spec.ts](../tests/api/users/user-audit-log.spec.ts) |
| log do sistema | deve registrar a ação com data, hora e o ADMIN responsável quando o ADMIN exclui um usuário |  | regressão | sim | [user-audit-log.spec.ts](../tests/api/users/user-audit-log.spec.ts) |

### Login — SCRUM-1

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| credenciais válidas | deve retornar token aceito em /auth/me quando as credenciais são válidas |  | smoke + regressão | sim | [login.spec.ts](../tests/api/auth/login.spec.ts) |
| credenciais inválidas | deve recusar com a mesma mensagem quando a senha está incorreta |  | regressão | sim | [login.spec.ts](../tests/api/auth/login.spec.ts) |
| credenciais inválidas | deve recusar com a mesma mensagem quando o e-mail não está cadastrado |  | regressão | sim | [login.spec.ts](../tests/api/auth/login.spec.ts) |
| credenciais inválidas | deve recusar o acesso quando a senha tem 5 dígitos |  | regressão | sim | [login.spec.ts](../tests/api/auth/login.spec.ts) |
| credenciais inválidas | deve recusar o acesso quando a senha tem 7 dígitos |  | regressão | sim | [login.spec.ts](../tests/api/auth/login.spec.ts) |
| credenciais inválidas | deve recusar o acesso quando a senha tem 6 caracteres com letra |  | regressão | sim | [login.spec.ts](../tests/api/auth/login.spec.ts) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta o e-mail |  | regressão |  | [login.spec.ts](../tests/api/auth/login.spec.ts) |
| campos obrigatórios | deve indicar o campo obrigatório quando falta a senha |  | regressão |  | [login.spec.ts](../tests/api/auth/login.spec.ts) |
| usuário inativo | deve recusar com conta inativa e sem token quando o usuário está inativo |  | regressão | sim | [login.spec.ts](../tests/api/auth/login.spec.ts) |
| e-mail com maiúsculas | deve autenticar quando o usuário digita o e-mail com as maiúsculas usadas no cadastro |  | regressão | sim | [login.spec.ts](../tests/api/auth/login.spec.ts) |

### Paginação de medicamentos — SCRUM-33

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| páginas e totais | deve devolver 2 itens, total 5, 3 páginas e não ser a última quando a primeira página tem tamanho 2 |  | smoke + regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| páginas e totais | deve devolver o item restante e indicar a última página quando a página 2 de tamanho 2 é pedida |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| páginas e totais | deve devolver 200 com lista vazia quando a página pedida passa da última |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| páginas e totais | deve usar a página 0 e 10 itens por página quando nenhum parâmetro é enviado |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| páginas e totais | deve aceitar a listagem quando o tamanho da página é 1 |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| páginas e totais | deve aceitar a listagem quando o tamanho da página é 100 |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| ordem entre páginas | deve seguir a ordem alfabética do nome em todas as páginas quando a ordenação é a padrão |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| ordem entre páginas | deve listar cada medicamento uma única vez quando nomes iguais se espalham por várias páginas |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| busca | deve contar só os medicamentos da busca quando o termo tem outra caixa e espaços extras |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| busca | deve tratar "%" como texto quando aparece no termo da busca |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| busca | deve tratar "_" como texto quando aparece no termo da busca |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| parâmetros inválidos | deve recusar com 400 e "Paginação inválida. Use páginas de 1 a 100 itens." quando a página é negativa |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| parâmetros inválidos | deve recusar com 400 e "Paginação inválida. Use páginas de 1 a 100 itens." quando o tamanho da página é 0 |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| parâmetros inválidos | deve recusar com 400 e "Paginação inválida. Use páginas de 1 a 100 itens." quando o tamanho da página é 101 |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| parâmetros inválidos | deve recusar com 400 e "Ordenação inválida." quando o campo de ordenação não é permitido |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| parâmetros inválidos | deve recusar com 400 e "Ordenação inválida." quando a direção da ordenação não é asc nem desc |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| parâmetros inválidos | deve recusar com 400 e "Confira o formato dos dados informados." quando a página não é numérica |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| parâmetros inválidos | deve recusar com 400 e "Confira o formato dos dados informados." quando o tamanho da página é decimal |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |
| acesso | deve recusar com 401 quando a listagem é pedida sem token |  | regressão |  | [list-medications.spec.ts](../tests/api/medications/list-medications.spec.ts) |

### Sessão

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| token adulterado | deve recusar com 401 quando a assinatura foi alterada |  | regressão | sim | [login.spec.ts](../tests/api/auth/login.spec.ts) |
| token adulterado | deve recusar com 401 quando o conteúdo foi trocado para outro usuário |  | regressão | sim | [login.spec.ts](../tests/api/auth/login.spec.ts) |
| token adulterado | deve recusar com 401 quando o algoritmo foi trocado para none |  | regressão | sim | [login.spec.ts](../tests/api/auth/login.spec.ts) |

### Ambiente

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| Disponibilidade da API | deve informar status UP quando o backend está disponível |  | smoke + regressão |  | [health.spec.ts](../tests/api/health.spec.ts) |
| Disponibilidade da API › rota inexistente | deve responder 404 quando a rota não existe |  | regressão |  | [health.spec.ts](../tests/api/health.spec.ts) |

## Interface web (UI)

### Cadastro de medicamentos — SCRUM-21

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| acesso ao cadastro | deve exibir "Novo Medicamento" quando o ADMIN abre a lista |  | smoke + regressão | sim | [create-medication.spec.ts](../tests/e2e/medications/create-medication.spec.ts) |
| acesso ao cadastro | não deve exibir "Novo Medicamento" quando o USER abre a lista |  | regressão | sim | [create-medication.spec.ts](../tests/e2e/medications/create-medication.spec.ts) |
| formulário | deve apresentar os campos obrigatórios e as listas de opções quando o formulário abre |  | regressão |  | [create-medication.spec.ts](../tests/e2e/medications/create-medication.spec.ts) |
| formulário | deve alertar e não enviar quando há campo obrigatório vazio |  | regressão |  | [create-medication.spec.ts](../tests/e2e/medications/create-medication.spec.ts) |
| formulário | deve aceitar no máximo 200 caracteres quando o nome digitado passa do limite |  | regressão |  | [create-medication.spec.ts](../tests/e2e/medications/create-medication.spec.ts) |
| formulário | deve aceitar o valor no campo quando a dosagem tem 12 dígitos inteiros |  | regressão |  | [create-medication.spec.ts](../tests/e2e/medications/create-medication.spec.ts) |
| formulário | deve aceitar o valor no campo quando a dosagem tem 6 casas decimais |  | regressão |  | [create-medication.spec.ts](../tests/e2e/medications/create-medication.spec.ts) |
| formulário | deve alertar e não enviar quando a dosagem tem 13 dígitos inteiros |  | regressão |  | [create-medication.spec.ts](../tests/e2e/medications/create-medication.spec.ts) |
| formulário | deve alertar e não enviar quando a dosagem tem 7 casas decimais |  | regressão |  | [create-medication.spec.ts](../tests/e2e/medications/create-medication.spec.ts) |
| formulário | deve alertar e não enviar quando a dosagem é zero |  | regressão |  | [create-medication.spec.ts](../tests/e2e/medications/create-medication.spec.ts) |
| salvar | deve exibir sucesso e mostrar o medicamento na lista quando todos os campos são válidos |  | smoke + regressão | sim | [create-medication.spec.ts](../tests/e2e/medications/create-medication.spec.ts) |
| salvar | deve preservar o valor decimal quando o ADMIN digita 500,5 na dosagem |  | regressão | sim | [create-medication.spec.ts](../tests/e2e/medications/create-medication.spec.ts) |
| salvar | deve exibir "Medicamento já cadastrado." quando o medicamento já existe |  | regressão | sim | [create-medication.spec.ts](../tests/e2e/medications/create-medication.spec.ts) |

### Cadastro de usuários — SCRUM-15

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| formulário | deve apresentar Nome, E-mail, Senha, Confirmação de senha e Perfil obrigatórios quando o formulário abre |  | regressão |  | [create-user.spec.ts](../tests/e2e/users/create-user.spec.ts) |
| formulário | deve oferecer os perfis User e Administrador quando o formulário abre |  | regressão |  | [create-user.spec.ts](../tests/e2e/users/create-user.spec.ts) |
| formulário | deve exibir sucesso e mostrar o usuário na lista quando o ADMIN preenche dados válidos |  | smoke + regressão | sim | [create-user.spec.ts](../tests/e2e/users/create-user.spec.ts) |
| formulário | deve alertar e não enviar quando um campo obrigatório está vazio |  | regressão |  | [create-user.spec.ts](../tests/e2e/users/create-user.spec.ts) |
| formulário | deve exibir "As senhas precisam ser iguais." e não enviar quando a confirmação é diferente |  | regressão |  | [create-user.spec.ts](../tests/e2e/users/create-user.spec.ts) |
| formulário | deve manter só dígitos e no máximo 6 quando o ADMIN digita letras e 7 dígitos na senha |  | regressão |  | [create-user.spec.ts](../tests/e2e/users/create-user.spec.ts) |
| formulário | deve alertar e não enviar quando a senha tem 5 dígitos |  | regressão |  | [create-user.spec.ts](../tests/e2e/users/create-user.spec.ts) |
| formulário | deve informar o limite e não cadastrar quando o nome tem 256 caracteres |  | regressão |  | [create-user.spec.ts](../tests/e2e/users/create-user.spec.ts) |
| formulário | deve informar que o e-mail já está cadastrado quando o ADMIN usa um e-mail existente |  | regressão | sim | [create-user.spec.ts](../tests/e2e/users/create-user.spec.ts) |

### Edição de medicamentos — SCRUM-23

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| acesso e formulário | deve abrir "Editar medicamento" com os dados atuais quando o ADMIN clica no lápis do medicamento |  | regressão | sim | [edit-medication.spec.ts](../tests/e2e/medications/edit-medication.spec.ts) |
| acesso e formulário | deve mostrar só os campos editáveis, sem quantidade, status e caixas de seleção, quando o formulário de edição abre |  | regressão | sim | [edit-medication.spec.ts](../tests/e2e/medications/edit-medication.spec.ts) |
| acesso e formulário | não deve exibir o lápis de edição quando o USER abre a lista |  | regressão | sim | [edit-medication.spec.ts](../tests/e2e/medications/edit-medication.spec.ts) |
| acesso e formulário | deve manter "Salvar alterações" ativo e avisar "Nenhum dado foi alterado." sem gravar quando o ADMIN salva sem mudar nenhum campo | RNI06 | regressão | sim | [edit-medication.spec.ts](../tests/e2e/medications/edit-medication.spec.ts) |
| salvar | deve exibir "Medicamento <nome> (<apresentação>, <dosagem> <unidade>) atualizado com sucesso." quando o ADMIN salva uma alteração válida | RNI07 | regressão | sim | [edit-medication.spec.ts](../tests/e2e/medications/edit-medication.spec.ts) |
| salvar | deve mostrar o nome novo na lista e gravá-lo quando o ADMIN renomeia o medicamento |  | regressão | sim | [edit-medication.spec.ts](../tests/e2e/medications/edit-medication.spec.ts) |
| validação e duplicidade | deve alertar e não salvar quando o ADMIN apaga o nome do medicamento |  | regressão |  | [edit-medication.spec.ts](../tests/e2e/medications/edit-medication.spec.ts) |
| validação e duplicidade | deve alertar e não salvar quando o ADMIN troca a dosagem por zero |  | regressão |  | [edit-medication.spec.ts](../tests/e2e/medications/edit-medication.spec.ts) |
| validação e duplicidade | deve avisar a duplicidade e não salvar quando a edição repete nome, dosagem e unidade de outro medicamento |  | regressão |  | [edit-medication.spec.ts](../tests/e2e/medications/edit-medication.spec.ts) |
| dois administradores | deve alertar "Este medicamento foi alterado por outra pessoa." no formulário e manter a gravação da outra pessoa quando o ADMIN salva a partir de dados desatualizados | RNI08 | regressão | sim | [edit-medication.spec.ts](../tests/e2e/medications/edit-medication.spec.ts) |

### Gestão de usuários — SCRUM-14

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| acesso pelo dashboard | deve abrir a lista de usuários quando o ADMIN clica em "Usuários" no menu do dashboard |  | regressão | sim | [list-users.spec.ts](../tests/e2e/users/list-users.spec.ts) |
| acesso pelo dashboard | não deve exibir o módulo Usuários quando o USER abre o dashboard |  | regressão | sim | [list-users.spec.ts](../tests/e2e/users/list-users.spec.ts) |
| acesso pelo dashboard | deve exibir acesso negado quando o USER abre /usuarios pelo endereço |  | regressão | sim | [list-users.spec.ts](../tests/e2e/users/list-users.spec.ts) |
| lista | deve exibir usuário, e-mail, acesso, status e os ícones de editar e excluir quando o ADMIN abre a lista |  | smoke + regressão | sim | [list-users.spec.ts](../tests/e2e/users/list-users.spec.ts) |
| pesquisa na tela | deve exibir "Nenhum usuário encontrado." quando a busca não encontra usuários |  | regressão |  | [list-users.spec.ts](../tests/e2e/users/list-users.spec.ts) |

### Gestão de usuários — SCRUM-16

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| pesquisa na tela | deve mostrar somente o usuário correspondente quando o ADMIN pesquisa por parte do e-mail |  | regressão |  | [list-users.spec.ts](../tests/e2e/users/list-users.spec.ts) |
| pesquisa na tela | deve impedir que o ADMIN exclua a si mesmo quando abre a própria linha |  | regressão |  | [list-users.spec.ts](../tests/e2e/users/list-users.spec.ts) |
| edição na tela | deve abrir a edição com nome, e-mail, perfil e status do usuário quando o ADMIN clica no lápis |  | regressão |  | [manage-users.spec.ts](../tests/e2e/users/manage-users.spec.ts) |
| edição na tela | deve atualizar a lista quando o ADMIN salva nome e status alterados |  | regressão | sim | [manage-users.spec.ts](../tests/e2e/users/manage-users.spec.ts) |
| exclusão na tela | deve pedir confirmação e manter o usuário quando o ADMIN cancela a exclusão |  | regressão | sim | [manage-users.spec.ts](../tests/e2e/users/manage-users.spec.ts) |
| exclusão na tela | deve remover o usuário da lista quando o ADMIN confirma a exclusão |  | regressão | sim | [manage-users.spec.ts](../tests/e2e/users/manage-users.spec.ts) |

### Lista de medicamentos — SCRUM-24

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| colunas | deve exibir a categoria cadastrada quando o medicamento aparece na lista |  | regressão |  | [list-medications.spec.ts](../tests/e2e/medications/list-medications.spec.ts) |

### Login — SCRUM-1

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| tela | deve exibir a logo e o título quando o visitante abre a tela |  | smoke + regressão |  | [login.spec.ts](../tests/e2e/auth/login.spec.ts) |
| tela | deve aceitar o e-mail e mascarar a senha quando o usuário digita |  | regressão |  | [login.spec.ts](../tests/e2e/auth/login.spec.ts) |
| botão Entrar | deve ficar desabilitado quando os dois campos estão vazios |  | regressão |  | [login.spec.ts](../tests/e2e/auth/login.spec.ts) |
| botão Entrar | deve ficar desabilitado quando só o e-mail está preenchido |  | regressão |  | [login.spec.ts](../tests/e2e/auth/login.spec.ts) |
| botão Entrar | deve ficar desabilitado quando só a senha está preenchida |  | regressão |  | [login.spec.ts](../tests/e2e/auth/login.spec.ts) |
| botão Entrar | deve ficar desabilitado quando a senha tem 5 caracteres |  | regressão |  | [login.spec.ts](../tests/e2e/auth/login.spec.ts) |
| botão Entrar | deve ficar desabilitado quando o e-mail não tem domínio |  | regressão |  | [login.spec.ts](../tests/e2e/auth/login.spec.ts) |
| botão Entrar | deve ficar habilitado quando o e-mail é válido e a senha tem 6 caracteres |  | regressão |  | [login.spec.ts](../tests/e2e/auth/login.spec.ts) |
| botão Entrar | deve ficar habilitado quando o e-mail tem só o primeiro nome |  | regressão |  | [login.spec.ts](../tests/e2e/auth/login.spec.ts) |
| botão Entrar | deve exibir "Entrando" quando a validação está em andamento |  | regressão |  | [login.spec.ts](../tests/e2e/auth/login.spec.ts) |
| credenciais válidas | deve abrir o dashboard quando as credenciais são válidas |  | smoke + regressão | sim | [login.spec.ts](../tests/e2e/auth/login.spec.ts) |
| credenciais inválidas | deve exibir erro e permanecer no login quando a senha está incorreta |  | regressão | sim | [login.spec.ts](../tests/e2e/auth/login.spec.ts) |
| credenciais inválidas | deve exibir erro e permanecer no login quando o e-mail não está cadastrado |  | regressão | sim | [login.spec.ts](../tests/e2e/auth/login.spec.ts) |
| credenciais inválidas | deve exibir erro e permanecer no login quando o e-mail tem só o primeiro nome |  | regressão | sim | [login.spec.ts](../tests/e2e/auth/login.spec.ts) |
| usuário inativo | deve informar que a conta está inativa e permanecer no login quando o usuário está inativo |  | regressão | sim | [login.spec.ts](../tests/e2e/auth/login.spec.ts) |

### Paginação de medicamentos — SCRUM-33

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| navegação | deve mostrar 10 medicamentos, o total e a página 1 destacada quando a lista abre com 12 resultados |  | smoke + regressão |  | [list-medications.spec.ts](../tests/e2e/medications/list-medications.spec.ts) |
| navegação | deve mostrar a página seguinte e voltar à anterior quando uso Próxima e Anterior |  | regressão |  | [list-medications.spec.ts](../tests/e2e/medications/list-medications.spec.ts) |
| navegação | deve desabilitar Anterior na primeira página e Próxima na última quando há 2 páginas |  | regressão |  | [list-medications.spec.ts](../tests/e2e/medications/list-medications.spec.ts) |
| navegação | deve ir à página clicada e mostrar só a primeira, a vizinha e a última quando há 5 páginas |  | regressão |  | [list-medications.spec.ts](../tests/e2e/medications/list-medications.spec.ts) |
| mudança de filtro | deve voltar à página 1 e mostrar os 12 itens quando mudo para 20 itens por página |  | regressão |  | [list-medications.spec.ts](../tests/e2e/medications/list-medications.spec.ts) |
| mudança de filtro | deve voltar à página 1 e atualizar o total quando a busca muda estando na página 2 |  | regressão |  | [list-medications.spec.ts](../tests/e2e/medications/list-medications.spec.ts) |
| estados da lista | deve mostrar "Nenhum medicamento encontrado.", 0 resultados e a navegação desabilitada quando a busca não encontra nada |  | regressão |  | [list-medications.spec.ts](../tests/e2e/medications/list-medications.spec.ts) |
| estados da lista | deve mostrar a mensagem de erro da API quando a listagem falha |  | regressão |  | [list-medications.spec.ts](../tests/e2e/medications/list-medications.spec.ts) |
| após o cadastro | deve limpar a busca e abrir a última página quando o cadastro é concluído |  | regressão |  | [list-medications.spec.ts](../tests/e2e/medications/list-medications.spec.ts) |

### Ambiente

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| Disponibilidade da aplicação | deve exibir a tela de acesso quando o visitante abre /login |  | smoke + regressão |  | [app-shell.spec.ts](../tests/e2e/app-shell.spec.ts) |

## Desempenho (k6)

### Busca de medicamentos — SCRUM-33

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| Busca de medicamentos | deve manter o p95 da lista e da busca abaixo de 500 ms e os erros abaixo de 1% quando usuários consultam ao mesmo tempo |  | regressão |  | [search.js](../performance/medications/search.js) |
| Busca de medicamentos | deve manter o p95 do detalhe abaixo de 500 ms quando usuários abrem medicamentos ao mesmo tempo |  | regressão |  | [search.js](../performance/medications/search.js) |

### Escrita de medicamentos — SCRUM-21

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| Escrita de medicamentos | deve manter o p95 de cadastro, edição e exclusão abaixo de 800 ms quando administradores escrevem ao mesmo tempo |  | regressão |  | [write.js](../performance/medications/write.js) |

### Jornada do colaborador — SCRUM-1

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| Jornada do colaborador | deve manter o p95 de cada passo da jornada dentro da meta quando colaboradores navegam ao mesmo tempo |  | regressão |  | [collaborator.js](../performance/journeys/collaborator.js) |

### Lista de usuários — SCRUM-20

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| Lista de usuários | deve manter o p95 da lista e da busca de usuários abaixo de 500 ms quando administradores consultam ao mesmo tempo |  | regressão |  | [list.js](../performance/users/list.js) |

### Login — SCRUM-1

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| Login | deve manter o p95 do login abaixo de 1 s e os erros abaixo de 1% quando usuários fazem login ao mesmo tempo |  | regressão |  | [login.js](../performance/auth/login.js) |

### Volume de medicamentos — SCRUM-33

| Grupo | Caso | Regra | Suíte | Crítico | Código |
|---|---|---|---|---|---|
| Volume de medicamentos | deve manter o p95 da busca abaixo de 500 ms quando o cadastro tem 10.000 medicamentos |  | regressão |  | [volume.js](../performance/medications/volume.js) |
| Volume de medicamentos | deve manter o p95 da página de 100 itens abaixo de 500 ms quando o cadastro tem 10.000 medicamentos |  | regressão |  | [volume.js](../performance/medications/volume.js) |
