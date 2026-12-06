-- Migración 002 · Modelo de datos de Las recetas de Betty (historia H10.2).
-- Crea las 6 tablas del PRD con claves primarias, foráneas, NOT NULL, UNIQUE y CHECK.

CREATE TABLE categories (
  id          integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        text        NOT NULL UNIQUE CHECK (char_length(btrim(name)) BETWEEN 2 AND 60),
  slug        text        NOT NULL UNIQUE CHECK (char_length(btrim(slug)) BETWEEN 2 AND 80),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE recipes (
  id            integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category_id   integer     NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  title         text        NOT NULL CHECK (char_length(btrim(title)) BETWEEN 2 AND 120),
  description   text        NOT NULL CHECK (char_length(btrim(description)) BETWEEN 10 AND 500),
  prep_minutes  integer     NOT NULL CHECK (prep_minutes BETWEEN 1 AND 1440),
  base_servings integer     NOT NULL CHECK (base_servings BETWEEN 1 AND 200),
  instructions  text        NOT NULL CHECK (char_length(btrim(instructions)) >= 10),
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE ingredients (
  id              integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name            text        NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 100),
  normalized_name text        NOT NULL UNIQUE CHECK (char_length(btrim(normalized_name)) BETWEEN 1 AND 100),
  default_unit    text        NOT NULL CHECK (char_length(btrim(default_unit)) BETWEEN 1 AND 20),
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- Tabla puente N:M entre recetas e ingredientes
CREATE TABLE recipe_ingredients (
  id            integer        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  recipe_id     integer        NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  ingredient_id integer        NOT NULL REFERENCES ingredients(id) ON DELETE RESTRICT,
  amount        numeric(10, 2) NOT NULL CHECK (amount > 0),
  unit          text           NOT NULL CHECK (char_length(btrim(unit)) BETWEEN 1 AND 20),
  CONSTRAINT uq_recipe_ingredient UNIQUE (recipe_id, ingredient_id)
);

CREATE TABLE shopping_lists (
  id          integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        text        NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 100),
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Tabla puente N:M entre listas de compras y recetas (guarda las porciones objetivo)
CREATE TABLE shopping_list_recipes (
  id               integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  shopping_list_id integer     NOT NULL REFERENCES shopping_lists(id) ON DELETE CASCADE,
  recipe_id        integer     NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  target_servings  integer     NOT NULL CHECK (target_servings BETWEEN 1 AND 200),
  added_at         timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_shopping_list_recipe UNIQUE (shopping_list_id, recipe_id)
);
