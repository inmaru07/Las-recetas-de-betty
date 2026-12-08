// Modelo de la funcionalidad "scalings": tipos estrictos para escalado de porciones.
import { z } from 'zod';

export const ScaleRecipeInput = z.object({
  recipeId: z.number().int().positive(),
  targetServings: z
    .number()
    .int()
    .min(1, 'Las porciones objetivo deben ser al menos 1')
    .max(200, 'Máximo 200 porciones'),
});

export type ScaleRecipeInput = z.infer<typeof ScaleRecipeInput>;

export type ScaledIngredient = {
  ingredientId: number;
  name: string;
  baseAmount: number;
  scaledAmount: number;
  unit: string;
};

export type ScaledRecipe = {
  recipeId: number;
  title: string;
  baseServings: number;
  targetServings: number;
  factor: number;
  ingredients: ScaledIngredient[];
};
