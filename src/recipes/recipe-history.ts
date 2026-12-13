// Historial Deshacer/Rehacer para recetas usando dos pilas LIFO (historia H3.2).
import { Stack } from '../shared/structures/stack.ts';
import type { Recipe, RecipeInput } from './recipe.model.ts';

export type RecipeAction =
  | { type: 'create'; recipe: Recipe }
  | { type: 'delete'; recipe: Recipe };

export type RecipeHistoryApi = {
  create(input: RecipeInput): Promise<Recipe>;
  remove(id: number): Promise<void>;
};

export type HistoryResult = {
  recipes: Recipe[];
  message: string;
};

function toRecipeInput(recipe: Recipe): RecipeInput {
  return {
    categoryId: recipe.categoryId,
    title: recipe.title,
    description: recipe.description,
    prepMinutes: recipe.prepMinutes,
    baseServings: recipe.baseServings,
    instructions: recipe.instructions,
  };
}

export class RecipeHistory {
  #undoStack = new Stack<RecipeAction>();
  #redoStack = new Stack<RecipeAction>();

  get canUndo(): boolean {
    return !this.#undoStack.isEmpty();
  }

  get canRedo(): boolean {
    return !this.#redoStack.isEmpty();
  }

  get undoCount(): number {
    return this.#undoStack.size;
  }

  get redoCount(): number {
    return this.#redoStack.size;
  }

  recordCreate(recipe: Recipe): void {
    this.#undoStack.push({ type: 'create', recipe });
    this.#redoStack.clear();
  }

  recordDelete(recipe: Recipe): void {
    this.#undoStack.push({ type: 'delete', recipe });
    this.#redoStack.clear();
  }

  async undo(currentRecipes: readonly Recipe[], api: RecipeHistoryApi): Promise<HistoryResult | null> {
    const action = this.#undoStack.pop();
    if (!action) return null;

    if (action.type === 'create') {
      await api.remove(action.recipe.id);
      this.#redoStack.push(action);
      return {
        recipes: currentRecipes.filter((r) => r.id !== action.recipe.id),
        message: `Se deshizo la creación de "${action.recipe.title}"`,
      };
    }

    const restored = await api.create(toRecipeInput(action.recipe));
    this.#redoStack.push({ type: 'delete', recipe: restored });
    return {
      recipes: [restored, ...currentRecipes],
      message: `Se restauró "${restored.title}"`,
    };
  }

  async redo(currentRecipes: readonly Recipe[], api: RecipeHistoryApi): Promise<HistoryResult | null> {
    const action = this.#redoStack.pop();
    if (!action) return null;

    if (action.type === 'create') {
      const recreated = await api.create(toRecipeInput(action.recipe));
      this.#undoStack.push({ type: 'create', recipe: recreated });
      return {
        recipes: [recreated, ...currentRecipes],
        message: `Se rehízo la creación de "${recreated.title}"`,
      };
    }

    await api.remove(action.recipe.id);
    this.#undoStack.push(action);
    return {
      recipes: currentRecipes.filter((r) => r.id !== action.recipe.id),
      message: `Se volvió a eliminar "${action.recipe.title}"`,
    };
  }
}
