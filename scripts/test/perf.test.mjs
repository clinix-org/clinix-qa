import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  assertLocal,
  dockerArgs,
  listScenarios,
  parseArgs,
  PASSTHROUGH,
  PERF_IMAGE,
} from '../lib/perf.mjs';

const scenarios = ['auth/login', 'medications/search'];
const localEnv = { API_URL: 'http://localhost:8090', QA_LOCAL_DB_CONFIRMED: 'true' };

test('deve recusar a carga quando a API_URL não aponta para localhost', () => {
  assert.throws(() => assertLocal({ ...localEnv, API_URL: 'https://exemplo.com.br' }), /localhost/);
});

test('deve recusar a carga quando o banco local não foi confirmado', () => {
  assert.throws(
    () => assertLocal({ ...localEnv, QA_LOCAL_DB_CONFIRMED: 'false' }),
    /QA_LOCAL_DB_CONFIRMED/,
  );
});

test('deve aceitar a carga quando a API é local e o banco foi confirmado', () => {
  assert.doesNotThrow(() => assertLocal(localEnv));
});

test('deve repassar credenciais só pelo nome quando monta o docker run', () => {
  const args = dockerArgs({
    script: 'auth/login',
    perfDir: '/p',
    resultsDir: '/p/results',
    uid: 1000,
    gid: 1000,
  });

  assert.ok(args.includes('QA_ADMIN_PASSWORD'));
  assert.ok(args.every((a) => !a.startsWith('QA_ADMIN_PASSWORD=')));
  assert.ok(args.includes(PERF_IMAGE));
  assert.match(PERF_IMAGE, /@sha256:[0-9a-f]{64}$/);
  assert.equal(args.at(-1), '/scripts/auth/login.js');
});

test('deve rodar o smoke de todos os scripts quando o alvo é all', () => {
  assert.deepEqual(parseArgs(['all'], scenarios), { scripts: scenarios, profile: 'smoke' });
});

test('deve recusar all quando o perfil não é smoke', () => {
  assert.throws(() => parseArgs(['all', 'load'], scenarios), /só roda o perfil smoke/);
});

test('deve recusar o script quando ele não existe em performance/', () => {
  assert.throws(() => parseArgs(['auth/logout', 'smoke'], scenarios), /Script desconhecido/);
});

test('deve aceitar o caminho com performance/ e .js quando o script existe', () => {
  assert.deepEqual(parseArgs(['performance/auth/login.js', 'stress'], scenarios), {
    scripts: ['auth/login'],
    profile: 'stress',
  });
});

test('deve listar só os cenários quando a pasta tem lib/ e a limpeza', () => {
  const dir = mkdtempSync(join(tmpdir(), 'perf-'));
  try {
    for (const f of ['lib/api.js', 'auth/login.js', 'cleanup.js', 'README.md']) {
      mkdirSync(join(dir, f, '..'), { recursive: true });
      writeFileSync(join(dir, f), '');
    }
    assert.deepEqual(listScenarios(dir), ['auth/login']);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('deve evitar o prefixo K6_ quando repassa variáveis próprias ao container', () => {
  // O k6 trata K6_VUS, K6_DURATION etc. como opções dele, que substituem os cenários do script.
  assert.deepEqual(
    PASSTHROUGH.filter((name) => name.startsWith('K6_')),
    [],
  );
});
