import type { Page } from '@playwright/test';
import type { MedicationPayload } from '../data/medications.ts';

/** Ações e locators da lista e do cadastro de medicamentos; asserções ficam nos testes. */
export class MedicationsPage {
  readonly table;
  readonly createButton;
  readonly dialog;
  readonly name;
  readonly ingredient;
  readonly dosage;
  readonly unit;
  readonly category;
  readonly presentation;
  readonly manufacturer;
  readonly submit;
  readonly successMessage;
  readonly duplicateMessage;
  readonly formError;
  readonly search;
  readonly rowNames;
  readonly emptyState;
  readonly listError;
  readonly pagination;
  readonly itemsPerPage;
  readonly totalCount;
  readonly previousPage;
  readonly nextPage;
  readonly editDialog;
  readonly editName;
  readonly editIngredient;
  readonly editDosage;
  readonly editUnit;
  readonly editCategory;
  readonly editPresentation;
  readonly editManufacturer;
  readonly saveChanges;
  readonly editError;

  constructor(private readonly page: Page) {
    // data-state indica quando a lista terminou de carregar (sem papel ARIA equivalente).
    this.table = page.getByTestId('medications-table');
    // exact: texto da história; o botão decorativo antigo ("Novo medicamento") não pode passar.
    this.createButton = page.getByRole('button', { name: 'Novo Medicamento', exact: true });
    this.dialog = page.getByRole('dialog', { name: 'Novo medicamento' });
    this.name = this.dialog.getByLabel('Nome do medicamento');
    // Âncora: "Adicionar princípio ativo" (botão) também contém o texto.
    this.ingredient = this.dialog.getByLabel(/^Princípio ativo/);
    this.dosage = this.dialog.getByLabel('Dosagem');
    this.unit = this.dialog.getByLabel('Unidade de medida');
    this.category = this.dialog.getByLabel('Categoria');
    this.presentation = this.dialog.getByLabel('Forma de apresentação');
    this.manufacturer = this.dialog.getByLabel('Fabricante do medicamento');
    this.submit = this.dialog.getByRole('button', { name: 'Cadastrar' });
    // O texto do toast é dividido em vários elementos; o test id o reúne.
    this.successMessage = page.getByTestId('medications-success-toast-message');
    this.duplicateMessage = page.getByTestId('medications-duplicate-toast-message');
    // Alerta da própria aplicação no formulário (role="alert"), exibido antes de enviar.
    this.formError = this.dialog.getByTestId('medications-create-error');
    this.search = page.getByRole('searchbox', {
      name: 'Pesquisar por código, categoria ou descrição',
    });
    // Nome comercial de cada linha, na ordem exibida (a célula também traz a composição).
    this.rowNames = page.getByTestId('medications-cell-name');
    this.emptyState = page.getByText('Nenhum medicamento encontrado.');
    this.listError = page.getByTestId('medications-list-error');
    this.pagination = page.getByTestId('medications-pagination');
    this.itemsPerPage = this.pagination.getByRole('combobox');
    this.totalCount = page.getByTestId('medications-total-count');
    // Botões só com ícone, sem nome acessível: test id é o único seletor estável.
    this.previousPage = page.getByTestId('medications-previous-page');
    this.nextPage = page.getByTestId('medications-next-page');
    // Edição (SCRUM-23): o mesmo formulário do cadastro, com outro título e outro botão.
    this.editDialog = page.getByRole('dialog', { name: 'Editar medicamento' });
    this.editName = this.editDialog.getByLabel('Nome do medicamento');
    this.editIngredient = this.editDialog.getByLabel(/^Princípio ativo/);
    this.editDosage = this.editDialog.getByLabel('Dosagem');
    this.editUnit = this.editDialog.getByLabel('Unidade de medida');
    this.editCategory = this.editDialog.getByLabel('Categoria');
    this.editPresentation = this.editDialog.getByLabel('Forma de apresentação');
    this.editManufacturer = this.editDialog.getByLabel('Fabricante do medicamento');
    this.saveChanges = this.editDialog.getByRole('button', { name: 'Salvar alterações' });
    this.editError = this.editDialog.getByTestId('medications-create-error');
  }

  /** Ícone de lápis da linha: uma imagem clicável com o texto alternativo "Edit" (PR #12). */
  editIconOf(name: string) {
    return this.rowWithName(name).getByRole('img', { name: 'Edit' });
  }

  numberButton(pageNumber: number) {
    return this.pagination.getByRole('button', { name: String(pageNumber), exact: true });
  }

  /** Abre a lista já filtrada: isola a massa do teste dos demais cadastros do banco. */
  async openFiltered(term: string) {
    await this.open();
    await this.search.fill(term);
  }

  async open() {
    await this.page.goto('/medicamentos');
  }

  rowWithName(name: string) {
    return this.table.getByRole('row').filter({ hasText: name });
  }

  categoryOf(name: string) {
    return this.rowWithName(name).getByTestId('medications-cell-category');
  }

  dosageOf(name: string) {
    return this.rowWithName(name).getByTestId('medications-cell-dosage');
  }

  /**
   * Preenche o formulário; um campo com `undefined` fica vazio. `typedDosage` digita a dosagem
   * tecla por tecla, como o usuário (ex.: "500,5"), no lugar do número de `data`.
   */
  async fill(data: Partial<MedicationPayload>, typedDosage?: string) {
    const ingredient = data.activeIngredient?.[0];
    if (data.medicationName !== undefined) await this.name.fill(data.medicationName);
    if (ingredient?.name !== undefined) await this.ingredient.fill(ingredient.name);
    if (typedDosage !== undefined) await this.dosage.pressSequentially(typedDosage);
    else if (ingredient?.dosage !== undefined) await this.dosage.fill(String(ingredient.dosage));
    if (ingredient?.unitMeasurement !== undefined)
      await this.unit.selectOption(ingredient.unitMeasurement);
    if (data.category !== undefined) await this.category.selectOption(data.category);
    if (data.presentationFormat !== undefined)
      await this.presentation.selectOption(data.presentationFormat);
    if (data.manufacturer !== undefined) await this.manufacturer.fill(data.manufacturer);
  }
}
