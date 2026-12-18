import { test, expect } from '../../../src/fixtures/test.ts';
import { newMedication } from '../../../src/data/medications.ts';
import { medicationSchema } from '../../../src/schemas/medications.ts';
import type { ClinixApi } from '../../../src/api/clinix-api.ts';

const story = { type: 'story', description: 'SCRUM-23' };

/** Estado persistido, lido pela API: a tela não prova sozinha que nada foi gravado. */
async function persisted(api: ClinixApi, token: string, id: number) {
  const response = await api.getMedication(token, id);
  expect(response.status()).toBe(200);
  return medicationSchema.parse(await response.json());
}

test.describe(
  'Edição de medicamentos › acesso e formulário',
  { tag: ['@ui', '@regression', '@critical'], annotation: story },
  () => {
    test('deve abrir "Editar medicamento" com os dados atuais quando o ADMIN clica no lápis do medicamento', async ({
      signInAs,
      medicationsPage: screen,
      medications,
    }) => {
      const data = newMedication({
        activeIngredient: [{ name: 'Dipirona QA', dosage: 500, unitMeasurement: 'mg' }],
        category: 'ANTIPYRETIC',
        presentationFormat: 'CAPSULE',
      });
      await medications.seed([data]);
      await signInAs('admin');
      await screen.openFiltered(data.medicationName);

      await screen.editIconOf(data.medicationName).click();

      await expect(screen.editDialog).toBeVisible();
      await expect(screen.editName).toHaveValue(data.medicationName);
      await expect(screen.editIngredient).toHaveValue('Dipirona QA');
      await expect(screen.editDosage).toHaveValue('500');
      await expect(screen.editUnit).toHaveValue('mg');
      await expect(screen.editCategory).toHaveValue('ANTIPYRETIC');
      await expect(screen.editPresentation).toHaveValue('CAPSULE');
      await expect(screen.editManufacturer).toHaveValue(data.manufacturer);
    });

    test('deve mostrar só os campos editáveis, sem quantidade, status e caixas de seleção, quando o formulário de edição abre', async ({
      signInAs,
      medicationsPage: screen,
      medications,
    }) => {
      const data = newMedication();
      await medications.seed([data]);
      await signInAs('admin');
      await screen.openFiltered(data.medicationName);

      await screen.editIconOf(data.medicationName).click();

      // RNI03 e critério "não haverá a necessidade de ter a exibição dos checkboxes".
      await expect(screen.editDialog).toBeVisible();
      await expect(screen.editDialog.getByLabel(/quantidade/i)).toHaveCount(0);
      await expect(screen.editDialog.getByLabel(/status/i)).toHaveCount(0);
      await expect(screen.editDialog.getByRole('checkbox')).toHaveCount(0);
    });

    test(
      'não deve exibir o lápis de edição quando o USER abre a lista',
      { tag: '@security' },
      async ({ signInAs, medicationsPage: screen, medications }) => {
        const data = newMedication();
        await medications.seed([data]);
        await signInAs('user');

        await screen.openFiltered(data.medicationName);

        // A ausência só vale com a linha já na tela.
        await expect(screen.rowWithName(data.medicationName)).toBeVisible();
        await expect(screen.editIconOf(data.medicationName)).toHaveCount(0);
      },
    );

    test(
      'deve manter "Salvar alterações" ativo e avisar "Nenhum dado foi alterado." sem gravar quando o ADMIN salva sem mudar nenhum campo',
      { annotation: { type: 'rule', description: 'RNI06' } },
      async ({ api, page, signInAs, medicationsPage: screen, medications }) => {
        const data = newMedication();
        const id = Number((await medications.seed([data]))[0]);
        const before = await persisted(api, medications.adminToken, id);
        await signInAs('admin');
        await screen.openFiltered(data.medicationName);
        await screen.editIconOf(data.medicationName).click();

        // RNI06 (SCRUM-23, 2026-12-18): o botão fica ativo; quem responde é a API.
        await expect(screen.saveChanges).toBeEnabled();
        await screen.saveChanges.click();

        // O card não diz onde o aviso aparece; a tela o mostra num aviso da página.
        await expect(page.getByText('Nenhum dado foi alterado.')).toBeVisible();
        expect(await persisted(api, medications.adminToken, id), 'nada gravado').toEqual(before);
      },
    );
  },
);

test.describe(
  'Edição de medicamentos › salvar',
  { tag: ['@ui', '@regression', '@critical'], annotation: story },
  () => {
    test(
      'deve exibir "Medicamento <nome> (<apresentação>, <dosagem> <unidade>) atualizado com sucesso." quando o ADMIN salva uma alteração válida',
      { annotation: { type: 'rule', description: 'RNI07' } },
      async ({ signInAs, medicationsPage: screen, medications }) => {
        const data = newMedication({
          activeIngredient: [{ name: 'Dipirona QA', dosage: 500, unitMeasurement: 'mg' }],
          presentationFormat: 'TABLET',
        });
        await medications.seed([data]);
        await signInAs('admin');
        await screen.openFiltered(data.medicationName);
        await screen.editIconOf(data.medicationName).click();
        await screen.editManufacturer.fill(`${data.manufacturer} Novo`);

        await screen.saveChanges.click();

        // RNI07: nome, forma de apresentação, dosagem e unidade (ex.: "Dipirona (gotas, 600 UI)").
        await expect(screen.successMessage).toHaveText(
          `Medicamento ${data.medicationName} (comprimido, 500 mg) atualizado com sucesso.`,
        );
        await expect(screen.editDialog).toBeHidden();
      },
    );

    test('deve mostrar o nome novo na lista e gravá-lo quando o ADMIN renomeia o medicamento', async ({
      api,
      signInAs,
      medicationsPage: screen,
      medications,
    }) => {
      const data = newMedication();
      const id = Number((await medications.seed([data]))[0]);
      // Nome novo sem o antigo dentro, para a busca distinguir os dois.
      const renamed = newMedication().medicationName;
      await signInAs('admin');
      await screen.openFiltered(data.medicationName);
      await screen.editIconOf(data.medicationName).click();
      await screen.editName.fill(renamed);

      await screen.saveChanges.click();

      // RNI05. Depois de salvar, a tela limpa a busca (como no cadastro); o item é procurado.
      await expect(screen.editDialog).toBeHidden();
      await screen.search.fill(renamed);
      await expect(screen.rowNames).toHaveText([renamed]);
      await screen.search.fill(data.medicationName);
      await expect(screen.emptyState).toBeVisible();
      expect((await persisted(api, medications.adminToken, id)).medicationName).toBe(renamed);
    });
  },
);

test.describe(
  'Edição de medicamentos › validação e duplicidade',
  { tag: ['@ui', '@regression'], annotation: story },
  () => {
    test('deve alertar e não salvar quando o ADMIN apaga o nome do medicamento', async ({
      api,
      signInAs,
      medicationsPage: screen,
      medications,
    }) => {
      const data = newMedication();
      const id = Number((await medications.seed([data]))[0]);
      await signInAs('admin');
      await screen.openFiltered(data.medicationName);
      await screen.editIconOf(data.medicationName).click();
      await screen.editName.fill('');

      await screen.saveChanges.click();

      // O alerta é o balão nativo do navegador ("Preencha este campo." em pt-BR).
      expect(
        await screen.editName.evaluate((el: HTMLInputElement) => el.validity.valueMissing),
      ).toBe(true);
      await expect(screen.editName).not.toHaveJSProperty('validationMessage', '');
      await expect(screen.editDialog).toBeVisible();
      expect((await persisted(api, medications.adminToken, id)).medicationName).toBe(
        data.medicationName,
      );
    });

    test('deve alertar e não salvar quando o ADMIN troca a dosagem por zero', async ({
      api,
      signInAs,
      medicationsPage: screen,
      medications,
    }) => {
      const data = newMedication();
      const id = Number((await medications.seed([data]))[0]);
      await signInAs('admin');
      await screen.openFiltered(data.medicationName);
      await screen.editIconOf(data.medicationName).click();
      await screen.editDosage.fill('0');

      await screen.saveChanges.click();

      // O texto do alerta aguarda o PO (P5 pede "Valor inválido."; o cadastro usa outra frase).
      await expect(screen.editError).toBeVisible();
      await expect(screen.editDialog).toBeVisible();
      const [ingredient] = (await persisted(api, medications.adminToken, id)).activeIngredient;
      expect(ingredient?.dosage).toBe(data.activeIngredient[0]?.dosage);
    });

    test('deve avisar a duplicidade e não salvar quando a edição repete nome, dosagem e unidade de outro medicamento', async ({
      api,
      signInAs,
      medicationsPage: screen,
      medications,
    }) => {
      const existing = newMedication();
      const target = newMedication();
      const targetId = Number((await medications.seed([existing, target]))[1]);
      await signInAs('admin');
      await screen.openFiltered(target.medicationName);
      await screen.editIconOf(target.medicationName).click();
      await screen.editName.fill(existing.medicationName);

      await screen.saveChanges.click();

      // O texto do aviso aguarda o PO (P5-B); aqui vale o aviso e a ausência de gravação.
      await expect(screen.duplicateMessage).toBeVisible();
      await expect(screen.editDialog, 'o formulário fica aberto para correção').toBeVisible();
      expect((await persisted(api, medications.adminToken, targetId)).medicationName).toBe(
        target.medicationName,
      );
    });
  },
);

test.describe(
  'Edição de medicamentos › dois administradores',
  { tag: ['@ui', '@regression', '@critical'], annotation: story },
  () => {
    test(
      'deve alertar "Este medicamento foi alterado por outra pessoa." no formulário e manter a gravação da outra pessoa quando o ADMIN salva a partir de dados desatualizados',
      { annotation: { type: 'rule', description: 'RNI08' } },
      async ({ api, signInAs, medicationsPage: screen, medications }) => {
        const data = newMedication();
        const id = Number((await medications.seed([data]))[0]);
        await signInAs('admin');
        await screen.openFiltered(data.medicationName);
        await screen.editIconOf(data.medicationName).click();
        // Outra pessoa salva primeiro, depois que este formulário abriu.
        const { updatedAt } = await persisted(api, medications.adminToken, id);
        const firstSave = { ...data, manufacturer: `${data.manufacturer} Primeiro` };
        expect(
          (await api.updateMedication(medications.adminToken, id, firstSave, updatedAt)).status(),
        ).toBe(200);
        await screen.editManufacturer.fill(`${data.manufacturer} Segundo`);

        await screen.saveChanges.click();

        await expect(screen.editError).toHaveText(
          'Este medicamento foi alterado por outra pessoa. Recarregue a página e tente novamente.',
        );
        expect(
          (await persisted(api, medications.adminToken, id)).manufacturer,
          'a primeira gravação vale; a segunda não é salva',
        ).toBe(firstSave.manufacturer);
      },
    );
  },
);
