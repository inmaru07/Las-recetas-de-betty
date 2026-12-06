// Datos de prueba reproducibles para Las recetas de Betty (historia H10.3).
// Ejecuta: npm run seed
//
// Usa una única transacción y generate_series de PostgreSQL para insertar
// 10.000 recetas y sus ingredientes relacionados en menos de un segundo.
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const TOTAL_RECIPES = 10_000;
const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');

  await client.query(
    'TRUNCATE shopping_list_recipes, shopping_lists, recipe_ingredients, recipes, ingredients, categories RESTART IDENTITY CASCADE',
  );

  // 1. Categorías base de pastelería
  await client.query(`
    INSERT INTO categories (name, slug) VALUES
      ('Brownies', 'brownies'),
      ('Galletas', 'galletas'),
      ('Tortas', 'tortas'),
      ('Postres fríos', 'postres-frios'),
      ('Panadería dulce', 'panaderia-dulce')
  `);

  // 2. Catálogo de ingredientes normalizados (base para la tabla hash)
  await client.query(`
    INSERT INTO ingredients (name, normalized_name, default_unit) VALUES
      ('Harina de trigo', 'harina de trigo', 'g'),
      ('Azúcar', 'azucar', 'g'),
      ('Mantequilla', 'mantequilla', 'g'),
      ('Huevos', 'huevos', 'unid'),
      ('Cacao en polvo', 'cacao en polvo', 'g'),
      ('Chocolate oscuro', 'chocolate oscuro', 'g'),
      ('Esencia de vainilla', 'esencia de vainilla', 'cdta'),
      ('Leche', 'leche', 'ml'),
      ('Chispas de chocolate', 'chispas de chocolate', 'g'),
      ('Polvo de hornear', 'polvo de hornear', 'cdta'),
      ('Fresas frescas', 'fresas frescas', 'g'),
      ('Canela en polvo', 'canela en polvo', 'cdta'),
      ('Queso crema', 'queso crema', 'g'),
      ('Crema de leche', 'crema de leche', 'ml'),
      ('Azúcar glas', 'azucar glas', 'g'),
      ('Miel de abeja', 'miel de abeja', 'cda')
  `);

  // 3. 10.000 recetas generadas de forma determinista con generate_series
  await client.query(
    `INSERT INTO recipes (category_id, title, description, prep_minutes, base_servings, instructions, created_at)
     SELECT
       ((n - 1) % 5) + 1,
       CASE n
         WHEN 1 THEN 'Brownies húmedos de cacao'
         WHEN 2 THEN 'Galletas con chispas de chocolate'
         WHEN 3 THEN 'Torta esponjosa de vainilla'
         WHEN 4 THEN 'Cupcakes de crema y fresa'
         WHEN 5 THEN 'Tarta fría de fresas con crema'
         ELSE 'Postre artesanal #' || n || ' de la libreta'
       END,
       'Receta dulce de prueba #' || n || ' con porciones base calibradas para escalado exacto en pastelería.',
       20 + ((n * 7) % 55),
       4 + ((n * 2) % 12),
       '1. Prepara los ingredientes pesados. 2. Mezcla suavemente los secos y líquidos. 3. Hornea o refrigera según la receta #' || n || '.',
       now() - (n || ' minutes')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_RECIPES],
  );

  // 4. Relación N:M recipe_ingredients: 3 ingredientes distintos por cada receta (30.000 filas)
  await client.query(
    `INSERT INTO recipe_ingredients (recipe_id, ingredient_id, amount, unit)
     SELECT
       r.id,
       ((r.id + slot * 3) % 16) + 1,
       ((25 * (slot + 1)) + (r.id % 150))::numeric(10, 2),
       CASE ((r.id + slot * 3) % 16) + 1
         WHEN 4 THEN 'unid'
         WHEN 7 THEN 'cdta'
         WHEN 8 THEN 'ml'
         WHEN 10 THEN 'cdta'
         WHEN 12 THEN 'cdta'
         WHEN 14 THEN 'ml'
         WHEN 16 THEN 'cda'
         ELSE 'g'
       END
     FROM generate_series(1, $1::int) AS r(id)
     CROSS JOIN generate_series(0, 2) AS slot`,
    [TOTAL_RECIPES],
  );

  // 5. Listas de compras de ejemplo con su relación N:M
  await client.query(`
    INSERT INTO shopping_lists (name) VALUES
      ('Merienda de domingo'),
      ('Cumpleaños familiar')
  `);

  await client.query(`
    INSERT INTO shopping_list_recipes (shopping_list_id, recipe_id, target_servings) VALUES
      (1, 1, 16),
      (1, 2, 12),
      (2, 3, 20),
      (2, 5, 16)
  `);

  await client.query('COMMIT');
  console.log(
    `Listo: ${TOTAL_RECIPES.toLocaleString('es-VE')} recetas y ${(TOTAL_RECIPES * 3).toLocaleString('es-VE')} ingredientes de receta insertados.`,
  );
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}
