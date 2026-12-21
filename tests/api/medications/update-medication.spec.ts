import { test, expect } from '../../../src/fixtures/test.ts';
import { newMedication, type MedicationPayload } from '../../../src/data/medications.ts';
import { getUser } from '../../../src/data/users.ts';
import { medicationHistory } from '../../../src/db/medication-history.ts';
import { apiErrorSchema } from '../../../src/schemas/auth.ts';
import { medicationPageSchema, medicationSchema } from '../../../src/schemas/medications.ts';
import type { ClinixApi } from '../../../src/api/clinix-api.ts';

const story = { type: 'story', description: 'SCRUM-23' };
const DUPLICATE_MESSAGE = 'Medicamento já cadastrado.';
// Resposta do PO à P1 (SCRUM-23, refinamento de 2026-12-09).
const NO_CHANGE_MESSAGE = 'Nenhum dado foi alterado.';
// RNI08 (SCRUM-23, 2026-12-18): a segunda edição feita a partir da mesma leitura não é salva.
const STALE_MESSAGE =
  'Este medicamento foi alterado por outra pessoa. Recarregue a página e tente novamente.';
const STALE_STATUS = 400;
const CLOCK_TOLERANCE_MS = 2_000;

/** Releitura como ADMIN: a escrita só vale pelo estado persistido, não pelo status. */
async function reread(api: ClinixApi, token: string, id: number) {
  const response = await api.getMedication(token, id);
  expect(response.status()).toBe(200);
  return medicationSchema.parse(await response.json());
}

/**
 * Edita como o frontend da SCRUM-23: lê o medicamento e envia a data da última alteração
 * que acabou de ler (na develop o campo não existe e a requisição vai sem ele).
 */
async function edit(api: ClinixApi, token: string, id: number, data: unknown) {
  const { updatedAt } = await reread(api, token, id);
  return api.updateMedication(token, id, data, updatedAt);
}

/** Compara a composição sem depender da escala do BigDecimal (500 × 500.000000). */
const composition = (m: { activeIngredient: MedicationPayload['activeIngredient'] }) =>
  m.activeIngredient.map((i) => ({ ...i, dosage: Number(i.dosage) }));

test.describe(
  'Edição de medicamentos › edição válida',
  { tag: ['@api', '@smoke', '@critical'], annotation: story },
  () => {
    test('deve retornar 200 e gravar nome, categoria, apresentação e fabricante quando o ADMIN edita o medicamento', async ({
      api,
      medications,
    }) => {
      const original = newMedication({ category: 'ANALGESIC', presentationFormat: 'TABLET' });
      const id = Number((await medications.seed([original]))[0]);
      const edited: MedicationPayload = {
        ...original,
        medicationName: `${original.medicationName} Editado`,
        category: 'ANTIPYRETIC',
        presentationFormat: 'CAPSULE',
        manufacturer: `${original.manufacturer} Editado`,
      };

      const response = await edit(api, medications.adminToken, id, edited);

      expect(response.status()).toBe(200);
      const persisted = await reread(api, medications.adminToken, id);
      expect(persisted).toMatchObject({
        medicationName: edited.medicationName,
        category: 'ANTIPYRETIC',
        presentationFormat: 'CAPSULE',
        manufacturer: edited.manufacturer,
      });
    });
  },
);

test.describe(
  'Edição de medicamentos › princípios ativos',
  { tag: ['@api', '@regression', '@critical'], annotation: story },
  () => {
    // RNI03: o ADMIN altera nome, dosagem e unidade de cada princípio ativo e pode incluir ou remover itens.
    const changes = [
      {
        condition: 'o ADMIN muda só a dosagem do princípio ativo',
        before: [{ name: 'Dipirona QA', dosage: 500, unitMeasurement: 'mg' }],
        after: [{ name: 'Dipirona QA', dosage: 750, unitMeasurement: 'mg' }],
      },
      {
        condition: 'o ADMIN muda só a unidade de medida do princípio ativo',
        before: [{ name: 'Dipirona QA', dosage: 1, unitMeasurement: 'mg' }],
        after: [{ name: 'Dipirona QA', dosage: 1, unitMeasurement: 'g' }],
      },
      {
        condition: 'o ADMIN inclui um princípio ativo',
        before: [{ name: 'Paracetamol QA', dosage: 500, unitMeasurement: 'mg' }],
        after: [
          { name: 'Paracetamol QA', dosage: 500, unitMeasurement: 'mg' },
          { name: 'Cafeína QA', dosage: 65, unitMeasurement: 'mg' },
        ],
      },
      {
        condition: 'o ADMIN remove um princípio ativo',
        before: [
          { name: 'Paracetamol QA', dosage: 500, unitMeasurement: 'mg' },
          { name: 'Cafeína QA', dosage: 65, unitMeasurement: 'mg' },
        ],
        after: [{ name: 'Paracetamol QA', dosage: 500, unitMeasurement: 'mg' }],
      },
    ];
    for (const { condition, before, after } of changes) {
      test(`deve gravar a nova composição quando ${condition} de um medicamento já editado`, async ({
        api,
        medications,
      }) => {
        const original = newMedication({ activeIngredient: before });
        const id = Number((await medications.seed([original]))[0]);
        // Uma edição anterior (só o fabricante) deixa o medicamento com histórico, como no uso real.
        const previous = await edit(api, medications.adminToken, id, {
          ...original,
          manufacturer: `${original.manufacturer} Novo`,
        });
        expect(previous.status(), 'edição anterior').toBe(200);

        const response = await edit(api, medications.adminToken, id, {
          ...original,
          manufacturer: `${original.manufacturer} Novo`,
          activeIngredient: after,
        });

        expect(response.status(), await response.text()).toBe(200);
        expect(composition(await reread(api, medications.adminToken, id))).toEqual(after);
      });
    }

    test('deve devolver os princípios ativos do próprio medicamento quando medicamentos diferentes são editados ao mesmo tempo', async ({
      api,
      medications,
    }) => {
      const dipirona = [{ name: 'Dipirona QA', dosage: 500, unitMeasurement: 'mg' }];
      const paracetamolCafeina = [
        { name: 'Paracetamol QA', dosage: 750, unitMeasurement: 'mg' },
        { name: 'Cafeína QA', dosage: 65, unitMeasurement: 'mg' },
      ];
      // Vinte medicamentos, alternando as duas composições; cada um é editado uma única vez,
      // para que a simultaneidade seja só entre medicamentos diferentes.
      const targets = await Promise.all(
        Array.from({ length: 20 }, async (_, n) => {
          const payload = newMedication({
            activeIngredient: n % 2 === 0 ? dipirona : paracetamolCafeina,
          });
          const id = Number((await medications.seed([payload]))[0]);
          const { updatedAt } = await reread(api, medications.adminToken, id);
          return { payload, id, updatedAt };
        }),
      );

      const answers = await Promise.all(
        targets.map(async ({ payload, id, updatedAt }) => {
          const response = await api.updateMedication(
            medications.adminToken,
            id,
            { ...payload, medicationName: `${payload.medicationName} Editado` },
            updatedAt,
          );
          const body = (await response.json()) as MedicationPayload;
          return { status: response.status(), received: composition(body) };
        }),
      );

      expect(answers.map((a) => a.status)).toEqual(targets.map(() => 200));
      expect(
        answers.map((a) => a.received),
        'cada resposta traz a composição do medicamento editado, nunca a de outro',
      ).toEqual(targets.map((t) => t.payload.activeIngredient));
    });
  },
);

test.describe(
  'Edição de medicamentos › duplicidade e edição sem alteração',
  { tag: ['@api', '@regression', '@critical'], annotation: story },
  () => {
    test('deve retornar 409 e "Medicamento já cadastrado." sem alterar quando a edição repete nome, dosagem e unidade de outro medicamento', async ({
      api,
      medications,
    }) => {
      const existing = newMedication();
      const target = newMedication();
      const targetId = Number((await medications.seed([existing, target]))[1]);

      const response = await edit(api, medications.adminToken, targetId, {
        ...target,
        medicationName: existing.medicationName,
        activeIngredient: existing.activeIngredient,
      });

      expect(response.status()).toBe(409);
      const error = apiErrorSchema.parse(await response.json());
      expect(error).toMatchObject({ code: 'RESOURCE_CONFLICT', message: DUPLICATE_MESSAGE });
      expect((await reread(api, medications.adminToken, targetId)).medicationName).toBe(
        target.medicationName,
      );
    });

    test('deve salvar quando o ADMIN mantém nome, dosagem e unidade do próprio medicamento e muda o fabricante', async ({
      api,
      medications,
    }) => {
      const original = newMedication();
      const id = Number((await medications.seed([original]))[0]);
      const manufacturer = `${original.manufacturer} Novo`;

      const response = await edit(api, medications.adminToken, id, {
        ...original,
        manufacturer,
      });

      expect(response.status(), 'RN03: o próprio medicamento não é duplicata de si').toBe(200);
      expect((await reread(api, medications.adminToken, id)).manufacturer).toBe(manufacturer);
    });

    test('deve responder "Nenhum dado foi alterado." sem gravar nada quando o ADMIN salva o medicamento sem mudar nenhum campo', async ({
      api,
      medications,
    }) => {
      // A dosagem vai como 750 e fica gravada como 750.000000: o mesmo valor, outra escala.
      const original = newMedication({
        activeIngredient: [{ name: 'Dipirona QA', dosage: 750, unitMeasurement: 'mg' }],
      });
      const id = Number((await medications.seed([original]))[0]);
      const before = await reread(api, medications.adminToken, id);

      const response = await api.updateMedication(
        medications.adminToken,
        id,
        original,
        before.updatedAt,
      );

      expect(response.status(), 'P1 do PO: aviso, não erro').toBe(200);
      expect(await response.text()).toBe(NO_CHANGE_MESSAGE);
      expect(
        await reread(api, medications.adminToken, id),
        'nada gravado, nem a data da última alteração',
      ).toEqual(before);
    });

    test('deve salvar a edição seguinte quando o ADMIN antes salvou o medicamento sem nenhuma alteração', async ({
      api,
      medications,
    }) => {
      const original = newMedication();
      const id = Number((await medications.seed([original]))[0]);
      const edited = { ...original, manufacturer: `${original.manufacturer} Novo` };
      expect((await edit(api, medications.adminToken, id, edited)).status()).toBe(200);
      // Salvar de novo sem mudar nada (a resposta é verificada no teste anterior).
      await edit(api, medications.adminToken, id, edited);
      const renamed = `${original.medicationName} Renomeado`;

      const response = await edit(api, medications.adminToken, id, {
        ...edited,
        medicationName: renamed,
      });

      expect(response.status(), 'uma edição sem alteração não pode travar as próximas').toBe(200);
      expect((await reread(api, medications.adminToken, id)).medicationName).toBe(renamed);
    });
  },
);

test.describe(
  'Edição de medicamentos › campos não editáveis, resposta e listagem',
  { tag: ['@api', '@regression'], annotation: story },
  () => {
    test('deve manter id, quantidade, status, data e responsável do cadastro quando o corpo da edição tenta alterá-los', async ({
      api,
      medications,
    }) => {
      const original = newMedication();
      const id = Number((await medications.seed([original]))[0]);
      const before = await reread(api, medications.adminToken, id);

      const response = await edit(api, medications.adminToken, id, {
        ...original,
        manufacturer: `${original.manufacturer} Novo`,
        id: id + 100_000,
        quantity: 999,
        status: 'AVAILABLE',
        createdAt: '2000-01-01T00:00:00Z',
        createdBy: 'outra.pessoa@clinix.com',
      });

      expect(response.status()).toBe(200);
      const after = await reread(api, medications.adminToken, id);
      expect(after).toMatchObject({
        id,
        quantity: before.quantity,
        status: before.status,
        createdAt: before.createdAt,
        createdBy: before.createdBy,
      });
    });

    test('deve mostrar o nome novo na listagem e não o antigo quando o ADMIN renomeia o medicamento', async ({
      api,
      medications,
    }) => {
      const original = newMedication();
      const id = Number((await medications.seed([original]))[0]);
      const renamed = `${original.medicationName} Renomeado`;

      const response = await edit(api, medications.adminToken, id, {
        ...original,
        medicationName: renamed,
      });

      expect(response.status()).toBe(200);
      const list = await api.listMedications(medications.adminToken, original.medicationName);
      const page = medicationPageSchema.parse(await list.json());
      expect(page.content.map((m) => [m.id, m.medicationName])).toEqual([[id, renamed]]);
    });

    test('deve responder com o medicamento como ficou salvo, com o mesmo id e os dados do cadastro, quando o ADMIN salva a edição', async ({
      api,
      medications,
    }) => {
      const original = newMedication();
      const id = Number((await medications.seed([original]))[0]);
      const before = await reread(api, medications.adminToken, id);
      const manufacturer = `${original.manufacturer} Novo`;

      const response = await edit(api, medications.adminToken, id, {
        ...original,
        manufacturer,
      });

      expect(response.status()).toBe(200);
      const body = medicationSchema.parse(await response.json());
      expect(body, 'contrato do PUT: o mesmo formato da consulta, com o valor novo').toMatchObject({
        id,
        manufacturer,
        createdAt: before.createdAt,
        createdBy: before.createdBy,
      });
    });
  },
);

test.describe(
  'Edição de medicamentos › validações',
  { tag: ['@api', '@regression'], annotation: story },
  () => {
    // RNI04: todos os campos passam a ser obrigatórios; nada é gravado com campo inválido.
    const invalid: { field: string; change: (m: MedicationPayload) => unknown }[] = [
      { field: 'o nome comercial', change: (m) => ({ ...m, medicationName: '' }) },
      { field: 'a lista de princípios ativos', change: (m) => ({ ...m, activeIngredient: [] }) },
      {
        field: 'a dosagem',
        change: (m) => ({
          ...m,
          activeIngredient: [{ name: 'Dipirona QA', unitMeasurement: 'mg' }],
        }),
      },
      { field: 'a categoria', change: (m) => ({ ...m, category: '' }) },
      { field: 'a forma de apresentação', change: (m) => ({ ...m, presentationFormat: '' }) },
      { field: 'o fabricante', change: (m) => ({ ...m, manufacturer: '' }) },
    ];
    for (const { field, change } of invalid) {
      test(`deve recusar com 400 sem alterar quando a edição não informa ${field}`, async ({
        api,
        medications,
      }) => {
        const original = newMedication();
        const id = Number((await medications.seed([original]))[0]);

        const response = await edit(api, medications.adminToken, id, change(original));

        expect(response.status()).toBe(400);
        expect(apiErrorSchema.parse(await response.json()).code).toBe('VALIDATION_ERROR');
        expect(await reread(api, medications.adminToken, id)).toMatchObject(original);
      });
    }

    test('deve retornar 404 e "Medicamento não encontrado." quando o medicamento não existe', async ({
      api,
      medications,
    }) => {
      const id = Number((await medications.seed([newMedication()]))[0]);
      const { updatedAt } = await reread(api, medications.adminToken, id);
      await api.deleteMedication(medications.adminToken, id);

      const response = await api.updateMedication(
        medications.adminToken,
        id,
        newMedication(),
        updatedAt,
      );

      expect(response.status()).toBe(404);
      expect(apiErrorSchema.parse(await response.json())).toMatchObject({
        code: 'RESOURCE_NOT_FOUND',
        message: 'Medicamento não encontrado.',
      });
    });
  },
);

test.describe(
  'Edição de medicamentos › dois administradores',
  { tag: ['@api', '@regression', '@critical'], annotation: story },
  () => {
    test(
      'deve recusar com "Este medicamento foi alterado por outra pessoa." e manter a primeira gravação quando a segunda edição parte da mesma leitura',
      { annotation: { type: 'rule', description: 'RNI08' } },
      async ({ api, medications }) => {
        const original = newMedication();
        const id = Number((await medications.seed([original]))[0]);
        // As duas pessoas abrem o mesmo medicamento: mesma leitura, mesma data de alteração.
        const { updatedAt: sameRead } = await reread(api, medications.adminToken, id);
        const first = { ...original, manufacturer: `${original.manufacturer} Primeiro` };
        const second = { ...original, manufacturer: `${original.manufacturer} Segundo` };
        expect(
          (await api.updateMedication(medications.adminToken, id, first, sameRead)).status(),
        ).toBe(200);

        const response = await api.updateMedication(medications.adminToken, id, second, sameRead);

        expect(response.status()).toBe(STALE_STATUS);
        expect(apiErrorSchema.parse(await response.json()).message).toBe(STALE_MESSAGE);
        expect((await reread(api, medications.adminToken, id)).manufacturer).toBe(
          first.manufacturer,
        );
      },
    );
  },
);

test.describe(
  'Edição de medicamentos › histórico de edições',
  { tag: ['@api', '@regression', '@critical'], annotation: story },
  () => {
    test('deve registrar o ADMIN e a hora da edição no medicamento quando o ADMIN salva a edição', async ({
      api,
      medications,
    }) => {
      const original = newMedication();
      const id = Number((await medications.seed([original]))[0]);
      const startedAt = Date.now();

      const response = await edit(api, medications.adminToken, id, {
        ...original,
        manufacturer: `${original.manufacturer} Novo`,
      });

      expect(response.status()).toBe(200);
      const after = await reread(api, medications.adminToken, id);
      expect(after.updatedBy, 'RN02: quem alterou').toBe(getUser('admin').usuario);
      const updatedAt = Date.parse(after.updatedAt ?? '');
      expect(updatedAt, 'RN02: quando alterou').toBeGreaterThanOrEqual(
        startedAt - CLOCK_TOLERANCE_MS,
      );
      expect(updatedAt).toBeLessThanOrEqual(Date.now() + CLOCK_TOLERANCE_MS);
    });
  },
);

// RN02 e respostas do PO (2026-12-09): o histórico fica só no banco (P2) e guarda a lista
// completa de princípios ativos (P3); salvar sem alteração não grava nada (P1).
test.describe(
  'Edição de medicamentos › histórico de edições no banco',
  {
    tag: ['@api', '@regression', '@critical'],
    annotation: [
      story,
      { type: 'precondition', description: 'API com PostgreSQL acessível ao QA (não roda em H2)' },
    ],
  },
  () => {
    test('deve guardar no histórico a versão anterior completa, com todos os princípios ativos, quando o ADMIN edita o medicamento', async ({
      api,
      medications,
    }) => {
      const original = newMedication({
        activeIngredient: [
          { name: 'Paracetamol QA', dosage: 500, unitMeasurement: 'mg' },
          { name: 'Cafeína QA', dosage: 65, unitMeasurement: 'mg' },
        ],
      });
      const id = Number((await medications.seed([original]))[0]);
      expect(
        await medicationHistory.hasMedication(id),
        'Pré-condição: a API precisa usar o PostgreSQL consultado pelo QA',
      ).toBe(true);

      const response = await edit(api, medications.adminToken, id, {
        ...original,
        medicationName: `${original.medicationName} Editado`,
        manufacturer: `${original.manufacturer} Novo`,
        activeIngredient: [{ name: 'Paracetamol QA', dosage: 750, unitMeasurement: 'mg' }],
      });

      expect(response.status()).toBe(200);
      expect(
        await medicationHistory.forMedication(id),
        'RN02: uma versão anterior por edição, com a lista completa (P3)',
      ).toEqual([
        expect.objectContaining({
          medicationName: original.medicationName,
          manufacturer: original.manufacturer,
          category: original.category,
          presentationFormat: original.presentationFormat,
          activeIngredient: original.activeIngredient,
        }),
      ]);
    });

    test('deve manter o histórico vazio quando o ADMIN salva o medicamento sem mudar nenhum campo', async ({
      api,
      medications,
    }) => {
      const original = newMedication({
        activeIngredient: [{ name: 'Dipirona QA', dosage: 750, unitMeasurement: 'mg' }],
      });
      const id = Number((await medications.seed([original]))[0]);
      expect(
        await medicationHistory.hasMedication(id),
        'Pré-condição: a API precisa usar o PostgreSQL consultado pelo QA',
      ).toBe(true);

      const response = await edit(api, medications.adminToken, id, original);

      expect(response.status()).toBe(200);
      expect(await medicationHistory.forMedication(id), 'P1 do PO: nem no histórico').toEqual([]);
    });
  },
);
