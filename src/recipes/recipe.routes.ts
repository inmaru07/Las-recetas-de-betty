// Rutas REST para /api/recipes: listar, respaldo JSON, ver, crear, editar y borrar (H5.1 / H5.2).
import { Router, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import type { OperationLog } from '../shared/operation-log.ts';
import { parseRecipesCsv, serializeRecipesCsv } from './recipe.csv.ts';
import { RecipeInput, type Recipe } from './recipe.model.ts';
import type { RecipeRepository } from './recipe.repository.ts';

const CsvImportBody = z.object({
  csv: z.string().trim().min(1, 'El archivo CSV está vacío'),
});

function parseId(rawId: string | string[] | undefined): number | null {
  if (typeof rawId !== 'string') {
    return null;
  }
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

function isForeignKeyError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === '23503';
}

export function createRecipeRouter(
  repository: RecipeRepository,
  operationLog?: OperationLog,
): Router {
  const router = Router();

  router.get('/', async (_req: Request, res: Response<Recipe[]>, next: NextFunction) => {
    try {
      res.json(await repository.list());
    } catch (error) {
      next(error);
    }
  });

  router.get('/backup.json', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const recipes = await repository.list();
      await operationLog?.write({
        action: 'backup',
        entity: 'recipes',
        detail: `${recipes.length} recetas respaldadas en JSON`,
      });
      res
        .type('application/json; charset=utf-8')
        .setHeader('Content-Disposition', 'attachment; filename="recetas-respaldo.json"')
        .send(JSON.stringify({ exportedAt: new Date().toISOString(), recipes }, null, 2));
    } catch (error) {
      next(error);
    }
  });

  router.get('/export.csv', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const recipes = await repository.list();
      await operationLog?.write({
        action: 'export_csv',
        entity: 'recipes',
        detail: `${recipes.length} recetas exportadas a CSV`,
      });
      res
        .type('text/csv; charset=utf-8')
        .setHeader('Content-Disposition', 'attachment; filename="recetas-betty.csv"')
        .send(serializeRecipesCsv(recipes));
    } catch (error) {
      next(error);
    }
  });

  router.post('/import', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { csv } = CsvImportBody.parse(req.body);
      const { validRows, errors } = parseRecipesCsv(csv);
      const validCategoryIds = await repository.listCategoryIds();

      const acceptedInputs = [];
      for (const row of validRows) {
        if (!validCategoryIds.has(row.data.categoryId)) {
          errors.push({
            line: row.line,
            message: `La categoría ${row.data.categoryId} no existe`,
          });
          continue;
        }
        acceptedInputs.push(row.data);
      }

      errors.sort((a, b) => a.line - b.line);
      const inserted = await repository.createMany(acceptedInputs);

      await operationLog?.write({
        action: 'import_csv',
        entity: 'recipes',
        detail: `${inserted.length} importadas, ${errors.length} errores`,
      });

      res.status(200).json({
        importedCount: inserted.length,
        errorCount: errors.length,
        errors,
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'ID de receta no válido' });
        return;
      }
      const recipe = await repository.getById(id);
      if (!recipe) {
        res.status(404).json({ error: 'Receta no encontrada' });
        return;
      }
      res.json(recipe);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = RecipeInput.parse(req.body);
      const created = await repository.create(parsed);
      await operationLog?.write({ action: 'create', entity: 'recipes', id: created.id });
      res.status(201).json(created);
    } catch (error) {
      if (isForeignKeyError(error)) {
        res.status(400).json({ error: 'La categoría seleccionada no existe' });
        return;
      }
      next(error);
    }
  });

  router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'ID de receta no válido' });
        return;
      }
      const parsed = RecipeInput.parse(req.body);
      const updated = await repository.update(id, parsed);
      if (!updated) {
        res.status(404).json({ error: 'Receta no encontrada' });
        return;
      }
      await operationLog?.write({ action: 'update', entity: 'recipes', id: updated.id });
      res.json(updated);
    } catch (error) {
      if (isForeignKeyError(error)) {
        res.status(400).json({ error: 'La categoría seleccionada no existe' });
        return;
      }
      next(error);
    }
  });

  router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'ID de receta no válido' });
        return;
      }
      const deleted = await repository.remove(id);
      if (!deleted) {
        res.status(404).json({ error: 'Receta no encontrada' });
        return;
      }
      await operationLog?.write({ action: 'delete', entity: 'recipes', id });
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  return router;
}
