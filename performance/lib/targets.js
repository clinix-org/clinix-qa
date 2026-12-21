// Metas provisórias do QA (knowledge/performance-targets.md). Mudar um valor aqui exige mudar lá também.
// São p95 em milissegundos; a taxa de erro vale para todos os endpoints.

export const TARGETS = {
  login: 1000, // login: hash de senha (BCrypt) custa CPU
  read: 500, // leitura: lista, busca, detalhe, opções, sessão
  write: 800, // escrita: cadastro, edição e exclusão
};

export const MAX_ERROR_RATE = 0.01; // abaixo de 1% de respostas com erro
export const MIN_CHECK_RATE = 0.99; // ao menos 99% das verificações aprovadas
