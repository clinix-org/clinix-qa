/**
 * Etiqueta de origem da massa (knowledge/environments-and-test-data.md):
 * [PW] Playwright, [PM] Postman, [EXP] roteiro exploratório; sem etiqueta = criado à mão.
 * Mostra quem criou cada registro e revela limpeza que falhou (sobra de [PW]).
 */
export const SOURCE_TAG = '[PW]';
/** Início do e-mail da massa do Playwright (o e-mail não aceita colchetes). */
export const EMAIL_PREFIX = 'qa.pw.';

export const tagged = (text: string) => `${SOURCE_TAG} ${text}`;
export const taggedEmail = (local: string) => `${EMAIL_PREFIX}${local}@clinix.com`;
