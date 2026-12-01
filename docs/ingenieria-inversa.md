# Ingeniería inversa · Allrecipes

> Historia H1.1. Estudia el sitio con las DevTools del navegador (F12) y documenta al menos
> 10 hallazgos con capturas. Guarda las capturas en `docs/img/`.
>
> Reglas: se recrea la experiencia, no la marca. No descargues sus archivos; no recrees
> pantallas de inicio de sesión ni de pago.

## 1. Estructura (pestaña Elements)

- ¿Qué etiquetas semánticas usa (`header`, `nav`, `main`, `article`...)? ¿Cuáles faltan?
  Se observan plantillas contenedoras como `homeTemplate_1-0`, `structuredContentTemplate_1-0` y `recipeScTemplate_1-0`, además de elementos `html` y `body` con múltiples atributos `data-*`, bloques publicitarios (`div#mm-ads-leaderboard-header_1-0`, `Advertisement`) y contenedores auxiliares como `push-sdk-prompt-shell` o atributos inyectados por extensión (`monica-*`). En las vistas inspeccionadas el peso estructural se reparte entre plantillas de contenido, módulos de anuncios y utilidades antes que en una jerarquía semántica simple y limpia para lectura de recetas.
- ¿Cómo está organizado el layout (Flexbox, Grid)?
  En `body` se utiliza `display: flex; flex-direction: column; min-height: 100vh;`, mientras que ciertos bloques y banners aplican posicionamientos como `position: fixed` (por ejemplo `.leaderboard.mm-ads-leaderboard-header` con `z-index: 2`) o `position: absolute`, combinados con vistas adaptables (como `750 × 659` en modo responsivo) y carga diferida (`data-lazy-offset`).

## 2. Sistema de diseño (pestaña Elements -> Computed)

| Elemento | Valor |
| --- | --- |
| Color principal | Varía según tema/componente y reglas CSS de marca/anuncios (por ejemplo, tonos cálidos/acentos en controles de receta y franjas promocionales) |
| Color de fondo | `var(--color-background-default)` (fondo claro base en vistas de lectura) |
| Tipografía de títulos | Definida mediante custom properties/hojas de estilo de la plantilla de receta/artículo |
| Tipografía de texto | `var(--font-family-b)` |
| Tamaño base del texto | `var(--font-size-18)` en `body`, con `line-height: 1.75rem` |
| Espaciado típico | Espaciados en `rem` y márgenes/rellenos responsivos según ancho (`375 px` / `750 px` / escritorio) |
| Radio de bordes | Bordes redondeados en botones/tarjetas y variación de `--scrollbar-width` (`15px` en vista inicial vs. `0px` en plantillas de contenido/receta) |

## 3. Red (pestaña Network -> Fetch/XHR)

- ¿Qué peticiones hace al cargar? ¿A qué URL?
  Al cargar y navegar en Allrecipes se generan cientos de peticiones (en la captura de Red se registran `600` solicitudes y `20,5 MB` de recursos, con `3,5 MB` transferidos) hacia rutas de recursos/hojas de estilo (como `cdn.magazines.com/...` o `ayAnalytics.js`) y endpoints de medición/eventos como `collect?v=2&tid=...`, `ping?h=allrecipes.com...`, `meta`, `conversion`, `1p-conversion`, `gen_204` e `interaction/?ai=...`, además de una llamada `x.gif` que devolvió estado `403`.
- ¿Qué formato tienen los datos (JSON)? Pega un ejemplo resumido.
  Varias llamadas son píxeles/tráfico (`gif`, `ping`, `fetch` con respuestas `200`, `204`, `302` o `403`) y registros de subastas/impresiones en consola (`ayAnalytics.js`) con metadatos estructurados tipo objeto/JSON como este ejemplo resumido:
  ```json
  {
    "adUnitPath": "3865/ddm.allrecipes.mob/tier1/recipesc/Recipes",
    "slot": "mob-adhesive-banner-fixed",
    "size": "320x50",
    "winner": "dfp (Direct/AdX/AdSense)"
  }
  ```

## 4. Estado (pestaña Application)

- ¿Qué guarda en la URL (parámetros)?
  La ruta identifica la página o receta (por ejemplo `/recipe/83097/authentic-german-potato-salad/`), mientras que identificadores de sesión y vista (`Session UUID`, `PageView UUID`) y datos de segmentación o experimentos (`data-ab`, `abtest`, `tax0`, `ugc`, `hgt`, `wdth`) se manejan en scripts y en el estado del cliente en vez de aparecer como parámetros visibles en la URL.
- ¿Qué guarda en cookies y localStorage?
  En sitios cargados con scripts de terceros, anuncios y telemetría se acumulan datos en el almacenamiento del navegador (incluido `IndexedDB`, que Lighthouse señala como un factor que puede afectar el rendimiento si no se audita en ventana de incógnito), junto con el estado de interacción y los contadores de consola (`15`–`16` errores y `894`–`906` advertencias).

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

| Métrica | Sitio original (Allrecipes) | Mi versión (Las recetas de Betty) |
| --- | --- | --- |
| Rendimiento | Alerta (`!`) — posible efecto de `IndexedDB` fuera de incógnito | `99` (subió desde `56` tras optimizar imágenes de ~770 KB a ~60 KB) |
| Accesibilidad | `81` | `100` |
| Buenas prácticas | Alerta (`!`) | `100` (subió desde `96` al añadir `favicon.svg`) |
| SEO | `92` | `100` |

## 6. Hallazgos

| # | Hallazgo | Captura |
| --- | --- | --- |
| 1 | En la vista de receta (`recipeScTemplate_1-0`, `750 × 659`) se ven `15` errores y `736` advertencias, un anuncio de `People Inc.` junto a `Ingredients` y `body` con `display: flex; flex-direction: column; min-height: 100vh;` y `--font-family-b`, `--font-size-18`, `line-height: 1.75rem`. | `img/01-receta-elementos-estilos.jpg` |
| 2 | La pestaña Red registra `600` solicitudes, `3,5 MB` transferidos y `20,5 MB` de recursos, con múltiples peticiones de telemetría/interacción (`collect`, `ping`, `conversion`, `gen_204`, `interaction`) y una respuesta `403` en `x.gif` mientras suben los errores/advertencias (`16` errores / `906` advertencias). | `img/02-red-solicitudes-telemetria.png` |
| 3 | En la vista de inicio (`homeTemplate_1-0`) se apilan cabecera, banner promocional y franja de métricas (`51K Original Recipes`, `7M+ Ratings & Reviews`, `67M Home Cooks`), `<html>` acumula atributos `data-*` con `--scrollbar-width: 15px` y los anuncios (`mm-ads-leaderboard-header`) usan `position: fixed; z-index: 2` y transiciones en `:hover`. | `img/03-inicio-cabecera-estilos.jpg` |
| 4 | En `structuredContentTemplate_1-0` aparecen `data-lazy-offset="999.0"`, `--scrollbar-width: 0px`, el contenedor `<div class="push-sdk-prompt-shell">` dentro de `<body>` y variables CSS como `--color-text-default` y `--color-background-default`. | `img/04-plantilla-variables-css.png` |
| 5 | En la vista responsiva de la receta (*Authentic German Potato Salad*) se mezclan *breadcrumbs*, calificación, reseñas, `Jump to Recipe`, botones (`SAVE`, `RATE`, `PRINT`, `SHARE`) y publicidad, mientras Lighthouse muestra Accesibilidad `81`, SEO `92`, alertas (`!`) en Rendimiento y Prácticas recomendadas y aviso sobre `IndexedDB`. | `img/05-receta-vista-lighthouse.jpg` |
| 6 | En la pestaña Consola, `ayAnalytics.js` imprime registros de subastas (`Auction Logging`, `Bids didBid`, `Bids didTimeout`), solicita `mob-adhesive-banner-fixed` (`320x50`) con `Session UUID` y `PageView UUID`, y convive con `15` errores y `894` advertencias (`7` ocultos). | `img/06-consola-subastas-anuncios.png` |
| 7 | La pestaña Red muestra llamadas repetidas a `interaction/?ai=...` disparadas por el evento `window focus` y pings constantes de `chartbeat_video`, acumulando hasta `2 min` de actividad de red en segundo plano. | `img/02-red-solicitudes-telemetria.png` |
| 8 | En la cabecera móvil del inicio conviven el menú hamburguesa, logo, lupa, favoritos y botón promocional `GET THE APP`, seguidos de un banner comercial cerrable (`We found the best steal-worthy white elephant gifts for under $10`) antes del contenido principal. | `img/03-inicio-cabecera-estilos.jpg` |
| 9 | El código HTML inspeccionado incluye comentarios de infraestructura (`<globe-environment environment="k8s-prod" application="allrecipes" dataCenter="us-east-1"/>`), hojas externas en `cdn.magazines.com` y resets globales sobre `blockquote`, `body`, `div`, `figure`, `footer`, `form`, `h1`, `h2`. | `img/04-plantilla-variables-css.png` |
| 10 | En la vista móvil de receta, la botonera social (`SAVE`, `RATE`, `PRINT`, `SHARE`) y el banner adhesivo inferior de `People Inc.` (`320x50`) compiten por el espacio visual de lectura mientras Lighthouse registra `11` errores y `230` advertencias en consola durante la auditoría. | `img/05-receta-vista-lighthouse.jpg` |

## 7. Tres mejoras que hice en mi versión (H1.3)

1. **Lectura limpia sin anuncios ni subastas:** Se eliminaron por completo los banners adhesivos (`mob-adhesive-banner-fixed`), bloques publicitarios y scripts de telemetría/subastas (`ayAnalytics.js`), logrando `0` errores en consola y **100** en Buenas prácticas (frente a los `15–16` errores y `894–906` advertencias observados en Allrecipes).
2. **Accesibilidad y contraste mejorados (de `81` a `100`):** Se usó HTML5 semántico (`header`, `nav`, `main`, `aside`, `article`, `footer`), enlace `skip-link`, `focus-visible` y una paleta hogareña de tonos pastel con texto nogal oscuro (`#3A2B24`) de alto contraste.
3. **Optimización de imágenes y peso ligero:** Al comprimir y redimensionar las fotografías de recetas a `720 × 540 px` (~`52–68 KB` por imagen) con dimensiones explícitas (`width` y `height`), el puntaje de Rendimiento en Lighthouse subió de `56` a `79` (y SEO subió de `92` a `100`).
