// Modelo de la funcionalidad "shopping-lists": tipos estrictos y validaciones para listas consolidadas.
import { z } from 'zod';

export const ShoppingListRecipeInput = z.object({
  recipeId: z.number().int().positive(),
  targetServings: z
    .number()
    .int()
    .min(1, 'Las porciones objetivo deben ser mayores a 0')
    .max(200, 'Máximo 200 porciones'),
});

export type ShoppingListRecipeInput = z.infer<typeof ShoppingListRecipeInput>;

export const ShoppingListInput = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'El nombre de la lista debe tener al menos 2 caracteres')
    .max(100, 'Máximo 100 caracteres'),
  items: z.array(ShoppingListRecipeInput).min(1, 'Agrega al menos una receta'),
});

export type ShoppingListInput = z.infer<typeof ShoppingListInput>;

export type ConsolidatedIngredient = {
  ingredientId: number;
  name: string;
  normalizedKey: string;
  totalQuantity: number;
  unit: string;
};

export type ShoppingList = {
  id: number;
  name: string;
  createdAt: string;
  consolidatedIngredients: ConsolidatedIngredient[];
};
