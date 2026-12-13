// Monta uma árvore Clinix descartável (repositorio/ com repositórios Git e pessoal/) e executa
// um hook com a entrada JSON do Claude Code. Nada toca os repositórios reais.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOOKS_DIR = join(dirname(fileURLToPath(import.meta.url)), '..');

function gitRepo(path, branch) {
  mkdirSync(path, { recursive: true });
  const git = (...args) => execFileSync('git', ['-C', path, ...args], { stdio: 'ignore' });
  git('init', '-q', '-b', 'develop');
  git(
    '-c',
    'user.name=hook-test',
    '-c',
    'user.email=hook-test@example.invalid',
    'commit',
    '-q',
    '--allow-empty',
    '-m',
    'init',
  );
  if (branch !== 'develop') git('switch', '-q', '-c', branch);
}

export function createClinixTree() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'clinix-hooks-')));
  const repos = join(root, 'repositorio');
  const tree = {
    root,
    qa: join(repos, 'clinix-qa'),
    qaOnDevelop: join(repos, 'qa-on-develop'),
    backend: join(repos, 'clinix-backend'),
    frontend: join(repos, 'clinix-frontend'),
    personal: join(root, 'pessoal'),
    scratch: join(root, 'scratch'),
  };
  gitRepo(tree.qa, 'chore/work');
  gitRepo(tree.qaOnDevelop, 'develop');
  gitRepo(tree.backend, 'feat/SCRUM-1');
  gitRepo(tree.frontend, 'feat/SCRUM-2');
  mkdirSync(join(tree.backend, 'src'), { recursive: true });
  mkdirSync(join(tree.frontend, 'src'), { recursive: true });
  mkdirSync(tree.personal, { recursive: true });
  mkdirSync(join(tree.scratch, 'clinix-backend', 'src'), { recursive: true });
  writeFileSync(join(tree.personal, 'notas.txt'), 'sintético\n');
  return { ...tree, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}

export function runHook(hook, input, root) {
  const result = spawnSync(process.execPath, [join(HOOKS_DIR, hook)], {
    input: JSON.stringify({ hook_event_name: 'PreToolUse', ...input }),
    encoding: 'utf8',
    env: { ...process.env, CLINIX_ROOT: root },
  });
  const decision = result.stdout ? JSON.parse(result.stdout) : null;
  return {
    status: result.status,
    stderr: result.stderr,
    permission: decision?.hookSpecificOutput?.permissionDecision ?? null,
  };
}
