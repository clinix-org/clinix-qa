import { test, expect } from '../../src/fixtures/test.ts';
import { apiErrorSchema } from '../../src/schemas/auth.ts';

test.describe(
  'Disponibilidade da API',
  { tag: ['@api', '@smoke'], annotation: { type: 'feature', description: 'ambiente' } },
  () => {
    test('deve informar status UP quando o backend está disponível', async ({ request }) => {
      const response = await request.get('/actuator/health');

      expect(response.status()).toBe(200);
      expect(await response.json()).toMatchObject({ status: 'UP' });
    });
  },
);

test.describe(
  'Disponibilidade da API › rota inexistente',
  { tag: ['@api', '@regression'], annotation: { type: 'feature', description: 'ambiente' } },
  () => {
    test(
      'deve responder 404 quando a rota não existe',
      // Defeito aberto: o cartão do README mostra a falha como conhecida. Remover ao corrigir.
      { annotation: { type: 'defect', description: 'Jira SCRUM-45' } },
      async ({ api, users }) => {
        const response = await api.getPath(users.userToken, '/rota-inexistente-qa');

        expect(response.status(), 'rota inexistente não é erro interno').toBe(404);
        expect(apiErrorSchema.parse(await response.json()).code).toBe('RESOURCE_NOT_FOUND');
      },
    );
  },
);
