import { z } from 'zod';
import { query } from './postgres.ts';

// RN02 da SCRUM-23: a edição fica registrada só no banco; a tela de consulta é outra história
// (resposta do PO, 2026-12-09). Cada registro de `medications_history` é a versão anterior
// completa do medicamento, com quem e quando a produziu.

/** Registro do histórico; `updatedAt` é `timestamptz` (vem com fuso). */
export const medicationHistorySchema = z.object({
  medicationName: z.string(),
  category: z.string(),
  presentationFormat: z.string(),
  manufacturer: z.string(),
  quantity: z.number().int(),
  status: z.string(),
  updatedAt: z.iso.datetime({ offset: true }),
  updatedBy: z.string(),
  activeIngredient: z.array(
    z.object({ name: z.string(), dosage: z.number(), unitMeasurement: z.string() }),
  ),
});

export type MedicationHistory = z.infer<typeof medicationHistorySchema>;

const medicationId = z.number().int().positive();

export const medicationHistory = {
  /** Versões anteriores de um medicamento, da mais antiga à mais nova. */
  async forMedication(id: number): Promise<MedicationHistory[]> {
    const safeId = medicationId.parse(id);
    const rows = await query(
      `select coalesce(json_agg(json_build_object(
         'medicationName', h.medication_name, 'category', h.category,
         'presentationFormat', h.presentation_format, 'manufacturer', h.manufacturer,
         'quantity', h.quantity, 'status', h.status,
         'updatedAt', h.updated_at, 'updatedBy', h.updated_by,
         'activeIngredient', (
           select coalesce(json_agg(json_build_object(
             'name', i.name, 'dosage', i.dosage, 'unitMeasurement', i.unit_measurement
           ) order by i.ingredient_order), '[]')
           from medication_history_active_ingredients i where i.medication_history_id = h.id)
       ) order by h.id), '[]') from medications_history h
       where h.medication_id = ${safeId}`,
    );
    return z.array(medicationHistorySchema).parse(JSON.parse(rows));
  },

  /**
   * Pré-condição: o medicamento criado pela API existe neste banco. Sem isso, a API usa outro
   * banco (H2, por exemplo) e a ausência de histórico não diria nada sobre o produto.
   */
  async hasMedication(id: number): Promise<boolean> {
    return (
      (await query(`select count(*) from medications where id = ${medicationId.parse(id)}`)) === '1'
    );
  },
};
