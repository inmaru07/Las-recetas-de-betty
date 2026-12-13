// Modelo de la funcionalidad "recipes": tipos estrictos y validación Zod compartidos entre API y frontend.
import { z } from 'zod';

export const RecipeInput = z.object({
  categoryId: z.number().int().positive('La categoría es obligatoria'),
  title: z
    .string()
    .trim()
    .min(2, 'El título debe tener al menos 2 caracteres')
    .max(120, 'Máximo 120 caracteres'),
  description: z
    .string()
    .trim()
    .min(10, 'La descripción debe tener al menos 10 caracteres')
    .max(500, 'Máximo 500 caracteres'),
  prepMinutes: z
    .number()
    .int()
    .min(1, 'El tiempo de preparación debe ser al menos 1 minuto')
    .max(1440, 'Máximo 1440 minutos'),
  baseServings: z
    .number()
    .int()
    .min(1, 'Las porciones base deben ser al menos 1')
    .max(200, 'Máximo 200 porciones'),
  instructions: z
    .string()
    .trim()
    .min(10, 'Las instrucciones deben tener al menos 10 caracteres'),
});

export type RecipeInput = z.infer<typeof RecipeInput>;

export type RecipeIngredientItem = {
  ingredientId: number;
  name: string;
  amount: number;
  unit: string;
};

export type Recipe = {
  id: number;
  categoryId: number;
  title: string;
  description: string;
  prepMinutes: number;
  baseServings: number;
  instructions: string;
  createdAt: string;
};

export type RecipeWithIngredients = Recipe & {
  ingredients: RecipeIngredientItem[];
};

export type CsvImportError = {
  line: number;
  message: string;
};

export type CsvImportResult = {
  importedCount: number;
  errorCount: number;
  errors: CsvImportError[];
};
