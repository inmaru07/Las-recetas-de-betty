// Rutas REST para /api/categories.
import { Router, type NextFunction, type Request, type Response } from 'express';
import type { Category } from './category.model.ts';
import type { CategoryRepository } from './category.repository.ts';

export function createCategoryRouter(repository: CategoryRepository): Router {
  const router = Router();

  router.get('/', async (_req: Request, res: Response<Category[]>, next: NextFunction) => {
    try {
      res.json(await repository.list());
    } catch (error) {
      next(error);
    }
  });

  return router;
}
