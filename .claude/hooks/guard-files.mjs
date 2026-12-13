#!/usr/bin/env node
// Hook PreToolUse (Edit, Write, MultiEdit, NotebookEdit, Read, Grep, Glob).
// - Bloqueia escrita em clinix-backend/src, clinix-frontend/src e na pasta pessoal/.
// - Bloqueia leitura e escrita de arquivos .env reais. Exceções (CLAUDE.md, regra 5):
//   .env.example e o .env.local do clinix-backend.
// - Leitura dentro de pessoal/ pede confirmação ao responsável.
// Caminhos são comparados depois de resolver links simbólicos.
import { realpathSync } from 'node:fs';
import { basename, dirname, isAbsolute, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { allow, ask, deny, readHookInput } from './lib/hook-io.mjs';

// .claude/hooks → .claude → clinix-qa → repositorio → raiz do Clinix
const CLINIX_ROOT =
  process.env.CLINIX_ROOT ?? resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');

const WRITE_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const READ_TOOLS = new Set(['Read', 'Grep', 'Glob']);

// Resolve links simbólicos do maior prefixo existente (o arquivo pode ainda não existir).
function canonical(path) {
  let current = path;
  const rest = [];
  for (;;) {
    try {
      return resolve(realpathSync(current), ...rest);
    } catch {
      const parent = dirname(current);
      if (parent === current) return path;
      rest.unshift(basename(current));
      current = parent;
    }
  }
}

const root = canonical(resolve(CLINIX_ROOT));
const PERSONAL = resolve(root, 'pessoal');
const PRODUCT_SRC = ['clinix-backend', 'clinix-frontend'].map((repo) =>
  resolve(root, 'repositorio', repo, 'src'),
);
const BACKEND_ENV_LOCAL = resolve(root, 'repositorio', 'clinix-backend', '.env.local');

const isInside = (path, dir) => path === dir || path.startsWith(dir + sep);

function isRealEnv(path) {
  const name = basename(path);
  if (!/^\.env(\..+)?$/.test(name) || name === '.env.example') return false;
  return path !== BACKEND_ENV_LOCAL;
}

const input = await readHookInput();
const tool = input.tool_name ?? '';
const params = input.tool_input ?? {};
const cwd = input.cwd ?? process.cwd();
const target = params.file_path ?? params.notebook_path ?? params.path;

if (WRITE_TOOLS.has(tool) || READ_TOOLS.has(tool)) {
  if (tool === 'Grep' && /(^|[\\/{,*])\.env(?!\.example)/.test(params.glob ?? '')) {
    deny('busca em arquivos .env reais (CLAUDE.md, regra 5).');
  }
  if (target) {
    const path = canonical(isAbsolute(target) ? target : resolve(cwd, target));
    if (WRITE_TOOLS.has(tool)) {
      if (PRODUCT_SRC.some((dir) => isInside(path, dir))) {
        deny(`src/ de backend/frontend é somente leitura (CLAUDE.md, regra 2): ${path}`);
      }
      if (isInside(path, PERSONAL)) {
        deny(`pessoal/ não é editada pelo agente: ${path}`);
      }
    }
    if (isRealEnv(path)) {
      deny(`arquivo .env real não pode ser aberto nem alterado (CLAUDE.md, regra 5): ${path}`);
    }
    if (READ_TOOLS.has(tool) && isInside(path, PERSONAL)) {
      ask(`Leitura em pessoal/ só com pedido explícito do responsável: ${path}`);
    }
  }
}
allow();
