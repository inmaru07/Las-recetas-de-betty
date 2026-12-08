// Repositorio de categorías: SQL escrito a mano y parametrizado contra PostgreSQL.
import type { Pool } from '../shared/db.ts';
import type { Category } from './category.model.ts';

type CategoryRow = {
  id: number;
  name: string;
  slug: string;
  created_at: Date | string;
};

function mapRow(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

export function createCategoryRepository(pool: Pool) {
  return {
    async list(): Promise<Category[]> {
      const { rows } = await pool.query<CategoryRow>(
        'SELECT id, name, slug, created_at FROM categories ORDER BY id ASC',
      );
      return rows.map(mapRow);
    },
  };
}

export type CategoryRepository = ReturnType<typeof createCategoryRepository>;
