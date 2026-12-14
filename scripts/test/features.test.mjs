import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkFeature, isValidTechnique } from '../lib/features.mjs';

const valid = [
  '# Exemplo — SCRUM-99',
  'Risco: Alto (P3 × I3) | Base: SCRUM-99 | Oráculo: critérios | Técnicas: partição',
  'Coberto no backend: nenhum',
  '',
  '| OK | Comportamento esperado | Técnica | Onde | Suíte/CI |',
  '|---|---|---|---|---|',
  '| [x] | Deve recusar quando falta o nome | Partição | API | regression/noturno |',
  '| [x] | Deve aceitar 200 e recusar 201 | Valor limite (3 pontos) | API | regression/noturno |',
  '| [x] | Deve recusar sem token | Tabela de decisão + Error guessing (segurança) | API | regression/noturno |',
].join('\n');

test('deve aceitar o checklist quando cabeçalho, linha do backend e técnicas seguem o padrão', () => {
  assert.deepEqual(checkFeature('novo.md', valid), []);
});

test('deve apontar a técnica quando o rótulo está fora da lista fechada', () => {
  const problems = checkFeature('novo.md', valid.replace('| Partição |', '| Estados |'));

  assert.deepEqual(problems, ['linha 7: técnica "Estados" fora da lista fechada']);
});

test('deve apontar o campo quando falta Oráculo no cabeçalho', () => {
  const problems = checkFeature('novo.md', valid.replace(' | Oráculo: critérios', ''));

  assert.deepEqual(problems, ['falta "Oráculo:" no cabeçalho']);
});

test('deve exigir a linha do backend quando o checklist não é anterior a 2026-12-13', () => {
  const text = valid.replace('Coberto no backend: nenhum\n', '');

  assert.deepEqual(checkFeature('novo.md', text), [
    'falta a linha "Coberto no backend: <classe — o que cobre> | nenhum"',
  ]);
  assert.deepEqual(checkFeature('login.md', text), []);
});

test('deve apontar a tabela de casos quando falta a coluna Técnica', () => {
  const text = valid
    .replace('| Técnica | Onde |', '| Onde |')
    .replace('|---|---|---|---|---|', '|---|---|---|---|');

  assert.match(checkFeature('novo.md', text).join(), /sem a coluna "Técnica"/);
});

test('deve validar rótulos combinados e qualificados quando usam só técnicas da lista', () => {
  assert.equal(isValidTechnique('Partição + Valor limite'), true);
  assert.equal(isValidTechnique('Error guessing (estados)'), true);
  assert.equal(isValidTechnique('Partição e limite'), false);
  assert.equal(isValidTechnique(''), false);
});
