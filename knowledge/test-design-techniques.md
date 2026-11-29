# Test design techniques

Escolha a menor combinação que cubra o risco e registre o motivo em uma linha.

| Situação | Técnica | Item de cobertura | Exemplo Clinix |
|---|---|---|---|
| Grupos tratados igual | Partição de equivalência | cada partição | role ADMIN, USER, inválida |
| Limites e tamanhos | Valor limite | mínimo e máximo, cada um com o vizinho | senha 5/6/7; página 0/1 e 100/101 |
| Regras combinadas | Tabela de decisão | cada regra viável | papel × operação × token |
| Ciclo de vida | Transição de estados | transições válidas e inválidas críticas | ativo → inativo → login |
| Muitos parâmetros | Pairwise | cada par | busca × ordem × página |
| Oráculo difícil | Metamórfico | relação | filtro é subconjunto do total |
| Histórico/experiência | Error guessing | hipótese | JSON malformado, e-mail duplicado |
| Código existente | Caixa-branca (ler branches) | decisão sem teste | handlers de exceção |

## Valor limite: mínimo e máximo (obrigatório quando cabe)
Decisão do responsável em 2026-11-28: sempre que a regra tiver faixa, tamanho, quantidade ou formato de comprimento fixo, testar **os dois lados**, não só o mínimo.
- Faixa `[mín, máx]`: `mín−1` (recusa), `mín` (aceita), `máx` (aceita), `máx+1` (recusa). Ex.: tamanho de página 0, 1, 100, 101.
- Valor exato N: `N−1`, `N`, `N+1`. Ex.: senha com 5, 6 e 7 dígitos (no cadastro **e** no login).
- Tamanho de texto: o máximo aceito e um a mais. Ex.: nome do usuário 255/256; nome do medicamento 200/201.
- Quantidade em lista: vazia, 1, máximo e máximo+1. Ex.: princípios ativos 0, 1, 30, 31.
- Precisão numérica: maior parte inteira e maior número de casas aceitos, e um a mais em cada. Ex.: dosagem com 12/13 dígitos inteiros e 6/7 casas.
- Limite que existe só no código (sem história): testar mesmo assim, citar a fonte do oráculo ("código, a confirmar") e levar a dúvida ao PO.
- Onde: as combinações ficam na API; na UI, só o limite que a tela trata (campo bloqueado, contador, mensagem).
- Não cabe quando não há ordem nem tamanho (ex.: perfil ADMIN/USER): aí é partição.
- Registrar no checklist quais lados foram cobertos; um lado sem teste é lacuna declarada.

## Regras gerais
- Todo caso positivo importante tem o negativo de maior risco. Não combine dois inválidos no mesmo caso.
- Não multiplique matriz completa na UI: combinações na API, um fluxo representativo na UI.
- Testes unitários pertencem ao repositório do backend/frontend: reporte lacunas, não as compense com E2E.
