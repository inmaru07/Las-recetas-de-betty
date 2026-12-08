// Pantalla de la funcionalidad "recipes": TypeScript + DOM, sin framework.
import { categoryApi } from '../categories/category.api.ts';
import type { Category } from '../categories/category.model.ts';
import { recipeApi } from './recipe.api.ts';
import type { Recipe } from './recipe.model.ts';

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`No existe el elemento #${id}`);
  return element as T;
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

  let categories: Category[] = [];
  let recipes: Recipe[] = [];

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
    renderRecipes();
  }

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
      titleInput.value = '';
      descriptionInput.value = '';
      instructionsInput.value = '';
      renderRecipes();
    } catch (error) {
      formError.textContent = error instanceof Error ? error.message : 'No se pudo guardar la receta';
    }
  });

  load().catch(() => {
    formError.textContent = 'No se pudo conectar con la API. ¿Está corriendo `npm run dev`?';
  });
}
