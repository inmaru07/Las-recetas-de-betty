// Modelo de la funcionalidad "recipes": tipos y validaciones compartidos entre API y frontend.
import { z } from 'zod';

export const RecipeInput = z.object({
  title: z.string().trim().min(1, 'El título es obligatorio').max(150, 'Máximo 150 caracteres'),
  description: z.string().trim().optional(),
  baseServings: z.number().int().positive('Las porciones base deben ser mayores a 0'),
  prepMinutes: z.number().int().min(0).default(0),
  categoryId: z.number().int().positive().nullable().optional(),
});

export type RecipeInput = z.infer<typeof RecipeInput>;

export type RecipeIngredientItem = {
  ingredientId: number;
  name: string;
  quantity: number;
  unit: string;
};

export type Recipe = {
  id: number;
  title: string;
  description: string | null;
  baseServings: number;
  prepMinutes: number;
  categoryId: number | null;
  createdAt: string;
  ingredients?: RecipeIngredientItem[];
};