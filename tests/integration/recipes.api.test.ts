// Pruebas de integración para /api/recipes contra PostgreSQL real (historia H5.1).
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
  process.loadEnvFile('.env');
} catch {
  // En CI no hay .env.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

const sampleRecipe = {
  categoryId: 1,
  title: 'Brownies húmedos de cacao',
  description: 'Corteza crujiente por fuera y centro húmedo de chocolate oscuro.',
  prepMinutes: 35,
  baseServings: 8,
  instructions: 'Derretir el chocolate con mantequilla, mezclar y hornear 25 minutos.',
};

beforeEach(async () => {
  await pool.query('TRUNCATE shopping_list_recipes, shopping_lists, recipe_ingredients, recipes, categories RESTART IDENTITY CASCADE');
  await pool.query("INSERT INTO categories (name, slug) VALUES ('Brownies', 'brownies')");
});

afterAll(async () => {
  await pool.end();
});

describe('API /api/recipes', () => {
  it('crea una receta, la lista y la consulta por ID', async () => {
    const created = await request(app).post('/api/recipes').send(sampleRecipe);
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      id: 1,
      categoryId: 1,
      title: sampleRecipe.title,
      baseServings: 8,
    });

    const list = await request(app).get('/api/recipes');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);

    const detail = await request(app).get('/api/recipes/1');
    expect(detail.status).toBe(200);
    expect(detail.body.title).toBe(sampleRecipe.title);
  });

  it('rechaza datos inválidos o categoría inexistente con 400', async () => {
    const badInput = await request(app)
      .post('/api/recipes')
      .send({ ...sampleRecipe, title: ' ', baseServings: 0 });
    expect(badInput.status).toBe(400);
    expect(badInput.body.error).toBe('Datos no válidos');

    const badCategory = await request(app)
      .post('/api/recipes')
      .send({ ...sampleRecipe, categoryId: 999 });
    expect(badCategory.status).toBe(400);
    expect(badCategory.body.error).toBe('La categoría seleccionada no existe');
  });

  it('edita una receta existente y devuelve 404 si no existe', async () => {
    await request(app).post('/api/recipes').send(sampleRecipe);

    const updated = await request(app)
      .put('/api/recipes/1')
      .send({ ...sampleRecipe, title: 'Brownies con nueces', baseServings: 12 });
    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({ title: 'Brownies con nueces', baseServings: 12 });

    const missing = await request(app).put('/api/recipes/999').send(sampleRecipe);
    expect(missing.status).toBe(404);
  });

  it('elimina una receta y luego responde 404 al consultarla', async () => {
    await request(app).post('/api/recipes').send(sampleRecipe);
    expect((await request(app).delete('/api/recipes/1')).status).toBe(204);
    expect((await request(app).get('/api/recipes/1')).status).toBe(404);
  });

  it('evita inyección SQL guardando el texto de forma literal', async () => {
    const malicious = "x'); DROP TABLE recipes; --";
    const res = await request(app)
      .post('/api/recipes')
      .send({ ...sampleRecipe, title: malicious });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe(malicious);
    expect((await request(app).get('/api/recipes')).body).toHaveLength(1);
  });
});
