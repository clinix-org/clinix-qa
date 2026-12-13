// Varredura local de segredos com o MESMO gitleaks da CI: a imagem (fixada por digest) é lida do
// passo "Procurar segredos" de .github/workflows/quality.yml, então as duas nunca divergem.
// Modo `git`: analisa o histórico de commits do repositório, como na CI (não lê a árvore de
// trabalho, por isso o .env local, que é ignorado pelo Git, não entra).
// Uso: npm run check:secrets
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const WORKFLOW = '.github/workflows/quality.yml';
const images = readFileSync(WORKFLOW, 'utf8').match(
  /ghcr\.io\/gitleaks\/gitleaks@sha256:[0-9a-f]{64}/g,
);
if (images?.length !== 1) {
  console.error(`Esperava exatamente uma imagem do gitleaks fixada por digest em ${WORKFLOW}.`);
  process.exit(1);
}

if (spawnSync('docker', ['info'], { stdio: 'ignore' }).status !== 0) {
  console.error(
    'check:secrets NÃO rodou: o Docker não está disponível (instale ou inicie o Docker).\n' +
      'A varredura de segredos faz parte da Definition of Done: não faça push sem ela.',
  );
  process.exit(1);
}

const result = spawnSync(
  'docker',
  [
    'run',
    '--rm',
    '-v',
    `${process.cwd()}:/repo:ro`,
    images[0],
    'git',
    '/repo',
    '--redact',
    '--no-banner',
  ],
  { stdio: 'inherit' },
);
if (result.status !== 0) {
  console.error(
    'gitleaks reprovou (possível segredo, valores mascarados) ou não conseguiu rodar. Pare e avise o responsável.',
  );
}
process.exit(result.status ?? 1);
