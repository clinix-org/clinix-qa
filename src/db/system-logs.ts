import { z } from 'zod';
import { query } from './postgres.ts';

// Não há API nem tela para ler o log: a leitura é feita no PostgreSQL (ver postgres.ts).

/** Registro de `system_logs`; `performedAt` vem sem fuso (relógio do container, UTC). */
export const systemLogSchema = z.object({
  action: z.enum(['CREATE', 'UPDATE', 'DELETE']),
  entityName: z.string(),
  entityId: z.number().int().nullable(),
  performedBy: z.string(),
  performedAt: z.iso.datetime({ local: true }),
  details: z.string().nullable(),
});

export type SystemLog = z.infer<typeof systemLogSchema>;

const userId = z.number().int().positive();

export const systemLogs = {
  /** Registros de log de um usuário, do mais antigo ao mais novo. */
  async forUser(id: number): Promise<SystemLog[]> {
    const safeId = userId.parse(id);
    const rows = await query(
      `select coalesce(json_agg(json_build_object(
         'action', action, 'entityName', entity_name, 'entityId', entity_id,
         'performedBy', performed_by, 'performedAt', performed_at, 'details', details
       ) order by id), '[]') from system_logs
       where entity_name = 'Users' and entity_id = ${safeId}`,
    );
    return z.array(systemLogSchema).parse(JSON.parse(rows));
  },

  /**
   * Pré-condição: o usuário criado pela API existe neste banco. Sem isso, a API usa outro
   * banco (H2, por exemplo) e a ausência de log não diria nada sobre o produto.
   */
  async hasUser(id: number): Promise<boolean> {
    return (await query(`select count(*) from users where id = ${userId.parse(id)}`)) === '1';
  },
};
