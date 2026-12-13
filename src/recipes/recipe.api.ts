// Llamadas del frontend a la API de recetas usando los tipos compartidos de recipe.model.ts.
import { request } from '../shared/http-client.ts';
import type { CsvImportResult, Recipe, RecipeInput } from './recipe.model.ts';

export const recipeApi = {
  list: () => request<Recipe[]>('/recipes'),
  get: (id: number) => request<Recipe>(`/recipes/${id}`),
  create: (input: RecipeInput) =>
    request<Recipe>('/recipes', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: RecipeInput) =>
    request<Recipe>(`/recipes/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  remove: (id: number) => request<void>(`/recipes/${id}`, { method: 'DELETE' }),
  importCsv: (csv: string) =>
    request<CsvImportResult>('/recipes/import', {
      method: 'POST',
      body: JSON.stringify({ csv }),
    }),
};
