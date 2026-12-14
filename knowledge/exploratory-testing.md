# Exploratory, manual and experience-based testing

Usar em funcionalidade nova, mudança arriscada, UX, requisito vago ou após defeito. Sessão de 45–60 min (SBTM: missão, tempo fechado, debrief).

## Charter template
```markdown
# <título da missão>
Explorar: <área>
Com: <perfil, dados, ferramenta>
Para descobrir: <risco>
Ambiente/SHA: <...> · Início/fim: <...>

- [ ] Ideia 1
- [ ] Ideia 2

Observações · Defeitos · Dúvidas · Não coberto · Candidatos a automação
```
Salvar em `docs/exploratory/AAAA-MM-DD-<assunto>.md`.

## Debrief template (no fim do mesmo arquivo)
```markdown
## Debrief
Feito: <o que foi explorado, em ordem; % do tempo em teste × montagem × investigação>
Problemas: <defeitos e dúvidas, com a evidência>
Cobertura: <o que a missão cobriu e o que ficou de fora, e por quê>
Observações: <riscos novos, ideias para a próxima sessão, candidatos a automação>
```
O debrief é feito na hora, com o que aconteceu de fato. Defeito vai pelo fluxo de `test-documentation.md`.

## Heuristics
- **Tours**: funcionalidades principais, papéis, dados estranhos, interrupções.
- **Ataques**: duplo clique, duas abas, voltar, refresh, rede lenta/caída, token removido, concorrência (duas pessoas editando o mesmo registro).
- **Idempotência**: repetir o mesmo `PUT` e o mesmo `DELETE`; duplo envio do formulário; reenviar depois de um erro. O segundo pedido não pode criar, duplicar nem travar nada.
- **Locale e decimal**: digitar `500,5` e `500.5`; conferir o valor gravado, o exibido na lista e o carregado no formulário de edição (lição do SCRUM-48).
- **Escala numérica**: o mesmo valor com escalas diferentes (`750` × `750.000000`) deve ser tratado como igual em comparação, duplicidade e "sem alteração" (lição do B5 da SCRUM-23).
- **Segurança**: trocar o ID na URL ou no corpo por um de outro registro (IDOR); enumerar IDs e e-mails pela diferença de resposta; token adulterado, expirado ou de usuário inativo; campos que a tela não envia (ex.: `id`, `createdBy`) colocados à mão no corpo.
- **CRUD**: criar, ler, alterar, excluir e repetir cada operação.
- **UX manual**: teclado, foco, zoom 200%, celular, mensagens, estados vazio/carregando/erro.

Defeito relevante encontrado vira teste de regressão no nível mais baixo possível. O agente prepara charter e massa; o julgamento de usabilidade é humano. Nunca registrar sessão que não foi executada.
