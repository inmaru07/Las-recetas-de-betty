-- Migración 003 · Categorías base de pastelería para Las recetas de Betty.
-- Permite que una base recién migrada (incluyendo pruebas E2E) cuente con categorías iniciales.

INSERT INTO categories (name, slug) VALUES
  ('Brownies', 'brownies'),
  ('Galletas', 'galletas'),
  ('Tortas', 'tortas'),
  ('Postres fríos', 'postres-frios'),
  ('Panadería dulce', 'panaderia-dulce')
ON CONFLICT (slug) DO NOTHING;
