// Roda os testes de desempenho (k6) na imagem Docker fixada, contra a API local.
//   npm run perf -- auth/login smoke
//   npm run perf -- journeys/collaborator load      (PERF_VUS=50 npm run perf -- ... para mudar a carga)
//   npm run perf -- all                             (smoke de todos os scripts)
//   npm run perf -- cleanup                         (apaga sobras [K6] de execução interrompida)
// Lê o .env do clinix-qa (npm run env:init). Resultado: tabela na saída e JSON em performance/results/.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { cpus, totalmem } from 'node:os';
import { resolve } from 'node:path';
import { assertLocal, dockerArgs, PERF_IMAGE, listScenarios, parseArgs } from './lib/perf.mjs';

const root = resolve(import.meta.dirname, '..');
const perfDir = resolve(root, 'performance');
const resultsDir = resolve(perfDir, 'results');

function gitSha(dir) {
  try {
    const sha = execFileSync('git', ['-C', dir, 'rev-parse', '--short', 'HEAD'], {
      encoding: 'utf8',
    }).trim();
    const branch = execFileSync('git', ['-C', dir, 'branch', '--show-current'], {
      encoding: 'utf8',
    }).trim();
    return branch ? `${branch} @ ${sha}` : sha;
  } catch {
    return '';
  }
}

try {
  if (existsSync(resolve(root, '.env'))) process.loadEnvFile(resolve(root, '.env'));
  assertLocal(process.env);
  const { scripts, profile } = parseArgs(process.argv.slice(2), listScenarios(perfDir));
  mkdirSync(resultsDir, { recursive: true });

  const backendDir = resolve(root, '..', 'clinix-backend');
  const env = {
    ...process.env,
    PERF_PROFILE: profile,
    PERF_QA_SHA: gitSha(root),
    PERF_BACKEND_SHA:
      process.env.PERF_BACKEND_SHA || (existsSync(backendDir) ? gitSha(backendDir) : ''),
    PERF_MACHINE: `${cpus().length} CPU ${cpus()[0]?.model.trim() ?? ''}, ${Math.round(totalmem() / 2 ** 30)} GB`,
    PERF_IMAGE,
    PERF_RESULTS_DIR: '/results',
  };

  let failed = 0;
  for (const script of scripts) {
    console.log(`\n▶ k6 ${script} (${profile})`);
    const args = dockerArgs({
      script,
      perfDir,
      resultsDir,
      uid: process.getuid?.(),
      gid: process.getgid?.(),
    });
    const { status } = spawnSync('docker', args, { stdio: 'inherit', env });
    if (status !== 0) {
      failed++;
      // 99 = alguma meta (threshold) estourou; outros códigos = erro do script ou do ambiente.
      console.error(
        `✖ ${script}: k6 terminou com código ${status}${status === 99 ? ' (meta estourada)' : ''}.`,
      );
    }
  }
  process.exitCode = failed ? 1 : 0;
} catch (error) {
  console.error(`✖ ${error.message}`);
  process.exitCode = 2;
}
