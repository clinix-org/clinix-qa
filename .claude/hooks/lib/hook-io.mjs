// Entrada e saída comuns aos hooks PreToolUse do Claude Code.
// Bloqueio: código 2 e motivo no stderr (o Claude Code mostra o motivo ao agente).
// Confirmação: JSON com permissionDecision "ask" no stdout (o responsável decide).

export async function readHookInput() {
  let data = '';
  for await (const chunk of process.stdin) data += chunk;
  return JSON.parse(data || '{}');
}

export function deny(reason) {
  process.stderr.write(`BLOQUEADO pelo hook do clinix-qa: ${reason}\n`);
  process.exit(2);
}

export function ask(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'ask',
        permissionDecisionReason: reason,
      },
    }),
  );
  process.exit(0);
}

export function allow() {
  process.exit(0);
}
