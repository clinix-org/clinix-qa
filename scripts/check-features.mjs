// Confere os checklists de docs/features/ (cabeçalho, coluna Técnica e lista fechada).
// Uso: node scripts/check-features.mjs   (parte do npm run docs:check)
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkFeature, TECHNIQUES } from './lib/features.mjs';

const DIR = 'docs/features';
const files = readdirSync(DIR)
  .filter((f) => f.endsWith('.md'))
  .sort();
let failed = 0;

for (const file of files) {
  const problems = checkFeature(file, readFileSync(join(DIR, file), 'utf8'));
  for (const problem of problems) console.error(`${DIR}/${file}: ${problem}`);
  failed += problems.length;
}

if (failed) {
  console.error(
    `\n${failed} problema(s). Técnicas aceitas: ${TECHNIQUES.join(', ')} ` +
      '(combinadas com " + ", qualificador opcional entre parênteses).',
  );
  process.exit(1);
}
console.log(`${DIR}: ${files.length} checklists em dia.`);
