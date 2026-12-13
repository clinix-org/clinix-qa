import assert from 'node:assert/strict';
import { symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { createClinixTree, runHook } from './helpers.mjs';

const BLOCKED = 2;
const ALLOWED = 0;
let tree;

before(() => {
  tree = createClinixTree();
  symlinkSync(join(tree.backend, 'src'), join(tree.scratch, 'link-para-src'));
});
after(() => tree.cleanup());

const call = (tool_name, tool_input, cwd = tree.qa) =>
  runHook('guard-files.mjs', { tool_name, tool_input, cwd }, tree.root);

describe('trava de arquivos — bloqueia', () => {
  const cases = [
    ['Edit em src/ do backend', () => ['Edit', { file_path: join(tree.backend, 'src/App.java') }]],
    ['Write em src/ do frontend', () => ['Write', { file_path: join(tree.frontend, 'src/x.ts') }]],
    [
      'Write relativo em src/ do backend',
      () => ['Write', { file_path: '../clinix-backend/src/A.java' }],
    ],
    [
      'Edit em src/ do backend por link simbólico',
      () => ['Edit', { file_path: join(tree.scratch, 'link-para-src', 'A.java') }],
    ],
    ['Edit em pessoal/', () => ['Edit', { file_path: join(tree.personal, 'notas.txt') }]],
    ['Write em pessoal/', () => ['Write', { file_path: join(tree.personal, 'novo.md') }]],
    ['Read do .env do clinix-qa', () => ['Read', { file_path: join(tree.qa, '.env') }]],
    [
      'Read do .env.local do frontend',
      () => ['Read', { file_path: join(tree.frontend, '.env.local') }],
    ],
    ['Write de .env', () => ['Write', { file_path: join(tree.qa, '.env') }]],
    ['Grep apontado para .env', () => ['Grep', { pattern: 'SENHA', path: join(tree.qa, '.env') }]],
    ['Grep filtrando .env', () => ['Grep', { pattern: 'SENHA', glob: '**/.env*' }]],
  ];
  for (const [name, build] of cases) {
    test(`deve bloquear ${name}`, () => {
      const [tool, input] = build();
      const result = call(tool, input);
      assert.equal(result.status, BLOCKED, `${tool} ${JSON.stringify(input)}`);
      assert.match(result.stderr, /BLOQUEADO pelo hook do clinix-qa/);
    });
  }
});

describe('trava de arquivos — pede confirmação', () => {
  test('deve pedir confirmação quando o agente lê arquivo em pessoal/', () => {
    const result = call('Read', { file_path: join(tree.personal, 'notas.txt') });
    assert.equal(result.status, ALLOWED);
    assert.equal(result.permission, 'ask');
  });
});

describe('trava de arquivos — permite', () => {
  const cases = [
    ['Edit de teste no clinix-qa', () => ['Edit', { file_path: join(tree.qa, 'tests/a.spec.ts') }]],
    ['Read do .env.example', () => ['Read', { file_path: join(tree.qa, '.env.example') }]],
    [
      'Read do .env.local do backend',
      () => ['Read', { file_path: join(tree.backend, '.env.local') }],
    ],
    [
      'Edit do .env.local do backend',
      () => ['Edit', { file_path: join(tree.backend, '.env.local') }],
    ],
    ['Read de src/ do backend', () => ['Read', { file_path: join(tree.backend, 'src/App.java') }]],
    [
      'Edit do Dockerfile do backend',
      () => ['Edit', { file_path: join(tree.backend, 'Dockerfile') }],
    ],
    [
      'Edit na cópia temporária do backend',
      () => ['Edit', { file_path: join(tree.scratch, 'clinix-backend/src/App.java') }],
    ],
    ['Grep comum', () => ['Grep', { pattern: 'test', path: tree.qa }]],
  ];
  for (const [name, build] of cases) {
    test(`deve permitir ${name}`, () => {
      const [tool, input] = build();
      const result = call(tool, input);
      assert.equal(result.status, ALLOWED, `${tool} ${JSON.stringify(input)}\n${result.stderr}`);
      assert.equal(result.permission, null);
    });
  }
});
