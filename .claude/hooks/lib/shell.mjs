// Leitura simplificada de um comando de shell para os hooks.
// Divide em comandos simples (separados por ; && || | & quebra de linha e parênteses) e cada um em
// palavras, respeitando aspas, escapes, $(...), crases, redirecionamentos e corpos de heredoc.
// Não executa nada. Não é um parser completo de bash: na dúvida, o hook que o usa falha fechado.

// Remove o corpo dos heredocs (texto livre, onde aspas não têm significado).
export function stripHeredocs(command) {
  return command.replace(
    /<<-?[ \t]*(['"]?)([A-Za-z_][\w-]*)\1([^\n]*)\n[\s\S]*?\n[ \t]*\2[ \t]*(?=\n|$)/g,
    '<<$1$2$1$3',
  );
}

// Índice logo depois do ")" que fecha um "$(" ou "(" aberto antes de `start`.
function skipParens(src, start) {
  let depth = 1;
  let i = start;
  while (i < src.length && depth > 0) {
    const c = src[i];
    if (c === '\\') i += 2;
    else if (c === "'") i = closingSingle(src, i + 1);
    else if (c === '"') i = readDouble(src, i + 1).next;
    else if (c === '`') i = closingBacktick(src, i + 1);
    else {
      if (c === '(') depth += 1;
      if (c === ')') depth -= 1;
      i += 1;
    }
  }
  return i;
}

function closingSingle(src, start) {
  const end = src.indexOf("'", start);
  return end === -1 ? src.length : end + 1;
}

function closingBacktick(src, start) {
  let i = start;
  while (i < src.length && src[i] !== '`') i += src[i] === '\\' ? 2 : 1;
  return Math.min(i + 1, src.length);
}

// Conteúdo de uma string entre aspas duplas que começa em `start`.
function readDouble(src, start) {
  let text = '';
  let i = start;
  while (i < src.length && src[i] !== '"') {
    const c = src[i];
    if (c === '\\' && i + 1 < src.length) {
      text += src[i + 1];
      i += 2;
    } else if (c === '$' && src[i + 1] === '(') {
      const next = skipParens(src, i + 2);
      text += src.slice(i, next);
      i = next;
    } else if (c === '`') {
      const next = closingBacktick(src, i + 1);
      text += src.slice(i, next);
      i = next;
    } else {
      text += c;
      i += 1;
    }
  }
  return { text, next: i + 1 };
}

export function splitCommand(command) {
  const src = stripHeredocs(command);
  const segments = [];
  let words = [];
  let word = null;
  let discardNext = false;
  const pushWord = () => {
    if (word !== null) {
      if (!discardNext) words.push(word);
      discardNext = false;
      word = null;
    }
  };
  const pushSegment = () => {
    pushWord();
    discardNext = false;
    if (words.length) segments.push(words);
    words = [];
  };

  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === '\\') {
      if (src[i + 1] !== '\n') word = (word ?? '') + (src[i + 1] ?? '');
      i += 2;
    } else if (c === "'") {
      const next = closingSingle(src, i + 1);
      word = (word ?? '') + src.slice(i + 1, next - 1);
      i = next;
    } else if (c === '"') {
      const { text, next } = readDouble(src, i + 1);
      word = (word ?? '') + text;
      i = next;
    } else if (c === '$' && src[i + 1] === '(') {
      const next = skipParens(src, i + 2);
      word = (word ?? '') + src.slice(i, next);
      i = next;
    } else if (c === '`') {
      const next = closingBacktick(src, i + 1);
      word = (word ?? '') + src.slice(i, next);
      i = next;
    } else if (c === '#' && word === null) {
      while (i < src.length && src[i] !== '\n') i += 1;
    } else if (c === ' ' || c === '\t') {
      pushWord();
      i += 1;
    } else if ('\n;&|()'.includes(c)) {
      pushSegment();
      i += 1;
    } else if (c === '<' || c === '>') {
      // Redirecionamento: descarta o descritor ("2>") e o alvo (arquivo, &1, heredoc).
      if (word !== null && /^\d+$/.test(word)) word = null;
      else pushWord();
      while (src[i] === '<' || src[i] === '>') i += 1;
      if (src[i] === '&' || src[i] === '|') i += 1;
      if (src[i] === '(') {
        i = skipParens(src, i + 1);
      } else {
        while (src[i] === ' ' || src[i] === '\t') i += 1;
        discardNext = true;
      }
    } else {
      word = (word ?? '') + c;
      i += 1;
    }
  }
  pushSegment();
  return segments;
}

// Remove atribuições de variável e programas que só embrulham outro comando.
export function unwrap(words) {
  let w = [...words];
  for (;;) {
    while (w.length && /^[A-Za-z_]\w*=/.test(w[0])) w = w.slice(1);
    const head = w[0];
    if (['sudo', 'command', 'builtin', 'exec', 'nohup', 'time', 'nice', 'env'].includes(head)) {
      w = w.slice(1);
      while (w.length && w[0].startsWith('-')) w = w.slice(1);
    } else if (head === 'timeout' || head === 'xargs') {
      w = w.slice(1);
      while (w.length && w[0].startsWith('-')) w = w.slice(1);
      if (head === 'timeout') w = w.slice(1);
    } else {
      return w;
    }
  }
}
