// Pruebas unitarias de importación y exportación CSV con 1.000 filas (historia H5.3).
import { describe, expect, it } from 'vitest';
import { parseRecipesCsv, serializeRecipesCsv } from '../../src/recipes/recipe.csv.ts';
import type { Recipe } from '../../src/recipes/recipe.model.ts';

describe('Recetas CSV (H5.3)', () => {
  it('serializa recetas escapando comas y comillas correctamente', () => {
    const recipes: Recipe[] = [
      {
        id: 1,
        categoryId: 1,
        title: 'Torta "Tres Leches", clásica',
        description: 'Bizcocho esponjoso bañado en tres leches.',
        prepMinutes: 50,
        baseServings: 10,
        instructions: 'Hornear el bizcocho, pinchar y bañar con las leches.',
        createdAt: '2026-12-13T00:00:00.000Z',
      },
    ];

    const csv = serializeRecipesCsv(recipes);
    const parsed = parseRecipesCsv(csv);
    expect(parsed.errors).toEqual([]);
    expect(parsed.validRows).toHaveLength(1);
    expect(parsed.validRows[0]?.data.title).toBe('Torta "Tres Leches", clásica');
  });

  it('importa 1.000 filas válidas y reporta errores línea por línea', () => {
    const lines = ['categoryId,title,description,prepMinutes,baseServings,instructions'];
    for (let i = 1; i <= 1000; i += 1) {
      lines.push(
        `1,Receta CSV #${i},Descripción dulce de prueba número ${i}.,30,8,Mezclar todos los ingredientes y hornear.`,
      );
    }
    // Línea 1002: título muy corto y porciones 0
    lines.push('1,A,Corta,0,0,Nada');
    // Línea 1003: faltan columnas
    lines.push('1,Incompleta');

    const { validRows, errors } = parseRecipesCsv(lines.join('\n'));
    expect(validRows).toHaveLength(1000);
    expect(errors).toHaveLength(2);
    expect(errors[0]?.line).toBe(1002);
    expect(errors[1]?.line).toBe(1003);
    expect(errors[1]?.message).toContain('6 columnas');
  });
});
