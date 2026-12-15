import { test, expect } from '../../../src/fixtures/test.ts';
import { newMedication } from '../../../src/data/medications.ts';
import { apiErrorSchema } from '../../../src/schemas/auth.ts';
import { medicationSchema } from '../../../src/schemas/medications.ts';

// SCRUM-23 RN01 e SCRUM-25: "Somente administradores podem editar/excluir medicamentos."
const callers = [
  {
    condition: 'quem pede é o USER',
    status: 403,
    code: 'AUTH_FORBIDDEN',
    token: (m: { userToken: string }) => m.userToken,
  },
  { condition: 'não há token', status: 401, code: 'AUTH_UNAUTHORIZED', token: () => null },
];
// 401 do filtro de segurança não traz requestId (observação registrada na SCRUM-21).
const securityErrorSchema = apiErrorSchema.omit({ requestId: true });

test.describe(
  'Edição de medicamentos › acesso administrativo',
  {
    tag: ['@api', '@regression', '@critical', '@security'],
    annotation: { type: 'story', description: 'SCRUM-23' },
  },
  () => {
    for (const { condition, status, code, token: tokenOf } of callers) {
      test(`deve recusar a edição com ${status} sem alterar quando ${condition}`, async ({
        api,
        medications,
      }) => {
        const original = newMedication();
        const [id] = await medications.seed([original]);
        const token = tokenOf(medications);
        // A requisição vai completa, como a do frontend (com a data da última alteração),
        // para que só a autorização decida o resultado.
        const { updatedAt } = medicationSchema.parse(
          await (await api.getMedication(medications.adminToken, Number(id))).json(),
        );

        const response = await api.updateMedication(
          token,
          Number(id),
          { ...original, manufacturer: 'Fabricante Invasor QA' },
          updatedAt,
        );

        expect(response.status()).toBe(status);
        expect(securityErrorSchema.parse(await response.json()).code).toBe(code);
        const reread = medicationSchema.parse(
          await (await api.getMedication(medications.adminToken, Number(id))).json(),
        );
        expect(reread.manufacturer).toBe(original.manufacturer);
      });
    }
  },
);

test.describe(
  'Exclusão de medicamentos › acesso administrativo',
  {
    tag: ['@api', '@regression', '@critical', '@security'],
    annotation: { type: 'story', description: 'SCRUM-25' },
  },
  () => {
    for (const { condition, status, code, token: tokenOf } of callers) {
      test(`deve recusar a exclusão com ${status} sem excluir quando ${condition}`, async ({
        api,
        medications,
      }) => {
        const [id] = await medications.seed([newMedication()]);
        const token = tokenOf(medications);

        const response = await api.deleteMedicationRequest(token, Number(id));

        expect(response.status()).toBe(status);
        expect(securityErrorSchema.parse(await response.json()).code).toBe(code);
        const reread = await api.getMedication(medications.adminToken, Number(id));
        expect(reread.status(), 'o medicamento continua cadastrado').toBe(200);
      });
    }
  },
);
