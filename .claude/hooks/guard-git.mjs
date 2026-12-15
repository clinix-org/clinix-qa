#!/usr/bin/env node
// Hook PreToolUse (Bash): trava de Git do agente. Bloqueia `git commit` e `git push` quando:
// - o comando atua em clinix-backend ou clinix-frontend (somente leitura e sincronização);
// - a branch atual (ou a de destino do push) é develop, main ou results;
// - há --force, -f, +refspec, --no-verify (ou -n no commit), --all, --mirror ou
//   `-c core.hooksPath=...` (desliga o pre-commit).
// Leitura e sincronização (status, fetch, switch, pull --ff-only, log, diff) passam livres.
// Regra completa: knowledge/git-workflow.md.
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { basename, resolve } from 'node:path';
import { allow, deny, readHookInput } from './lib/hook-io.mjs';
import { splitCommand, unwrap } from './lib/shell.mjs';

const PROTECTED = new Set(['develop', 'main', 'results']);
const PRODUCT_REPOS = ['clinix-backend', 'clinix-frontend'];
const SHELLS = new Set(['bash', 'sh', 'zsh', 'dash']);
const COMMIT_ARG_LONG =
  /^--(message|file|reuse-message|reedit-message|template|author|date|fixup|squash|trailer|cleanup|pathspec-from-file)$/;
const PUSH_ARG_OPTS = new Set(['-o', '--push-option', '--receive-pack', '--exec', '--repo']);

function git(dir, args) {
  try {
    return execFileSync('git', ['-C', dir, ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 5000,
    }).trim();
  } catch {
    return null;
  }
}

const expandHome = (p) => (p === '~' || p.startsWith('~/') ? homedir() + p.slice(1) : p);
const mentionsProduct = (p) => PRODUCT_REPOS.some((r) => p.split(/[\\/]+/).includes(r));

function commitViolation(args) {
  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (a === '--') break;
    if (a === '--no-verify') return '--no-verify desliga o pre-commit';
    if (a === '--force') return '--force não é permitido';
    if (COMMIT_ARG_LONG.test(a)) {
      i += 1;
      continue;
    }
    if (/^-[A-Za-z]+$/.test(a)) {
      for (const ch of a.slice(1)) {
        if (ch === 'n') return '-n (--no-verify) desliga o pre-commit';
        if (ch === 'f') return '-f não é permitido';
        if ('mFCct'.includes(ch)) {
          if (a.endsWith(ch)) i += 1; // o valor vem na próxima palavra
          break;
        }
        if ('uS'.includes(ch)) break; // valor opcional colado (-uno, -Skey)
      }
    }
  }
  return null;
}

function pushViolation(args, current) {
  const positional = [];
  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (/^--(force|force-with-lease|force-if-includes)(=|$)/.test(a)) return `${a} não é permitido`;
    if (a === '--no-verify') return '--no-verify desliga as travas do push';
    if (a === '--all' || a === '--mirror' || a === '--branches') {
      return `${a} enviaria develop/main/results`;
    }
    if (PUSH_ARG_OPTS.has(a)) {
      i += 1;
      continue;
    }
    if (/^-[A-Za-z]+$/.test(a) && a.includes('f')) return `${a} contém -f (force)`;
    if (!a.startsWith('-')) positional.push(a);
  }
  const refspecs = positional.slice(1);
  if (refspecs.length === 0) {
    return current && PROTECTED.has(current) ? `push da branch protegida "${current}"` : null;
  }
  for (const spec of refspecs) {
    if (spec.startsWith('+')) return `refspec "${spec}" força o push`;
    const colon = spec.lastIndexOf(':');
    const src = colon === -1 ? spec : spec.slice(0, colon);
    let dst = colon === -1 ? spec : spec.slice(colon + 1);
    if (dst === 'HEAD' || (colon === -1 && src === 'HEAD')) dst = current ?? 'HEAD';
    dst = dst.replace(/^refs\/heads\//, '');
    if (PROTECTED.has(dst)) return `push para a branch protegida "${dst}"`;
  }
  return null;
}

function analyze(command, startDir, predicted) {
  let dir = startDir;
  for (const raw of splitCommand(command)) {
    const words = unwrap(raw);
    if (!words.length) continue;
    const head = basename(words[0]);

    if (head === 'cd' || head === 'pushd') {
      dir = resolve(dir, expandHome(words[1] ?? homedir()));
      continue;
    }
    if (SHELLS.has(head)) {
      const c = words.indexOf('-c');
      if (c !== -1 && words[c + 1]) analyze(words[c + 1], dir, predicted);
      continue;
    }
    if (head === 'eval') {
      analyze(words.slice(1).join(' '), dir, predicted);
      continue;
    }
    if (head !== 'git') continue;

    let gitDir = dir;
    const configs = [];
    const pathOpts = [];
    let i = 1;
    while (i < words.length && words[i].startsWith('-')) {
      const w = words[i];
      if (w === '-C') {
        gitDir = resolve(gitDir, expandHome(words[i + 1] ?? '.'));
        i += 2;
      } else if (w === '-c') {
        configs.push(words[i + 1] ?? '');
        i += 2;
      } else if (/^--(git-dir|work-tree)$/.test(w)) {
        pathOpts.push(words[i + 1] ?? '');
        i += 2;
      } else if (/^--(git-dir|work-tree)=/.test(w)) {
        pathOpts.push(w.slice(w.indexOf('=') + 1));
        i += 1;
      } else {
        i += 1;
      }
    }
    const sub = words[i];
    const args = words.slice(i + 1);

    if (sub === 'switch' || sub === 'checkout') {
      const name = args.find((a, k) => !a.startsWith('-') && args[k - 1] !== '--');
      if (name && !args.includes('--')) predicted.set(gitDir, name);
      continue;
    }
    if (sub !== 'commit' && sub !== 'push') continue;

    const top = git(gitDir, ['rev-parse', '--show-toplevel']);
    const repo = basename(top ?? gitDir);
    if (PRODUCT_REPOS.includes(repo) || [gitDir, ...pathOpts].some(mentionsProduct)) {
      deny(
        `git ${sub} em ${repo}: backend e frontend aceitam só leitura e sincronização ` +
          '(status, fetch, switch, pull --ff-only, log, diff). Ver knowledge/git-workflow.md.',
      );
    }
    if (configs.some((c) => /^core\.hookspath=/i.test(c))) {
      deny('`-c core.hooksPath` desliga o pre-commit versionado.');
    }
    const current = predicted.get(gitDir) ?? git(gitDir, ['symbolic-ref', '--short', '-q', 'HEAD']);
    if (sub === 'commit') {
      const problem = commitViolation(args);
      if (problem) deny(`git commit: ${problem}.`);
      if (current && PROTECTED.has(current)) {
        deny(`commit na branch protegida "${current}". Use uma branch de trabalho.`);
      }
    } else {
      const problem = pushViolation(args, current);
      if (problem) deny(`git push: ${problem}.`);
    }
  }
}

const input = await readHookInput();
const command = input.tool_input?.command ?? '';
try {
  analyze(command, input.cwd ?? process.cwd(), new Map());
} catch (error) {
  // Falha fechada: se não deu para analisar um comando que cita commit/push, bloqueia.
  if (/\bgit\b[\s\S]*\b(commit|push)\b/.test(command)) {
    deny(`não consegui analisar o comando (${error.message}); refaça em comandos simples.`);
  }
}
allow();
