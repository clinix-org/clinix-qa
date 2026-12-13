import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { createClinixTree, runHook } from './helpers.mjs';

const BLOCKED = 2;
const ALLOWED = 0;
let tree;

before(() => {
  tree = createClinixTree();
});
after(() => tree.cleanup());

const bash = (command, cwd = tree.qa) =>
  runHook('guard-git.mjs', { tool_name: 'Bash', tool_input: { command }, cwd }, tree.root);

describe('trava de Git — bloqueia', () => {
  const cases = [
    ['commit no backend via cd', () => 'cd ../clinix-backend && git commit -m "x"'],
    ['commit no frontend via -C', () => 'git -C ../clinix-frontend commit -am x'],
    [
      'push no backend por caminho absoluto',
      () => `git -C ${tree.backend} push origin feat/SCRUM-1`,
    ],
    [
      'commit no backend dentro de bash -c',
      () => 'bash -c "cd ../clinix-backend && git commit -m x"',
    ],
    ['commit com --git-dir do frontend', () => 'git --git-dir=../clinix-frontend/.git commit -m x'],
    ['commit depois de trocar para develop', () => 'git switch develop && git commit -m x'],
    [
      'commit por heredoc depois de trocar para main',
      () => 'git checkout main && git commit -F - <<\'EOF\'\nmensagem com "aspas"\nEOF',
    ],
    ['push para develop', () => 'git push origin develop'],
    ['push HEAD:main', () => 'git push origin HEAD:main'],
    ['push renomeando para results', () => 'git push origin chore/work:results'],
    ['push refs/heads/develop', () => 'git push origin HEAD:refs/heads/develop'],
    ['exclusão de develop por refspec vazio', () => 'git push origin :develop'],
    ['exclusão de main com --delete', () => 'git push origin --delete main'],
    ['push --force', () => 'git push --force origin chore/work'],
    ['push -f', () => 'git push -f origin chore/work'],
    ['push -uf', () => 'git push -uf origin chore/work'],
    ['push +refspec', () => 'git push origin +chore/work'],
    ['push --force-with-lease', () => 'git push --force-with-lease origin chore/work'],
    ['push --all', () => 'git push --all origin'],
    ['push --mirror', () => 'git push --mirror origin'],
    ['push --no-verify', () => 'git push --no-verify origin chore/work'],
    ['commit --no-verify', () => 'git commit --no-verify -m x'],
    ['commit -nm', () => 'git commit -nm x'],
    ['commit com core.hooksPath desligado', () => 'git -c core.hooksPath=/dev/null commit -m x'],
    ['push com variável na frente', () => 'FOO=1 git push origin develop'],
    ['push por sudo', () => 'sudo git push origin main'],
  ];
  for (const [name, command] of cases) {
    test(`deve bloquear quando ${name}`, () => {
      const result = bash(command());
      assert.equal(result.status, BLOCKED, `esperava bloqueio: ${command()}`);
      assert.match(result.stderr, /BLOQUEADO pelo hook do clinix-qa/);
    });
  }

  test('deve bloquear commit quando a branch atual é develop', () => {
    assert.equal(bash('git commit -m x', tree.qaOnDevelop).status, BLOCKED);
  });

  test('deve bloquear push sem refspec quando a branch atual é develop', () => {
    assert.equal(bash('git push', tree.qaOnDevelop).status, BLOCKED);
    assert.equal(bash('git push -u origin HEAD', tree.qaOnDevelop).status, BLOCKED);
  });
});

describe('trava de Git — permite', () => {
  const cases = [
    ['commit na branch de trabalho', 'git commit -m "test(api): valida limite"'],
    [
      'commit cujo texto cita -f e --force',
      'git commit -m "docs: explica -f e --force em develop"',
    ],
    [
      'commit com mensagem em heredoc que cita push --force',
      'git commit -m "$(cat <<\'EOF\'\ndocs: nunca use git push --force em develop\n\nCo-Authored-By: x\nEOF\n)"',
    ],
    [
      'commit com heredoc direto cujo corpo cita push para develop',
      "git commit -F - <<'EOF'\ndocs: nunca rode isto && git push origin develop\nEOF",
    ],
    ['commit com mensagem "-n"', 'git commit -m "-n"'],
    ['commit -uno', 'git commit -uno -m x'],
    [
      'commit com a branch conferida no mesmo comando',
      'test "$(git branch --show-current)" = chore/work && git commit -m x',
    ],
    ['push da branch de trabalho', 'git push -u origin chore/work'],
    ['push de HEAD na branch de trabalho', 'git push origin HEAD'],
    ['push sem refspec na branch de trabalho', 'git push 2>&1 | tail -5'],
    ['status do backend', 'git -C ../clinix-backend status'],
    ['fetch do backend', 'git -C ../clinix-backend fetch --prune'],
    ['pull --ff-only do frontend', 'cd ../clinix-frontend && git pull --ff-only'],
    ['switch no backend', 'git -C ../clinix-backend switch feat/SCRUM-3'],
    ['log e diff do frontend', 'git -C ../clinix-frontend log --oneline -5 && git diff develop'],
    ['texto que só cita git push', 'echo "git push origin develop"'],
    ['gate local seguido de status', 'npm run verify && git status'],
  ];
  for (const [name, command] of cases) {
    test(`deve permitir ${name}`, () => {
      const result = bash(command);
      assert.equal(result.status, ALLOWED, `esperava permitir: ${command}\n${result.stderr}`);
    });
  }
});
