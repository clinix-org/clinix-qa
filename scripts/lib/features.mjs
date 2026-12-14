// Regras dos checklists de docs/features/ (knowledge/test-documentation.md).
// Lógica pura: recebe o texto e devolve a lista de problemas; o CLI fica em check-features.mjs.

/** Lista fechada da coluna Técnica (knowledge/test-design-techniques.md). */
export const TECHNIQUES = [
  'Partição',
  'Valor limite',
  'Tabela de decisão',
  'Transição de estados',
  'Pairwise',
  'Metamórfico',
  'Error guessing',
  'Caixa-branca',
  'Contrato',
];

/** Checklists anteriores a 2026-12-13, ainda sem a linha "Coberto no backend". */
export const LEGACY_WITHOUT_BACKEND_LINE = new Set([
  'login.md',
  'medications.md',
  'medications-edit.md',
  'medications-pagination.md',
  'users.md',
]);

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const TECHNIQUE = new RegExp(`^(?:${TECHNIQUES.map(escape).join('|')})(?: \\([^()]+\\))?$`);

/** Um rótulo da coluna Técnica: técnicas da lista, unidas por " + ", com qualificador opcional. */
export function isValidTechnique(label) {
  const parts = label.split(' + ');
  return parts.length > 0 && parts.every((part) => TECHNIQUE.test(part));
}

const cells = (line) =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((c) => c.trim());

/** Problemas de um checklist; lista vazia = válido. */
export function checkFeature(name, text) {
  const problems = [];
  const lines = text.split('\n');
  const header = lines.find((l) => l.startsWith('Risco:'));
  if (!header) {
    problems.push('falta a linha de cabeçalho "Risco: … | Base: … | Oráculo: … | Técnicas: …"');
  } else {
    if (!/^Risco: (Alto|Médio|Baixo)\b/.test(header)) {
      problems.push('o cabeçalho deve começar com "Risco: Alto", "Risco: Médio" ou "Risco: Baixo"');
    }
    for (const field of ['Base:', 'Oráculo:', 'Técnicas:']) {
      if (!header.includes(`| ${field}`)) problems.push(`falta "${field}" no cabeçalho`);
    }
  }
  if (
    !LEGACY_WITHOUT_BACKEND_LINE.has(name) &&
    !lines.some((l) => l.startsWith('Coberto no backend:'))
  ) {
    problems.push('falta a linha "Coberto no backend: <classe — o que cobre> | nenhum"');
  }

  let columns = null;
  lines.forEach((line, index) => {
    if (!line.startsWith('|')) {
      columns = null;
      return;
    }
    const row = cells(line);
    if (row.some((c) => c.startsWith('Comportamento esperado'))) {
      columns = row;
      if (!row.includes('Técnica'))
        problems.push(`linha ${index + 1}: tabela de casos sem a coluna "Técnica"`);
      return;
    }
    if (!columns || /^\|\s*-/.test(line)) return;
    const position = columns.indexOf('Técnica');
    if (position === -1) return;
    const label = row[position] ?? '';
    if (!isValidTechnique(label)) {
      problems.push(`linha ${index + 1}: técnica "${label}" fora da lista fechada`);
    }
  });
  return problems;
}
