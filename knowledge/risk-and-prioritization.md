# Risk and prioritization

Risco = probabilidade × impacto, cada eixo de 1 a 3. Na dúvida entre dois valores, use o maior.

## Escalas
| Valor | Probabilidade (de a falha existir) | Impacto (se a falha chegar ao usuário) |
|---|---|---|
| 1 | Código estável, sem mudança na área; regra simples e clara | Cosmético ou texto; há contorno fácil; nada se perde |
| 2 | Mudança na área; regra com várias condições; integração entre telas ou serviços | Regra de negócio errada com contorno; dado recuperável; fluxo secundário parado |
| 3 | Código novo ou refatorado; regra ambígua ou sem oráculo; histórico de defeito na área; concorrência, escala numérica, locale/decimal | Autenticação/autorização; dado clínico errado ou perdido (dosagem, composição); auditoria/LGPD; fluxo crítico parado |

| Pontuação (P × I) | Nível |
|---|---|
| 6–9 | Alto |
| 3–4 | Médio |
| 1–2 | Baixo |

Impacto 3 com probabilidade 1 dá 3 (Médio), mas autorização e dado clínico são sempre tratados como **Alto** (decisão de projeto: o custo de errar não é simétrico).

## Mitigação por nível
| Nível | Técnica | Camada | Profundidade | Conduta |
|---|---|---|---|---|
| Alto | Tabela de decisão ou transição de estados + valor limite (3 pontos em números clínicos) + error guessing das heurísticas de `exploratory-testing.md` | API (regras e combinações) + UI (1 fluxo e o controle por perfil) + banco quando há auditoria | Positivo e negativo de cada regra; todas as transições válidas; sessão exploratória | Análise curta registrada no checklist da funcionalidade e implementação livre (`CLAUDE.md` §2). Parar e aguardar OK só se houver conflito entre história e código, critério ambíguo, dado real ou mudança fora do `clinix-qa` |
| Médio | Partição + valor limite (2 pontos) | API; UI só no caminho principal | Caminho principal e falhas relevantes | Automatizar |
| Baixo | Partição ou checklist manual | UI ou manual | Um caso ou nenhum | Checklist manual ou nenhum teste novo |

## High-risk analysis (até 10 linhas, no checklist `docs/features/<feature>.md`)
Funcionalidade · test basis · oráculo · P × I (com o motivo de cada eixo) · o que pode dar errado · cobertura existente (incluindo "Coberto no backend") · técnica · casos mínimos · onde roda · dúvida para decidir.

## Create a test only if
- [ ] protege contra uma falha que importa e ninguém mais detecta;
- [ ] não dá para detectar em nível mais baixo (matriz de deduplicação em `test-design-techniques.md`);
- [ ] o custo de manter é menor que o da falha.

Automatizar quando se repete (heurística: 5 ou mais execuções). Cobertura é medida por **riscos e regras cobertos**, não por quantidade de testes nem por percentual de linhas.
**BLOQUEADO**: falha em `@critical`, defeito Alto aberto, ou risco Alto sem verificação. Aceitar risco é decisão do responsável, não do agente.

## Risco residual aceito
Todo risco que fica sem verificação por decisão (e não por esquecimento) entra no registro de `docs/test-plan.md` (seção "Risco residual aceito"), com: risco, motivo, quem aceitou e a condição de revisão. O agente propõe a linha; quem aceita é o responsável. Risco sem linha no registro é lacuna, não aceitação.
