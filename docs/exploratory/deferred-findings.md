# Achados para reavaliar

Comportamentos observados que **não viraram bug** por decisão do responsável, mas não foram descartados. Reavaliar quando o sistema estiver estável e perto da versão final, ou antes, se o gatilho do item acontecer.

Regras:
- Cada item tem: origem, o que acontece, como reproduzir, por que foi adiado, gatilho para reavaliar e sugestão de correção.
- Ao reavaliar: se confirmar, vira bug no Jira com teste (`knowledge/test-documentation.md`) e o item sai daqui com o número do card; se não acontecer mais, sai daqui com a data e o SHA do reteste.
- Não entra aqui: falha de segurança explorável (repositório público) nem dado real.

| ID | Assunto | Origem | Severidade provável | Gatilho para reavaliar |
|---|---|---|---|---|
| [ADI-01](#adi-01) | Busca de usuários mostra a resposta de uma tecla antiga | Exploratório 2026-11-29, ponto 2 | Média | Servidor definitivo (Ubuntu) ou versão final |
| [ADI-02](#adi-02) | Tela de usuários não mostra erro ao carregar ou salvar | Exploratório 2026-11-29, pontos 9 e 10 | Baixa | Correção do Jira SCRUM-44 ou versão final |
| [ADI-03](#adi-03) | Rolagem horizontal com nome longo e em celular | Exploratório 2026-11-29, pontos 6 e 8 | Baixa | Início da responsividade (mobile) |

## ADI-01
**Busca de usuários mostra a resposta de uma tecla antiga** (SCRUM-16)
- **O que acontece:** a tela faz uma requisição a cada tecla, sem esperar a digitação parar e sem cancelar a anterior. Se a resposta de uma tecla antiga chega por último, ela substitui a lista: a busca "qa.inativo" mostrou 1 usuário e, em seguida, 8 que não correspondem.
- **Como reproduzir:** com o DevTools em rede lenta ("Slow 3G"), digitar rápido "qa.inativo" na busca de Usuários e observar a lista depois que todas as respostas chegam. No exploratório, o atraso foi simulado só na resposta da busca "q", para forçar a ordem.
- **Por que foi adiado:** precisa de servidor lento para aparecer; hoje o ambiente remoto (plano gratuito) já é lento por natureza e confundiria a análise.
- **Sugestão de correção:** esperar a digitação parar (cerca de 300 ms) antes de buscar e cancelar a requisição anterior com `AbortController`, ou ignorar respostas que não sejam da última busca (`fetchUsers` em `Usuarios.tsx`).

## ADI-02
**Tela de usuários não mostra erro ao carregar ou salvar** (SCRUM-14 e SCRUM-16)
- **O que acontece:**
  - Ao carregar: com a API fora do ar ou sem responder, a lista mostra "Nenhum usuario encontrado.", como se não existissem usuários.
  - Ao salvar: editar um usuário que outra aba acabou de excluir devolve 404; o modal fica aberto, sem mensagem.
  - Nos dois casos fica um erro não tratado no console.
- **Como reproduzir:** (carregar) entrar como ADMIN, parar o container do backend e atualizar a página de Usuários; (salvar) abrir a edição de um usuário de teste, excluí-lo em outra aba e salvar a edição.
- **Por que foi adiado:** os dois casos são raros (servidor fora do ar com a sessão aberta; duas pessoas no mesmo usuário). A causa é a mesma do Jira SCRUM-44 (tela sem tratamento de erro): a correção dele pode resolver os dois.
- **Sugestão de correção:** tratar o erro em `loadUsers` e no salvar de `Usuarios.tsx` e mostrar mensagem: "Não foi possível carregar os usuários. Tente novamente." e "Este usuário não existe mais. A lista foi atualizada."

## ADI-03
**Rolagem horizontal com nome longo e em celular** (SCRUM-14)
- **O que acontece:** nome de 255 caracteres sem espaço gera 1552 px de rolagem horizontal; em 390 px de largura, 2649 px. O mesmo foi visto em medicamentos (exploratório 2026-11-28).
- **Por que foi adiado:** a responsividade ainda não foi implementada; hoje as telas são só para desktop.
- **Sugestão de correção:** quebrar texto longo na célula (`overflow-wrap: anywhere`) e definir o layout da tabela para telas estreitas.
