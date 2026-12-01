// ============================================================================
// Las recetas de Betty · Lógica en JavaScript puro
// ============================================================================

// 1. Fuente única de datos de nuestras 5 recetas dulces
const RECIPES = [
  {
    id: 'brownies-cacao',
    title: 'Brownies húmedos de cacao',
    category: 'Brownies',
    prepMinutes: 35,
    baseServings: 8,
    rating: '4.9',
    image: './img/brownies-cacao.jpg',
    imageAlt: 'Tres brownies de cacao apilados en un plato crema pastel',
    description:
      'Corteza fina y crujiente por fuera con centro suave e intenso de chocolate y cacao.',
    ingredients: [
      { name: 'Harina de trigo', amount: 120, unit: 'g' },
      { name: 'Azúcar', amount: 220, unit: 'g' },
      { name: 'Mantequilla', amount: 150, unit: 'g' },
      { name: 'Huevos', amount: 3, unit: 'unid' },
      { name: 'Cacao en polvo', amount: 45, unit: 'g' },
      { name: 'Chocolate oscuro', amount: 150, unit: 'g' },
      { name: 'Esencia de vainilla', amount: 1, unit: 'cdta' },
    ],
    steps: [
      'Precalienta el horno a 180 °C y engrasa un molde cuadrado con papel encerado.',
      'Derrite la mantequilla junto con el chocolate oscuro a baño María y deja entibiar.',
      'Bate los huevos con el azúcar y la esencia de vainilla hasta que la mezcla aclare.',
      'Incorpora el chocolate derretido, luego tamiza la harina de trigo y el cacao en polvo.',
      'Hornea durante 25 minutos sin sobrecocer para conservar el centro húmedo.',
    ],
  },
  {
    id: 'galletas-chispas',
    title: 'Galletas con chispas de chocolate',
    category: 'Galletas',
    prepMinutes: 25,
    baseServings: 12,
    rating: '4.8',
    image: './img/galletas-chispas.jpg',
    imageAlt: 'Galletas doradas con chispas de chocolate sobre plato durazno pastel',
    description:
      'Bordes dorados y centro tierno repleto de chispas de chocolate con toque de vainilla.',
    ingredients: [
      { name: 'Harina de trigo', amount: 240, unit: 'g' },
      { name: 'Azúcar', amount: 160, unit: 'g' },
      { name: 'Mantequilla', amount: 115, unit: 'g' },
      { name: 'Huevos', amount: 1, unit: 'unid' },
      { name: 'Chispas de chocolate', amount: 180, unit: 'g' },
      { name: 'Polvo de hornear', amount: 1, unit: 'cdta' },
      { name: 'Esencia de vainilla', amount: 1, unit: 'cdta' },
    ],
    steps: [
      'Crema la mantequilla a temperatura ambiente con el azúcar hasta obtener una pasta suave.',
      'Agrega el huevo y la esencia de vainilla integrando bien.',
      'Mezcla la harina de trigo con el polvo de hornear e incorpórala sin sobrebatir.',
      'Añade las chispas de chocolate, forma bolitas sobre una bandeja y hornea 12 minutos a 180 °C.',
    ],
  },
  {
    id: 'torta-vainilla',
    title: 'Torta esponjosa de vainilla',
    category: 'Tortas',
    prepMinutes: 50,
    baseServings: 10,
    rating: '4.9',
    image: './img/torta-vainilla.jpg',
    imageAlt: 'Torta casera de vainilla con crema batida y chispas pastel',
    description:
      'Bizcocho aireado de vainilla cubierto con crema suave de mantequilla y decoración pastel.',
    ingredients: [
      { name: 'Harina de trigo', amount: 300, unit: 'g' },
      { name: 'Azúcar', amount: 250, unit: 'g' },
      { name: 'Mantequilla', amount: 180, unit: 'g' },
      { name: 'Huevos', amount: 4, unit: 'unid' },
      { name: 'Leche', amount: 200, unit: 'ml' },
      { name: 'Polvo de hornear', amount: 2, unit: 'cdta' },
      { name: 'Esencia de vainilla', amount: 2, unit: 'cdta' },
    ],
    steps: [
      'Bate la mantequilla con el azúcar durante 4 minutos hasta que esté esponjosa.',
      'Agrega los huevos uno a uno y perfuma con la esencia de vainilla.',
      'Alterna la harina de trigo tamizada con polvo de hornear y la leche a velocidad baja.',
      'Vierte en un molde de 20 cm y hornea 38 minutos a 175 °C hasta que el palillo salga limpio.',
    ],
  },
  {
    id: 'cupcakes-fresa',
    title: 'Cupcakes de crema y fresa',
    category: 'Tortas',
    prepMinutes: 40,
    baseServings: 6,
    rating: '4.7',
    image: './img/cupcakes-fresa.jpg',
    imageAlt: 'Tres cupcakes dorados con crema rosa pastel y fresas frescas',
    description:
      'Ponquecitos tiernos de vainilla coronados con buttercream rosado de fresas naturales.',
    ingredients: [
      { name: 'Harina de trigo', amount: 160, unit: 'g' },
      { name: 'Azúcar', amount: 140, unit: 'g' },
      { name: 'Mantequilla', amount: 120, unit: 'g' },
      { name: 'Huevos', amount: 2, unit: 'unid' },
      { name: 'Leche', amount: 90, unit: 'ml' },
      { name: 'Fresas frescas', amount: 150, unit: 'g' },
      { name: 'Esencia de vainilla', amount: 1, unit: 'cdta' },
    ],
    steps: [
      'Prepara la masa batiendo la mantequilla con el azúcar, los huevos y la vainilla.',
      'Integra la harina de trigo y la leche; reparte en 6 capacillos y hornea 18 minutos a 180 °C.',
      'Tritura parte de las fresas frescas y bátelas con mantequilla y azúcar para el frosting rosado.',
      'Decora los cupcakes fríos con manga pastelera y media fresa encima.',
    ],
  },
  {
    id: 'tarta-fresas',
    title: 'Tarta fría de fresas con crema',
    category: 'Postres fríos',
    prepMinutes: 45,
    baseServings: 8,
    rating: '4.9',
    image: './img/tarta-fresas.jpg',
    imageAlt: 'Tarta dorada rellena de crema pastelera y fresas frescas brillantes',
    description:
      'Base crocante de masa dulce rellena con crema pastelera de vainilla y fresas frescas.',
    ingredients: [
      { name: 'Harina de trigo', amount: 200, unit: 'g' },
      { name: 'Mantequilla', amount: 100, unit: 'g' },
      { name: 'Azúcar', amount: 130, unit: 'g' },
      { name: 'Huevos', amount: 2, unit: 'unid' },
      { name: 'Leche', amount: 300, unit: 'ml' },
      { name: 'Fresas frescas', amount: 300, unit: 'g' },
      { name: 'Esencia de vainilla', amount: 1, unit: 'cdta' },
    ],
    steps: [
      'Forma una masa quebrada con la harina de trigo, la mantequilla fría, 50 g de azúcar y 1 huevo.',
      'Refrigera 20 minutos, cubre el molde de tarta y hornea la base 18 minutos a 180 °C.',
      'Cocina la leche con el huevo restante, el azúcar y la vainilla hasta espesar la crema.',
      'Rellena la base fría con crema pastelera, cubre con fresas frescas y refrigera 1 hora.',
    ],
  },
];

// ============================================================================
// 2. Estructura de datos propia: Tabla Hash para consolidar ingredientes
// ============================================================================

/**
 * Normaliza texto para que "Harina de trigo" y "harina de trigo " generen
 * exactamente la misma clave en la tabla hash.
 */
function normalizeText(text) {
  return text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Tabla Hash con encadenamiento separado (buckets de arreglos) para agrupar
 * y sumar ingredientes repetidos en tiempo promedio O(1).
 */
class IngredientHashTable {
  constructor(capacity = 17) {
    this.capacity = capacity;
    this.buckets = Array.from({ length: capacity }, () => []);
    this.collisions = 0;
  }

  /** Función hash polinomial: convierte una clave de texto en un índice [0, capacity - 1] */
  hash(key) {
    let total = 0;
    const prime = 31;
    for (let i = 0; i < key.length; i += 1) {
      total = (total * prime + key.charCodeAt(i)) % this.capacity;
    }
    return total;
  }

  /** Inserta un ingrediente o suma su cantidad si ya existe en la cubeta */
  addIngredient(name, amount, unit, recipeTitle) {
    const key = `${normalizeText(name)}|${normalizeText(unit)}`;
    const index = this.hash(key);
    const bucket = this.buckets[index];

    const existing = bucket.find((entry) => entry.key === key);
    if (existing) {
      existing.amount += amount;
      if (!existing.sources.includes(recipeTitle)) {
        existing.sources.push(recipeTitle);
      }
      return;
    }

    // Si la cubeta ya tenía otro ingrediente distinto, ocurrió una colisión
    if (bucket.length > 0) {
      this.collisions += 1;
    }

    bucket.push({
      key,
      bucketIndex: index,
      name: name.trim(),
      amount,
      unit: unit.trim(),
      sources: [recipeTitle],
    });
  }

  /** Devuelve todos los ingredientes consolidados ordenados alfabéticamente */
  toSortedArray() {
    const allItems = [];
    for (const bucket of this.buckets) {
      for (const entry of bucket) {
        allItems.push(entry);
      }
    }
    return allItems.sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }
}

// ============================================================================
// 3. Estado persistente en localStorage y utilidades compartidas
// ============================================================================
const STORAGE_CART_KEY = 'betty_shopping_cart_v1';
const STORAGE_CHECKED_KEY = 'betty_checked_items_v1';

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
  updateNavCartBadge();
}

function loadCheckedKeys() {
  try {
    const raw = localStorage.getItem(STORAGE_CHECKED_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

function saveCheckedKeys(checkedSet) {
  localStorage.setItem(STORAGE_CHECKED_KEY, JSON.stringify([...checkedSet]));
}

function formatQuantity(value) {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace(/\.0$/, '');
}

function findRecipeById(recipeId) {
  return RECIPES.find((recipe) => recipe.id === recipeId);
}

function addRecipeToCart(recipeId, targetServings) {
  const recipe = findRecipeById(recipeId);
  if (!recipe) return;

  const servings = Math.max(1, Math.round(Number(targetServings) || recipe.baseServings));
  const cart = loadCart();
  const existing = cart.find((item) => item.recipeId === recipeId);

  if (existing) {
    existing.servings = servings;
  } else {
    cart.push({ recipeId, servings });
  }

  saveCart(cart);
}

function updateNavCartBadge() {
  const badge = document.getElementById('nav-cart-count');
  if (!badge) return;
  const cart = loadCart();
  badge.textContent = String(cart.length);
}

// Menú móvil accesible (375 px)
function initMobileMenu() {
  const toggleBtn = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (!toggleBtn || !navMenu) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('is-open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });
}

// ============================================================================
// 4. Construcción de tarjetas de receta (usado en Inicio y Listado)
// ============================================================================
function createRecipeCard(recipe, onAddedCallback) {
  const article = document.createElement('article');
  article.className = 'recipe-card';

  article.innerHTML = `
    <div class="recipe-card-media">
      <img
        class="recipe-card-img"
        src="${recipe.image}"
        alt="${recipe.imageAlt}"
        width="720"
        height="540"
        loading="lazy"
      />
    </div>
    <div class="recipe-card-body">
      <p class="recipe-meta">${recipe.category} · ${recipe.prepMinutes} min · ${recipe.baseServings} porciones</p>
      <h3 class="recipe-card-title">${recipe.title}</h3>
      <p class="recipe-card-desc">${recipe.description}</p>
      <div class="recipe-card-actions">
        <a class="btn btn-secondary" href="./detalle.html?id=${recipe.id}">Ver y escalar</a>
        <button class="btn btn-mint" type="button" data-add-recipe="${recipe.id}">
          + Lista
        </button>
      </div>
    </div>
  `;

  const addButton = article.querySelector('[data-add-recipe]');
  addButton.addEventListener('click', () => {
    addRecipeToCart(recipe.id, recipe.baseServings);
    addButton.textContent = '✓ Agregada';
    if (typeof onAddedCallback === 'function') {
      onAddedCallback();
    }
    setTimeout(() => {
      addButton.textContent = '+ Lista';
    }, 1200);
  });

  return article;
}

// ============================================================================
// 5. Inicialización de Inicio (index.html)
// ============================================================================
function initHomePage() {
  const grid = document.getElementById('home-recipes-grid');
  if (!grid) return;

  grid.innerHTML = '';
  for (const recipe of RECIPES) {
    grid.appendChild(createRecipeCard(recipe));
  }
}

// ============================================================================
// 6. Inicialización de Listado + Tabla Hash (listado.html)
// ============================================================================
function initCatalogPage() {
  const grid = document.getElementById('catalog-recipes-grid');
  const searchInput = document.getElementById('catalog-search');
  const countLabel = document.getElementById('catalog-count');
  const categoryButtons = document.querySelectorAll('[data-category]');
  if (!grid || !searchInput || !countLabel) return;

  const params = new URLSearchParams(window.location.search);
  let activeCategory = params.get('categoria') || 'Todas';
  const initialQuery = params.get('q') || '';
  searchInput.value = initialQuery;

  function syncCategoryChips() {
    categoryButtons.forEach((btn) => {
      const isMatch = btn.dataset.category === activeCategory;
      btn.classList.toggle('is-active', isMatch);
    });
  }

  function renderCatalog() {
    const query = normalizeText(searchInput.value);
    const filtered = RECIPES.filter((recipe) => {
      const matchesCategory = activeCategory === 'Todas' || recipe.category === activeCategory;
      if (!matchesCategory) return false;
      if (!query) return true;

      const inTitle = normalizeText(recipe.title).includes(query);
      const inIngredients = recipe.ingredients.some((ing) =>
        normalizeText(ing.name).includes(query),
      );
      return inTitle || inIngredients;
    });

    countLabel.textContent = `Mostrando ${filtered.length} de ${RECIPES.length} recetas dulces`;
    grid.innerHTML = '';

    if (filtered.length === 0) {
      grid.innerHTML =
        '<p class="empty-state">No encontramos recetas con ese filtro. Prueba otra palabra o categoría.</p>';
      return;
    }

    for (const recipe of filtered) {
      grid.appendChild(createRecipeCard(recipe, renderShoppingPanel));
    }
  }

  categoryButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category || 'Todas';
      syncCategoryChips();
      renderCatalog();
    });
  });

  searchInput.addEventListener('input', renderCatalog);

  syncCategoryChips();
  renderCatalog();
  renderShoppingPanel();

  const clearBtn = document.getElementById('clear-shopping-list');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      saveCart([]);
      saveCheckedKeys(new Set());
      renderShoppingPanel();
    });
  }
}

function renderShoppingPanel() {
  const selectedList = document.getElementById('selected-recipes-list');
  const itemsList = document.getElementById('shopping-items-list');
  const debugSummary = document.getElementById('hash-debug-summary');
  const debugBuckets = document.getElementById('hash-debug-buckets');
  if (!selectedList || !itemsList) return;

  const cart = loadCart();
  const checkedKeys = loadCheckedKeys();
  const hashTable = new IngredientHashTable(17);

  selectedList.innerHTML = '';
  itemsList.innerHTML = '';

  if (cart.length === 0) {
    selectedList.innerHTML =
      '<li class="empty-state">Aún no agregas recetas. Toca <strong>+ Lista</strong> en cualquier postre.</li>';
    itemsList.innerHTML =
      '<li class="empty-state">Aquí aparecerán tus ingredientes sumados sin duplicados.</li>';
    if (debugSummary) debugSummary.textContent = 'Agrega recetas para inspeccionar las cubetas hash.';
    if (debugBuckets) debugBuckets.innerHTML = '';
    return;
  }

  for (const cartEntry of cart) {
    const recipe = findRecipeById(cartEntry.recipeId);
    if (!recipe) continue;

    // Factor de escalado: porciones elegidas / porciones base
    const factor = cartEntry.servings / recipe.baseServings;
    for (const ing of recipe.ingredients) {
      hashTable.addIngredient(ing.name, ing.amount * factor, ing.unit, recipe.title);
    }

    const li = document.createElement('li');
    li.className = 'selected-recipe-row';
    li.innerHTML = `
      <div>
        <strong>${recipe.title}</strong>
        <div class="recipe-meta">${cartEntry.servings} porciones</div>
      </div>
      <div style="display: flex; gap: 0.35rem; align-items: center;">
        <button class="btn-small" type="button" aria-label="Reducir porciones de ${recipe.title}" data-step="-1">-</button>
        <button class="btn-small" type="button" aria-label="Aumentar porciones de ${recipe.title}" data-step="1">+</button>
        <button class="btn-small" type="button" data-remove="${recipe.id}">Quitar</button>
      </div>
    `;

    li.querySelectorAll('[data-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delta = Number(btn.dataset.step);
        addRecipeToCart(recipe.id, Math.max(1, cartEntry.servings + delta));
        renderShoppingPanel();
      });
    });

    li.querySelector('[data-remove]').addEventListener('click', () => {
      const updated = loadCart().filter((item) => item.recipeId !== recipe.id);
      saveCart(updated);
      renderShoppingPanel();
    });

    selectedList.appendChild(li);
  }

  const consolidated = hashTable.toSortedArray();
  for (const item of consolidated) {
    const li = document.createElement('li');
    const isChecked = checkedKeys.has(item.key);
    li.className = `shopping-item-row${isChecked ? ' is-checked' : ''}`;

    const label = document.createElement('label');
    label.className = 'shopping-item-check';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = isChecked;
    checkbox.addEventListener('change', () => {
      const current = loadCheckedKeys();
      if (checkbox.checked) {
        current.add(item.key);
      } else {
        current.delete(item.key);
      }
      saveCheckedKeys(current);
      li.classList.toggle('is-checked', checkbox.checked);
    });

    const nameSpan = document.createElement('span');
    nameSpan.textContent = item.name;
    label.append(checkbox, nameSpan);

    const qtySpan = document.createElement('span');
    qtySpan.className = 'shopping-item-qty';
    qtySpan.textContent = `${formatQuantity(item.amount)} ${item.unit}`;

    li.append(label, qtySpan);
    itemsList.appendChild(li);
  }

  if (debugSummary && debugBuckets) {
    debugSummary.textContent = `Capacidad: ${hashTable.capacity} cubetas · Ingredientes únicos: ${consolidated.length} · Colisiones resueltas: ${hashTable.collisions}`;
    debugBuckets.innerHTML = '';
    for (const item of consolidated) {
      const row = document.createElement('li');
      row.className = 'selected-recipe-row';
      row.innerHTML = `<span>Cubeta #${item.bucketIndex} · <code>${item.key}</code></span><span>${item.sources.length} receta(s)</span>`;
      debugBuckets.appendChild(row);
    }
  }
}

// ============================================================================
// 7. Inicialización de Detalle + Escalado de porciones (detalle.html)
// ============================================================================
function initDetailPage() {
  const titleEl = document.getElementById('detail-title');
  const servingsInput = document.getElementById('target-servings');
  const ingredientsList = document.getElementById('detail-ingredients-list');
  const stepsList = document.getElementById('detail-steps-list');
  if (!titleEl || !servingsInput || !ingredientsList || !stepsList) return;

  const params = new URLSearchParams(window.location.search);
  const recipeId = params.get('id');
  const recipe = findRecipeById(recipeId) || RECIPES[0];

  document.title = `${recipe.title} · Las recetas de Betty`;
  document.getElementById('detail-breadcrumb-title').textContent = recipe.title;
  document.getElementById('detail-category').textContent = recipe.category;
  titleEl.textContent = recipe.title;
  document.getElementById('detail-description').textContent = recipe.description;
  document.getElementById('detail-prep').textContent = `Tiempo: ${recipe.prepMinutes} min`;
  document.getElementById('detail-base-servings').textContent =
    `Base: ${recipe.baseServings} porciones`;
  document.getElementById('detail-rating').textContent = `Calificación: ★ ${recipe.rating}`;

  const imageEl = document.getElementById('detail-image');
  imageEl.src = recipe.image;
  imageEl.alt = recipe.imageAlt;

  // Renderizar los pasos de preparación
  stepsList.innerHTML = '';
  for (const stepText of recipe.steps) {
    const li = document.createElement('li');
    li.textContent = stepText;
    stepsList.appendChild(li);
  }

  // Si la receta ya estaba en la lista de compras, arrancamos con esas porciones
  const existingCartItem = loadCart().find((item) => item.recipeId === recipe.id);
  let currentServings = existingCartItem ? existingCartItem.servings : recipe.baseServings;
  servingsInput.value = String(currentServings);

  const factorLabel = document.getElementById('scaler-factor-label');
  const multiplierButtons = document.querySelectorAll('[data-multiplier]');
  const feedbackEl = document.getElementById('detail-feedback');

  function renderScaledIngredients() {
    const rawValue = Number(servingsInput.value);
    currentServings = Number.isFinite(rawValue)
      ? Math.max(1, Math.min(100, Math.round(rawValue)))
      : recipe.baseServings;
    servingsInput.value = String(currentServings);

    const factor = currentServings / recipe.baseServings;
    factorLabel.textContent = `Porciones base: ${recipe.baseServings} · Factor actual: ${formatQuantity(factor)}x (${currentServings} porciones)`;

    multiplierButtons.forEach((btn) => {
      const btnTarget = Math.max(1, Math.round(recipe.baseServings * Number(btn.dataset.multiplier)));
      btn.classList.toggle('is-active', btnTarget === currentServings);
    });

    ingredientsList.innerHTML = '';
    for (const ing of recipe.ingredients) {
      const li = document.createElement('li');
      li.className = 'ingredient-item';

      const nameSpan = document.createElement('span');
      nameSpan.textContent = ing.name;

      const qtySpan = document.createElement('span');
      qtySpan.className = 'ingredient-qty';
      qtySpan.textContent = `${formatQuantity(ing.amount * factor)} ${ing.unit}`;

      li.append(nameSpan, qtySpan);
      ingredientsList.appendChild(li);
    }
  }

  document.getElementById('decrease-servings').addEventListener('click', () => {
    servingsInput.value = String(Math.max(1, currentServings - 1));
    renderScaledIngredients();
  });

  document.getElementById('increase-servings').addEventListener('click', () => {
    servingsInput.value = String(Math.min(100, currentServings + 1));
    renderScaledIngredients();
  });

  servingsInput.addEventListener('input', renderScaledIngredients);

  multiplierButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const multiplier = Number(btn.dataset.multiplier);
      servingsInput.value = String(Math.max(1, Math.round(recipe.baseServings * multiplier)));
      renderScaledIngredients();
    });
  });

  document.getElementById('detail-add-cart').addEventListener('click', () => {
    addRecipeToCart(recipe.id, currentServings);
    feedbackEl.hidden = false;
    feedbackEl.textContent = `¡Listo! Agregaste "${recipe.title}" para ${currentServings} porciones a tu lista consolidada.`;
  });

  renderScaledIngredients();
}

// ============================================================================
// 8. Arranque global cuando el DOM está listo
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  updateNavCartBadge();
  initHomePage();
  initCatalogPage();
  initDetailPage();
});
