// Modelo de la funcionalidad "ingredients": tipos estrictos, validación y normalización para hash.
import { z } from 'zod';

export function normalizeIngredientName(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export const IngredientInput = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre del ingrediente es obligatorio')
    .max(100, 'Máximo 100 caracteres'),
  defaultUnit: z
    .string()
    .trim()
    .min(1, 'La unidad base es obligatoria')
    .max(20, 'Máximo 20 caracteres'),
});

export type IngredientInput = z.infer<typeof IngredientInput>;

export type Ingredient = {
  id: number;
  name: string;
  normalizedName: string;
  defaultUnit: string;
  createdAt: string;
};
