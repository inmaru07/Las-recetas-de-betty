// Pruebas unitarias del historial Deshacer/Rehacer con Stack (historia H3.2).
import { describe, expect, it } from 'vitest';
import { RecipeHistory, type RecipeHistoryApi } from '../../src/recipes/recipe-history.ts';
import type { Recipe, RecipeInput } from '../../src/recipes/recipe.model.ts';

function createMemoryApi() {
  let nextId = 10;
  const createdCalls: RecipeInput[] = [];
  const removedIds: number[] = [];

  const api: RecipeHistoryApi = {
    async create(input) {
      createdCalls.push(input);
      nextId += 1;
      return {
        id: nextId,
        ...input,
        createdAt: '2026-12-13T00:00:00.000Z',
      };
    },
    async remove(id) {
      removedIds.push(id);
    },
  };

  return { api, createdCalls, removedIds };
}

const sampleRecipe: Recipe = {
  id: 1,
  categoryId: 1,
  title: 'Brownies de cacao',
  description: 'Brownies húmedos de chocolate oscuro casero.',
  prepMinutes: 35,
  baseServings: 8,
  instructions: 'Derretir chocolate con mantequilla, mezclar y hornear.',
  createdAt: '2026-12-13T00:00:00.000Z',
};

describe('RecipeHistory con Stack (H3.2)', () => {
  it('deshace y rehace la creación actualizando el nuevo ID restaurado', async () => {
    const history = new RecipeHistory();
    const { api, removedIds } = createMemoryApi();

    history.recordCreate(sampleRecipe);
    expect(history.canUndo).toBe(true);
    expect(history.canRedo).toBe(false);

    const undone = await history.undo([sampleRecipe], api);
    expect(undone?.recipes).toEqual([]);
    expect(removedIds).toEqual([1]);
    expect(history.canUndo).toBe(false);
    expect(history.canRedo).toBe(true);

    const redone = await history.redo([], api);
    expect(redone?.recipes).toHaveLength(1);
    expect(redone?.recipes[0]?.id).toBe(11);
    expect(history.canUndo).toBe(true);

    // Al volver a deshacer, elimina el ID 11 recién recreado (no el antiguo 1)
    const undoneAgain = await history.undo(redone!.recipes, api);
    expect(undoneAgain?.recipes).toEqual([]);
    expect(removedIds).toEqual([1, 11]);
  });

  it('deshace una eliminación restaurando la receta y limpia redoStack tras nueva acción', async () => {
    const history = new RecipeHistory();
    const { api } = createMemoryApi();

    history.recordDelete(sampleRecipe);
    const undone = await history.undo([], api);
    expect(undone?.recipes[0]?.title).toBe(sampleRecipe.title);
    expect(history.canRedo).toBe(true);

    history.recordCreate({ ...sampleRecipe, title: 'Galletas nuevas' });
    expect(history.canRedo).toBe(false);
  });
});
