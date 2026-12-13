// Pantalla de la funcionalidad "recipes": TypeScript + DOM, sin framework.
import { categoryApi } from '../categories/category.api.ts';
import type { Category } from '../categories/category.model.ts';
import { recipeApi } from './recipe.api.ts';
import { RecipeHistory } from './recipe-history.ts';
import type { Recipe } from './recipe.model.ts';

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`No existe el elemento #${id}`);
  return element as T;
}

function isEditableTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

export function startRecipeView(): void {
  const form = byId<HTMLFormElement>('recipe-form');
  const categorySelect = byId<HTMLSelectElement>('recipe-category');
  const titleInput = byId<HTMLInputElement>('recipe-title');
  const descriptionInput = byId<HTMLTextAreaElement>('recipe-description');
  const prepInput = byId<HTMLInputElement>('recipe-prep');
  const servingsInput = byId<HTMLInputElement>('recipe-servings');
  const instructionsInput = byId<HTMLTextAreaElement>('recipe-instructions');
  const formError = byId<HTMLParagraphElement>('form-error');
  const list = byId<HTMLUListElement>('recipe-list');
  const count = byId<HTMLSpanElement>('recipe-count');
  const emptyState = byId<HTMLParagraphElement>('empty-state');
  const undoButton = byId<HTMLButtonElement>('undo-btn');
  const redoButton = byId<HTMLButtonElement>('redo-btn');
  const historyStatus = byId<HTMLParagraphElement>('history-status');
  const csvFileInput = byId<HTMLInputElement>('csv-file');
  const importCsvButton = byId<HTMLButtonElement>('import-csv-btn');
  const csvSummary = byId<HTMLParagraphElement>('csv-summary');
  const csvErrorsList = byId<HTMLUListElement>('csv-errors');

  const history = new RecipeHistory();
  let categories: Category[] = [];
  let recipes: Recipe[] = [];
  let historyBusy = false;

  function renderCategories(): void {
    categorySelect.replaceChildren(
      ...categories.map((category) => {
        const option = document.createElement('option');
        option.value = String(category.id);
        option.textContent = category.name;
        return option;
      }),
    );
  }

  function syncHistoryControls(message?: string): void {
    undoButton.disabled = historyBusy || !history.canUndo;
    redoButton.disabled = historyBusy || !history.canRedo;
    if (message !== undefined) {
      historyStatus.textContent = message;
    }
  }

  function renderRecipes(): void {
    const categoryNames = new Map(categories.map((c) => [c.id, c.name]));

    list.replaceChildren(
      ...recipes.map((recipe) => {
        const item = document.createElement('li');
        item.className = 'recipe-item';

        const info = document.createElement('div');
        info.className = 'recipe-info';

        const title = document.createElement('strong');
        title.textContent = recipe.title;

        const meta = document.createElement('span');
        meta.className = 'muted';
        const catName = categoryNames.get(recipe.categoryId) ?? 'Pastelería';
        meta.textContent = `${catName} · ${recipe.prepMinutes} min · ${recipe.baseServings} porciones`;

        const desc = document.createElement('p');
        desc.className = 'recipe-desc';
        desc.textContent = recipe.description;

        info.append(title, meta, desc);

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'link';
        remove.textContent = 'Eliminar';
        remove.setAttribute('aria-label', `Eliminar ${recipe.title}`);
        remove.addEventListener('click', () => void removeRecipe(recipe));

        item.append(info, remove);
        return item;
      }),
    );

    count.textContent = `(${recipes.length})`;
    emptyState.hidden = recipes.length > 0;
    syncHistoryControls();
  }

  async function load(): Promise<void> {
    const [loadedCategories, loadedRecipes] = await Promise.all([
      categoryApi.list(),
      recipeApi.list(),
    ]);
    categories = loadedCategories;
    recipes = loadedRecipes;
    renderCategories();
    renderRecipes();
  }

  async function removeRecipe(recipe: Recipe): Promise<void> {
    await recipeApi.remove(recipe.id);
    recipes = recipes.filter((r) => r.id !== recipe.id);
    history.recordDelete(recipe);
    syncHistoryControls(`Eliminada "${recipe.title}". Puedes deshacer con Ctrl+Z.`);
    renderRecipes();
  }

  async function runHistory(direction: 'undo' | 'redo'): Promise<void> {
    if (historyBusy) return;
    historyBusy = true;
    syncHistoryControls();
    try {
      const result =
        direction === 'undo'
          ? await history.undo(recipes, recipeApi)
          : await history.redo(recipes, recipeApi);
      if (result) {
        recipes = result.recipes;
        historyStatus.textContent = result.message;
        renderRecipes();
      }
    } catch (error) {
      formError.textContent =
        error instanceof Error ? error.message : 'No se pudo aplicar el historial';
    } finally {
      historyBusy = false;
      syncHistoryControls();
    }
  }

  undoButton.addEventListener('click', () => void runHistory('undo'));
  redoButton.addEventListener('click', () => void runHistory('redo'));

  importCsvButton.addEventListener('click', async () => {
    csvSummary.textContent = '';
    csvErrorsList.replaceChildren();
    csvErrorsList.hidden = true;

    const file = csvFileInput.files?.[0];
    if (!file) {
      csvSummary.textContent = 'Selecciona un archivo .csv para importar.';
      return;
    }

    importCsvButton.disabled = true;
    try {
      const result = await recipeApi.importCsv(await file.text());
      csvSummary.textContent = `Importadas: ${result.importedCount} · Errores: ${result.errorCount}`;
      if (result.errors.length > 0) {
        csvErrorsList.replaceChildren(
          ...result.errors.map((err) => {
            const li = document.createElement('li');
            li.textContent = `Línea ${err.line}: ${err.message}`;
            return li;
          }),
        );
        csvErrorsList.hidden = false;
      }
      await load();
    } catch (error) {
      csvSummary.textContent =
        error instanceof Error ? error.message : 'No se pudo importar el CSV';
    } finally {
      importCsvButton.disabled = false;
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!(event.ctrlKey || event.metaKey) || isEditableTarget(event.target)) {
      return;
    }
    const key = event.key.toLowerCase();
    if (key === 'z' && !event.shiftKey) {
      if (!history.canUndo) return;
      event.preventDefault();
      void runHistory('undo');
    } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
      if (!history.canRedo) return;
      event.preventDefault();
      void runHistory('redo');
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    formError.textContent = '';

    try {
      const created = await recipeApi.create({
        categoryId: Number(categorySelect.value || 1),
        title: titleInput.value,
        description: descriptionInput.value,
        prepMinutes: Number(prepInput.value),
        baseServings: Number(servingsInput.value),
        instructions: instructionsInput.value,
      });
      recipes = [created, ...recipes];
      history.recordCreate(created);
      titleInput.value = '';
      descriptionInput.value = '';
      instructionsInput.value = '';
      syncHistoryControls(`Guardada "${created.title}". Puedes deshacer con Ctrl+Z.`);
      renderRecipes();
    } catch (error) {
      formError.textContent = error instanceof Error ? error.message : 'No se pudo guardar la receta';
    }
  });

  load().catch(() => {
    formError.textContent = 'No se pudo conectar con la API. ¿Está corriendo `npm run dev`?';
  });
}
