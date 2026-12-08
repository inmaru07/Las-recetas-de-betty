// Modelo de la funcionalidad "categories": tipos estrictos y validación Zod.
import { z } from 'zod';

export const CategoryInput = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'El nombre de la categoría debe tener al menos 2 caracteres')
    .max(60, 'Máximo 60 caracteres'),
  slug: z
    .string()
    .trim()
    .min(2, 'El slug debe tener al menos 2 caracteres')
    .max(80, 'Máximo 80 caracteres')
    .regex(/^[a-z0-9-]+$/, 'El slug solo permite minúsculas, números y guiones'),
});

export type CategoryInput = z.infer<typeof CategoryInput>;

export type Category = {
  id: number;
  name: string;
  slug: string;
  createdAt: string;
};
