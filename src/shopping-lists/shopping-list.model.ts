// Modelo de la funcionalidad "shopping-lists": tipos y validaciones para listas consolidadas.
import { z } from 'zod';

export const ShoppingListRecipeInput = z.object({
  recipeId: z.number().int().positive(),
  targetServings: z.number().int().positive('Las porciones objetivo deben ser mayores a 0'),
});

export const ShoppingListInput = z.object({
  name: z.string().trim().min(1, 'El nombre de la lista es obligatorio').max(120, 'Máximo 120 caracteres'),
  items: z.array(ShoppingListRecipeInput).min(1, 'Agrega al menos una receta'),
});

export type ShoppingListInput = z.infer<typeof ShoppingListInput>;

export type ConsolidatedIngredient = {
  ingredientId: number;
  name: string;
  totalQuantity: number;
  unit: string;
};

export type ShoppingList = {
  id: number;
  name: string;
  createdAt: string;
  consolidatedIngredients: ConsolidatedIngredient[];
};