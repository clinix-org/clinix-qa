// Classificação dos resultados do Playwright e decisão do gate da execução (docs/test-plan.md).
// Lógica pura, testada em scripts/test/gate.test.mjs; o CLI fica em scripts/results.mjs.

/** passed | failed (asserção reprovada) | error (ambiente, massa ou código) | blocked (não executou). */
export function classify(test) {
  if (test.status === 'skipped') return 'blocked';
  if (test.status !== 'unexpected') return 'passed';
  const last = test.results.at(-1);
  const messages = (last?.errors ?? []).map((e) => e.message ?? '').join('\n');
  // Verificação reprovada cita expect(); o resto é falha de ambiente, massa ou código.
  return messages.replace(/\u001b\[[0-9;]*m/g, '').includes('expect(') ? 'failed' : 'error';
}

/** Achata as suítes do relatório JSON em uma lista de testes. */
export function collect(suites, path = []) {
  return suites.flatMap((suite) => [
    ...(suite.specs ?? []).flatMap((spec) =>
      spec.tests.map((t) => ({
        project: t.projectName,
        result: classify(t),
        // Passou só na nova tentativa: flaky, defeito a investigar (não muda o gate).
        flaky: t.status === 'flaky',
        title: [...path, spec.title].join(' › '),
        name: spec.title,
        // annotation { type: 'defect' }: falha já registrada como defeito aberto no Jira.
        defect: (t.annotations ?? []).find((a) => a.type === 'defect')?.description ?? null,
      })),
    ),
    ...(suite.suites ?? []).flatMap((child) => collect([child], [...path, child.title])),
  ]);
}

const failing = (t) => t.result === 'failed' || t.result === 'error';

/**
 * Gate (sem test.fail()):
 * - vermelho: alguma falha NOVA (sem marcação de defeito), algum teste marcado como defeito
 *   que passou (corrigido: a marcação deve sair) ou nenhum teste executado;
 * - verde: o resto, inclusive defeitos conhecidos falhando (continuam visíveis no relatório).
 */
export function decide(tests) {
  const newFailures = tests.filter((t) => failing(t) && !t.defect);
  const knownFailures = tests.filter((t) => failing(t) && t.defect);
  // Flaky não prova a correção: fica na lista de flaky, não na de marcação a remover.
  const fixedDefects = tests.filter((t) => t.defect && t.result === 'passed' && !t.flaky);
  const flaky = tests.filter((t) => t.flaky);
  const executed = tests.filter((t) => t.result !== 'blocked');
  const reasons = [];
  if (!executed.length) reasons.push('nenhum teste executou');
  if (newFailures.length) reasons.push(`${newFailures.length} falha(s) nova(s)`);
  if (fixedDefects.length) {
    reasons.push(
      `${fixedDefects.length} teste(s) marcado(s) como defeito passaram (remover a marcação)`,
    );
  }
  return { pass: reasons.length === 0, reasons, newFailures, knownFailures, fixedDefects, flaky };
}
