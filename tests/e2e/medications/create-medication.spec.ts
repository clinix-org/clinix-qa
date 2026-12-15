import { test, expect } from '../../../src/fixtures/test.ts';
import { newMedication } from '../../../src/data/medications.ts';

const story = { type: 'story', description: 'SCRUM-21' };
const DUPLICATE_MESSAGE = 'Medicamento já cadastrado.';

test.describe(
  'Cadastro de medicamentos › acesso ao cadastro',
  { tag: ['@ui', '@critical'], annotation: story },
  () => {
    test(
      'deve exibir "Novo Medicamento" quando o ADMIN abre a lista',
      { tag: '@smoke' },
      async ({ signInAs, medicationsPage }) => {
        await signInAs('admin');

        await medicationsPage.open();

        await expect(medicationsPage.createButton).toBeVisible();
        await expect(medicationsPage.createButton).toBeEnabled();
      },
    );

    test(
      'não deve exibir "Novo Medicamento" quando o USER abre a lista',
      { tag: ['@regression', '@security'] },
      async ({ signInAs, medicationsPage }) => {
        await signInAs('user');

        await medicationsPage.open();

        // Espera a lista terminar de carregar: a ausência do botão só vale com a tela pronta.
        await expect(medicationsPage.table).toHaveAttribute('data-state', /^(ready|empty)$/);
        await expect(medicationsPage.createButton).toHaveCount(0);
      },
    );
  },
);

test.describe(
  'Cadastro de medicamentos › formulário',
  { tag: ['@ui', '@regression'], annotation: story },
  () => {
    test.beforeEach(async ({ signInAs, medicationsPage }) => {
      await signInAs('admin');
      await medicationsPage.open();
      await medicationsPage.createButton.click();
    });

    test('deve apresentar os campos obrigatórios e as listas de opções quando o formulário abre', async ({
      medicationsPage: form,
    }) => {
      await expect(form.dialog).toBeVisible();
      await expect(form.name).toHaveAttribute('required');
      await expect(form.ingredient).toHaveAttribute('required');
      await expect(form.dosage).toHaveAttribute('required');
      await expect(form.unit).toHaveAttribute('required');
      await expect(form.category).toHaveAttribute('required');
      await expect(form.presentation).toHaveAttribute('required');
      await expect(form.manufacturer).toHaveAttribute('required');
      // Listas predefinidas, com exemplos citados na história ("ml" está em dúvida com o PO).
      await expect(form.unit).toHaveJSProperty('tagName', 'SELECT');
      await expect(form.unit).toContainText('mg — Miligrama');
      await expect(form.category).toHaveJSProperty('tagName', 'SELECT');
      await expect(form.category).toContainText('Antialérgico');
      await expect(form.presentation).toHaveJSProperty('tagName', 'SELECT');
      await expect(form.presentation).toContainText('Comprimido');
      await expect(form.presentation).toContainText('Gotas');
    });

    test('deve alertar e não enviar quando há campo obrigatório vazio', async ({
      medicationsPage: form,
      medications,
    }) => {
      const data = newMedication();
      medications.cleanupByName(data.medicationName);
      await form.fill({ ...data, manufacturer: undefined });

      await form.submit.click();

      // O alerta é o balão nativo do navegador: não fica no DOM, mas aparece em validationMessage.
      expect(
        await form.manufacturer.evaluate((el: HTMLInputElement) => el.validity.valueMissing),
      ).toBe(true);
      await expect(form.manufacturer).not.toHaveJSProperty('validationMessage', '');
      await expect(form.dialog).toBeVisible();
      expect(await medications.countByName(data.medicationName)).toBe(0);
    });

    test('deve aceitar no máximo 200 caracteres quando o nome digitado passa do limite', async ({
      medicationsPage: form,
    }) => {
      await form.name.fill('Q'.repeat(201));

      await expect(form.name).toHaveValue('Q'.repeat(200));
    });

    // Desde a correção do SCRUM-48 (frontend 04e733f) a dosagem é campo de texto: o navegador
    // não valida mais limite nem passo; quem alerta é a própria aplicação, antes de enviar.
    const acceptedDosages = [
      { condition: 'tem 12 dígitos inteiros', dosage: '999999999999' },
      { condition: 'tem 6 casas decimais', dosage: '1,123456' },
    ];
    for (const { condition, dosage } of acceptedDosages) {
      test(`deve aceitar o valor no campo quando a dosagem ${condition}`, async ({
        medicationsPage: form,
        medications,
      }) => {
        const data = newMedication();
        medications.cleanupByName(data.medicationName);
        await form.fill(data, dosage);

        await form.submit.click();

        await expect(form.successMessage).toBeVisible();
        await expect(form.formError).toHaveCount(0);
        expect(await medications.countByName(data.medicationName)).toBe(1);
      });
    }

    // Mensagens do código (oráculo a confirmar na história: RN03 e RNI03 pedem alerta antes de salvar).
    const LIMIT_ALERT = /12 dígitos inteiros e 6 decimais/;
    const rejectedDosages = [
      {
        condition: 'a dosagem tem 13 dígitos inteiros',
        dosage: '9999999999999',
        alert: LIMIT_ALERT,
      },
      { condition: 'a dosagem tem 7 casas decimais', dosage: '0,0000001', alert: LIMIT_ALERT },
      { condition: 'a dosagem é zero', dosage: '0', alert: /maior que zero/ },
    ];
    for (const { condition, dosage, alert } of rejectedDosages) {
      test(`deve alertar e não enviar quando ${condition}`, async ({
        page,
        medicationsPage: form,
        medications,
      }) => {
        const data = newMedication();
        medications.cleanupByName(data.medicationName);
        await form.fill(data, dosage);
        // A API devolve a mesma mensagem: só a ausência do POST prova que a tela barrou antes.
        const posts: string[] = [];
        page.on('request', (r) => {
          if (r.method() === 'POST' && r.url().includes('/medications')) posts.push(r.url());
        });

        await form.submit.click();

        await expect(form.formError).toHaveText(alert);
        expect(posts, 'a tela não pode enviar a dosagem inválida à API').toHaveLength(0);
        await expect(form.dosage, 'o campo não remove caracteres em silêncio').toHaveValue(dosage);
        await expect(form.dialog).toBeVisible();
        expect(await medications.countByName(data.medicationName)).toBe(0);
      });
    }
  },
);

test.describe(
  'Cadastro de medicamentos › salvar',
  { tag: ['@ui', '@critical'], annotation: story },
  () => {
    test.beforeEach(async ({ signInAs, medicationsPage }) => {
      await signInAs('admin');
      await medicationsPage.open();
    });

    test(
      'deve exibir sucesso e mostrar o medicamento na lista quando todos os campos são válidos',
      { tag: '@smoke' },
      async ({ medicationsPage: screen, medications }) => {
        const data = newMedication({
          activeIngredient: [{ name: 'Dipirona QA', dosage: 500, unitMeasurement: 'mg' }],
          category: 'ANALGESIC',
          presentationFormat: 'TABLET',
        });
        medications.cleanupByName(data.medicationName);
        await screen.createButton.click();
        await screen.fill(data);

        await screen.submit.click();

        await expect(screen.successMessage).toHaveText(
          `Medicamento ${data.medicationName} (comprimido, 500 mg) cadastrado com sucesso.`,
        );
        await expect(screen.dialog).toBeHidden();
        // Opção A do responsável (2026-11-29): a tela abre na última página, que muda quando
        // outros testes cadastram em paralelo; o item é localizado pela busca. A regra de abrir
        // a última página (RNI06) tem teste próprio, com a listagem controlada.
        await screen.search.fill(data.medicationName);
        await expect(screen.rowWithName(data.medicationName)).toBeVisible();
        expect(await medications.countByName(data.medicationName)).toBe(1);
      },
    );

    test(
      'deve preservar o valor decimal quando o ADMIN digita 500,5 na dosagem',
      // Regressão do Jira SCRUM-48 (corrigido no frontend 04e733f): 500,5 virava 5005 mg.
      { tag: '@regression' },
      async ({ medicationsPage: screen, medications }) => {
        const data = newMedication();
        medications.cleanupByName(data.medicationName);
        await screen.createButton.click();
        await screen.fill(data, '500,5');
        await expect(screen.dosage, 'a vírgula digitada permanece no campo').toHaveValue('500,5');

        await screen.submit.click();

        await expect(screen.successMessage).toContainText('500,5 mg');
        await screen.search.fill(data.medicationName);
        await expect(
          screen.dosageOf(data.medicationName),
          'a lista mostra o valor gravado, não 5.005 mg',
        ).toHaveText('500,5 mg');
      },
    );

    test(
      'deve exibir "Medicamento já cadastrado." quando o medicamento já existe',
      { tag: '@regression' },
      async ({ medicationsPage: screen, medications }) => {
        const data = newMedication();
        expect((await medications.create(medications.adminToken, data)).status()).toBe(201);
        await screen.createButton.click();
        await screen.fill(data);

        await screen.submit.click();

        await expect(screen.duplicateMessage).toHaveText(DUPLICATE_MESSAGE);
        await expect(screen.dialog, 'o formulário fica aberto para correção').toBeVisible();
        expect(await medications.countByName(data.medicationName)).toBe(1);
      },
    );
  },
);
