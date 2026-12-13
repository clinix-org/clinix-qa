import { z } from 'zod';

// JWT compacto: cabeçalho.payload.assinatura em base64url, as três partes preenchidas.
export const JWT_PATTERN = /^[\w-]+\.[\w-]+\.[\w-]+$/;

export const loginResponseSchema = z.object({ token: z.string().min(1) });

export const apiErrorSchema = z.object({
  status: z.number(),
  code: z.string(),
  message: z.string(),
  path: z.string(),
  requestId: z.string().min(1),
  fields: z.record(z.string(), z.string()).optional(),
});
