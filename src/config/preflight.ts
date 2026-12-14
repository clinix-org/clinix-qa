import type { APIRequestContext } from '@playwright/test';

/** Prazo da pré-checagem: serviço local que não responde em 2 s está fora do ar. */
const PREFLIGHT_TIMEOUT_MS = 2_000;

/**
 * Verdadeiro se o endereço responde com qualquer status HTTP dentro do prazo. A pré-checagem
 * troca dezenas de falhas de "conexão recusada" por uma mensagem só, em 1–2 segundos.
 */
export async function responds(request: APIRequestContext, url: string): Promise<boolean> {
  try {
    await request.get(url, {
      timeout: PREFLIGHT_TIMEOUT_MS,
      maxRedirects: 0,
      failOnStatusCode: false,
    });
    return true;
  } catch {
    return false;
  }
}
