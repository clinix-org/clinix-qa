# Login — SCRUM-1
Risco: Alto | Base: critérios da SCRUM-1 (texto do Jira relido em 2026-11-28) e respostas do responsável em 2026-11-25 (botão, e-mail) e 2026-11-28 (senha: exatamente 6 dígitos numéricos; fora disso não cadastra nem entra) | Oráculo: critérios; 423 para inativo é proposta, a confirmar | Técnicas: partição e valor limite nos dois lados (senha 5, 6 e 7)

| OK | Comportamento esperado | Técnica | Onde | Suíte/CI |
|---|---|---|---|---|
| [x] | Deve exibir a logo e o título quando o visitante abre a tela | Partição | UI | smoke/PR |
| [x] | Deve aceitar o e-mail e mascarar a senha quando o usuário digita | Partição | UI | regression/noturno |
| [x] | Deve ficar desabilitado quando: os dois campos estão vazios; só o e-mail; só a senha; senha com 5 caracteres; e-mail sem domínio | Partição + Valor limite | UI (5) | regression/noturno |
| [x] | Deve ficar habilitado quando: e-mail válido e senha com 6 caracteres; e-mail só com o primeiro nome | Valor limite | UI (2) | regression/noturno |
| [x] | Deve exibir "Entrando" quando a validação está em andamento | Transição de estados | UI | regression/noturno |
| [x] | Deve abrir o dashboard quando as credenciais são válidas | Partição | UI | smoke/PR |
| [x] | Deve exibir erro e permanecer no login quando: a senha está incorreta; o e-mail não está cadastrado; o e-mail tem só o primeiro nome | Partição | UI (3) | regression/noturno |
| [ ] | Deve informar que a conta está inativa e permanecer no login quando o usuário está inativo | Transição de estados | UI | regression/noturno — **falha** (Jira SCRUM-43) |
| [x] | Deve retornar token aceito em /auth/me quando as credenciais são válidas | Partição | API | smoke/PR |
| [x] | Deve recusar com a mesma mensagem quando: a senha está incorreta; o e-mail não está cadastrado | Partição | API (2) | regression/noturno |
| [x] | Deve recusar o acesso quando a senha tem 5 ou 7 dígitos | Valor limite | API (2) | regression/noturno |
| [x] | Deve recusar o acesso quando a senha tem 6 caracteres com letra | Partição | API | regression/noturno |
| [ ] | Deve autenticar quando o usuário digita o e-mail com as maiúsculas usadas no cadastro | Partição | API | regression/noturno — **falha** (Jira SCRUM-46) |
| [x] | Deve recusar com 401 o token adulterado quando: a assinatura foi alterada; o conteúdo foi trocado para outro usuário; o algoritmo foi trocado para none | Error guessing (segurança) | API (3) | regression/noturno |
| [x] | Deve indicar o campo obrigatório quando falta o e-mail ou a senha | Partição | API (2) | regression/noturno |
| [ ] | Deve recusar com conta inativa e sem token quando o usuário está inativo | Transição de estados | API | regression/noturno — **falha** (Jira SCRUM-43) |

Fora do escopo: cadastro, recuperação de senha e auditoria (história); carga (k6, depois).
Exploratório: não realizado.
Ajuste em 2026-11-27: o teste de UI do inativo passou a exigir que a mensagem fale em conta inativa (`/inativ/i`). Desde o frontend `164fde0` (PR #8), a tela mostra "Não foi possível entrar agora. Tente novamente." para todo erro diferente de 401, e o teste antigo, que só exigia um alerta visível, passava sem o defeito estar corrigido. Prova: reprova com a mensagem genérica e passa numa cópia do frontend com a mensagem de conta inativa.
Senha (2026-11-28): a regra é exatamente 6 dígitos numéricos (SCRUM-1 RN02, confirmado pelo responsável). Na API, 5, 7 dígitos e letra são recusados com 401; o teste com letra não distingue a regra de uma senha errada, por isso não há prova de falha por adulteração (ele protege contra erro interno ou aceite indevido).
Lacuna de valor limite na tela: o campo aceita 7 dígitos ou letras e o botão fica habilitado; a recusa vem da API. Decisão pendente do PO no CA03 da SCRUM-1; o teste de UI do lado máximo depende dela.
Defeito: Jira SCRUM-43 (bloqueia a SCRUM-1; migrado do Qase CLINIX-1 em 2026-11-28).
Defeito: Jira SCRUM-46 (2026-11-28): usuário cadastrado com maiúscula no e-mail não entra digitando o e-mail como cadastrou (o cadastro grava em minúsculas; o login não normaliza). Sem teste automatizado ainda.
História reescrita no Jira em 2026-11-28 (aprovada pelo responsável): RN01–RN05 e CA01–CA08; backup do texto anterior fora do repositório.
Riscos restantes / dúvidas: mensagem do usuário inativo (sugestão do QA, a confirmar: API 423 `ACCOUNT_LOCKED`; tela "Sua conta está inativa. Procure o administrador do sistema para reativá-la."); senha com mais de 6 caracteres na tela; tecla Enter; Firefox e WebKit.
Veredito: BLOQUEADO — 2026-11-25, backend `a86f0b5`, frontend `53158c9`; ver `../test-runs/2026-11-25-scrum-1-login.md`
