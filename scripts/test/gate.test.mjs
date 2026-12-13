import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collect, decide } from '../lib/gate.mjs';

// Monta o relatório JSON do Playwright só com o que o gate lê.
const spec = (title, status, { defect, errors = [] } = {}) => ({
  title,
  tests: [
    {
      projectName: 'api',
      status,
      annotations: defect ? [{ type: 'defect', description: defect }] : [],
      results: [{ errors }],
    },
  ],
});
const reportOf = (...specs) => [{ title: 'arquivo.spec.ts', specs }];
const assertion = [{ message: 'Error: expect(received).toBe(expected)' }];
const gateOf = (...specs) => decide(collect(reportOf(...specs)));

test('deve ficar verde quando todos os testes passam', () => {
  const gate = gateOf(spec('a', 'expected'), spec('b', 'expected'));

  assert.equal(gate.pass, true);
  assert.deepEqual(gate.reasons, []);
});

test('deve ficar verde e listar o defeito quando só falha teste marcado como defeito conhecido', () => {
  const gate = gateOf(
    spec('a', 'expected'),
    spec('b', 'unexpected', { defect: 'Jira SCRUM-49', errors: assertion }),
  );

  assert.equal(gate.pass, true);
  assert.deepEqual(
    gate.knownFailures.map((t) => t.defect),
    ['Jira SCRUM-49'],
  );
});

test('deve ficar vermelho quando falha um teste sem marcação de defeito', () => {
  const gate = gateOf(
    spec('a', 'unexpected', { errors: assertion }),
    spec('b', 'unexpected', { defect: 'Jira SCRUM-49', errors: assertion }),
  );

  assert.equal(gate.pass, false);
  assert.deepEqual(
    gate.newFailures.map((t) => t.name),
    ['a'],
  );
  assert.match(gate.reasons.join(), /1 falha\(s\) nova\(s\)/);
});

test('deve ficar vermelho quando um teste marcado como defeito passa', () => {
  const gate = gateOf(spec('a', 'expected', { defect: 'Jira SCRUM-43' }));

  assert.equal(gate.pass, false);
  assert.deepEqual(
    gate.fixedDefects.map((t) => t.defect),
    ['Jira SCRUM-43'],
  );
  assert.match(gate.reasons.join(), /remover a marcação/);
});

test('deve ficar vermelho quando nenhum teste executou', () => {
  const gate = gateOf(spec('a', 'skipped'));

  assert.equal(gate.pass, false);
  assert.match(gate.reasons.join(), /nenhum teste executou/);
});

test('deve contar erro de ambiente sem marcação como falha nova', () => {
  const gate = gateOf(spec('a', 'unexpected', { errors: [{ message: 'connect ECONNREFUSED' }] }));

  assert.equal(gate.pass, false);
  assert.equal(gate.newFailures[0].result, 'error');
});

test('deve listar como flaky, sem mudar o gate, o teste que passou só na nova tentativa', () => {
  const gate = gateOf(spec('a', 'flaky'), spec('b', 'flaky', { defect: 'Jira SCRUM-49' }));

  assert.equal(gate.pass, true);
  assert.deepEqual(
    gate.flaky.map((t) => t.name),
    ['a', 'b'],
  );
  assert.deepEqual(gate.fixedDefects, []);
});
