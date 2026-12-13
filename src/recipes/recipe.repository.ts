// Repositorio de recetas: SQL escrito a mano y parametrizado ($1, $2...) contra PostgreSQL.
import type { Pool } from '../shared/db.ts';
import type { Recipe, RecipeInput } from './recipe.model.ts';

type RecipeRow = {
  id: number;
  category_id: number;
  title: string;
  description: string;
  prep_minutes: number;
  base_servings: number;
  instructions: string;
  created_at: Date | string;
};

const COLUMNS = 'id, category_id, title, description, prep_minutes, base_servings, instructions, created_at';

function mapRow(row: RecipeRow): Recipe {
  return {
    id: row.id,
    categoryId: row.category_id,
    title: row.title,
    description: row.description,
    prepMinutes: row.prep_minutes,
    baseServings: row.base_servings,
    instructions: row.instructions,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

export function createRecipeRepository(pool: Pool) {
  return {
    async list(): Promise<Recipe[]> {
      const { rows } = await pool.query<RecipeRow>(
        `SELECT ${COLUMNS}
         FROM recipes
         ORDER BY created_at DESC, id DESC
         LIMIT 500`,
      );
      return rows.map(mapRow);
    },

    async getById(id: number): Promise<Recipe | null> {
      const { rows } = await pool.query<RecipeRow>(
        `SELECT ${COLUMNS}
         FROM recipes
         WHERE id = $1`,
        [id],
      );
      const row = rows[0];
      return row ? mapRow(row) : null;
    },

    async create(input: RecipeInput): Promise<Recipe> {
      const { rows } = await pool.query<RecipeRow>(
        `INSERT INTO recipes (category_id, title, description, prep_minutes, base_servings, instructions)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING ${COLUMNS}`,
        [
          input.categoryId,
          input.title,
          input.description,
          input.prepMinutes,
          input.baseServings,
          input.instructions,
        ],
      );
      return mapRow(rows[0]!);
    },

    async update(id: number, input: RecipeInput): Promise<Recipe | null> {
      const { rows } = await pool.query<RecipeRow>(
        `UPDATE recipes
         SET category_id = $1,
             title = $2,
             description = $3,
             prep_minutes = $4,
             base_servings = $5,
             instructions = $6
         WHERE id = $7
         RETURNING ${COLUMNS}`,
        [
          input.categoryId,
          input.title,
          input.description,
          input.prepMinutes,
          input.baseServings,
          input.instructions,
          id,
        ],
      );
      const row = rows[0];
      return row ? mapRow(row) : null;
    },

    async remove(id: number): Promise<boolean> {
      const result = await pool.query('DELETE FROM recipes WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    },

    async listCategoryIds(): Promise<Set<number>> {
      const { rows } = await pool.query<{ id: number }>('SELECT id FROM categories');
      return new Set(rows.map((row) => row.id));
    },

    async createMany(inputs: readonly RecipeInput[]): Promise<Recipe[]> {
      if (inputs.length === 0) return [];
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const { rows } = await client.query<RecipeRow>(
          `INSERT INTO recipes (category_id, title, description, prep_minutes, base_servings, instructions)
           SELECT * FROM UNNEST(
             $1::int[],
             $2::text[],
             $3::text[],
             $4::int[],
             $5::int[],
             $6::text[]
           )
           RETURNING ${COLUMNS}`,
          [
            inputs.map((item) => item.categoryId),
            inputs.map((item) => item.title),
            inputs.map((item) => item.description),
            inputs.map((item) => item.prepMinutes),
            inputs.map((item) => item.baseServings),
            inputs.map((item) => item.instructions),
          ],
        );
        await client.query('COMMIT');
        return rows.map(mapRow);
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },
  };
}

export type RecipeRepository = ReturnType<typeof createRecipeRepository>;
