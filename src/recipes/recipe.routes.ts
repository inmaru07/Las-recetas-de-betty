// Rutas REST para /api/recipes: listar, ver, crear, editar y borrar (historia H5.1).
import { Router, type NextFunction, type Request, type Response } from 'express';
import { RecipeInput, type Recipe } from './recipe.model.ts';
import type { RecipeRepository } from './recipe.repository.ts';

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

export function createRecipeRouter(repository: RecipeRepository): Router {
  const router = Router();

  router.get('/', async (_req: Request, res: Response<Recipe[]>, next: NextFunction) => {
    try {
      res.json(await repository.list());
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
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  return router;
}
