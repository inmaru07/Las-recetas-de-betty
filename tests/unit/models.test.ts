// Pruebas unitarias de los esquemas Zod y tipos compartidos (historia H2.4).
import { describe, expect, it } from 'vitest';
import { CategoryInput } from '../../src/categories/category.model.ts';
import { IngredientInput, normalizeIngredientName } from '../../src/ingredients/ingredient.model.ts';
import { RecipeInput } from '../../src/recipes/recipe.model.ts';
import { ScaleRecipeInput } from '../../src/scalings/scaling.model.ts';
import { ShoppingListInput } from '../../src/shopping-lists/shopping-list.model.ts';

describe('Modelos de dominio y esquemas Zod (H2.4)', () => {
  it('valida una categoría correcta y rechaza slugs inválidos', () => {
    expect(CategoryInput.parse({ name: 'Brownies', slug: 'brownies' })).toEqual({
      name: 'Brownies',
      slug: 'brownies',
    });
    expect(() => CategoryInput.parse({ name: 'Brownies', slug: 'Con Espacios' })).toThrow();
  });

  it('normaliza ingredientes sin acentos ni espacios extra', () => {
    expect(normalizeIngredientName('  Azúcar Glas  ')).toBe('azucar glas');
    expect(IngredientInput.parse({ name: 'Harina de trigo', defaultUnit: 'g' })).toEqual({
      name: 'Harina de trigo',
      defaultUnit: 'g',
    });
  });

  it('valida una receta completa y rechaza porciones o títulos inválidos', () => {
    const valid = RecipeInput.parse({
      categoryId: 1,
      title: 'Brownies de cacao',
      description: 'Receta clásica húmeda de chocolate oscuro.',
      prepMinutes: 35,
      baseServings: 8,
      instructions: 'Mezclar ingredientes y hornear durante 25 minutos.',
    });
    expect(valid.baseServings).toBe(8);
    expect(() =>
      RecipeInput.parse({
        categoryId: 1,
        title: 'A',
        description: 'Corta',
        prepMinutes: 0,
        baseServings: 0,
        instructions: 'Nada',
      }),
    ).toThrow();
  });

  it('valida escalado y listas de compras con al menos una receta', () => {
    expect(ScaleRecipeInput.parse({ recipeId: 1, targetServings: 16 })).toEqual({
      recipeId: 1,
      targetServings: 16,
    });
    expect(
      ShoppingListInput.parse({
        name: 'Merienda de domingo',
        items: [{ recipeId: 1, targetServings: 12 }],
      }).items,
    ).toHaveLength(1);
    expect(() => ShoppingListInput.parse({ name: 'Vacía', items: [] })).toThrow();
  });
});
