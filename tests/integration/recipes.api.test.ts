// Pruebas de integración para /api/recipes contra PostgreSQL real (historias H5.1 y H5.2).
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';
import { openOperationLog } from '../../src/shared/operation-log.ts';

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

  it('registra operaciones con descriptor de archivo y descarga respaldo JSON (H5.2)', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'betty-int-log-'));
    const logPath = path.join(dir, 'operaciones.log');
    const opLog = await openOperationLog(logPath);

    try {
      const loggedApp = createApp({ pool, operationLog: opLog });
      await request(loggedApp).post('/api/recipes').send(sampleRecipe);

      const backup = await request(loggedApp).get('/api/recipes/backup.json');
      expect(backup.status).toBe(200);
      expect(backup.headers['content-type']).toContain('application/json');
      const body = JSON.parse(backup.text) as { recipes: { title: string }[] };
      expect(body.recipes).toHaveLength(1);
      expect(body.recipes[0]?.title).toBe(sampleRecipe.title);

      await opLog.close();
      const lines = (await readFile(logPath, 'utf8')).trim().split('\n');
      expect(lines).toHaveLength(2);
      expect(JSON.parse(lines[0]!)).toMatchObject({ action: 'create', entity: 'recipes', id: 1 });
      expect(JSON.parse(lines[1]!)).toMatchObject({ action: 'backup', entity: 'recipes' });
    } finally {
      await opLog.close();
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('importa 1.000 filas CSV reportando errores línea por línea y exporta CSV (H5.3)', async () => {
    const csvLines = ['categoryId,title,description,prepMinutes,baseServings,instructions'];
    for (let i = 1; i <= 1000; i += 1) {
      csvLines.push(
        `1,Postre lote #${i},Descripción detallada de repostería número ${i}.,25,8,Preparar masa dulce y hornear a 180 grados.`,
      );
    }
    // Línea 1002: categoría inexistente 999
    csvLines.push(
      '999,Sin categoría,Descripción válida de al menos diez caracteres.,25,8,Instrucciones válidas para preparar postre.',
    );
    // Línea 1003: datos inválidos según Zod
    csvLines.push('1,X,Corta,0,0,Corto');

    const importRes = await request(app)
      .post('/api/recipes/import')
      .send({ csv: csvLines.join('\n') });
    expect(importRes.status).toBe(200);
    expect(importRes.body.importedCount).toBe(1000);
    expect(importRes.body.errorCount).toBe(2);
    expect(importRes.body.errors).toEqual([
      { line: 1002, message: 'La categoría 999 no existe' },
      expect.objectContaining({ line: 1003 }),
    ]);

    const { rows } = await pool.query<{ count: string }>('SELECT count(*)::text AS count FROM recipes');
    expect(Number(rows[0]?.count)).toBe(1000);

    const exportRes = await request(app).get('/api/recipes/export.csv');
    expect(exportRes.status).toBe(200);
    expect(exportRes.headers['content-type']).toContain('text/csv');
    expect(exportRes.text).toContain('categoryId,title,description,prepMinutes,baseServings,instructions');
    expect(exportRes.text).toContain('Postre lote #1000');
  });
});
