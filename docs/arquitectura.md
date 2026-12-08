# Arquitectura · Screaming architecture

Este proyecto usa **screaming architecture** (arquitectura que grita): al abrir `src/` se entiende
**de qué trata el producto** (*Las recetas de Betty*), no con qué tecnología está hecho. Cada carpeta de
primer nivel es una **funcionalidad del negocio**, y cada funcionalidad contiene lo suyo: modelo, SQL,
API y pantalla.

> El término viene de Robert C. Martin: así como el plano de una casa "grita" *cocina*, *dormitorio*,
> *baño*, la estructura de un sistema debe gritar *recipes*, *categories*, *shopping-lists*, no
> *controllers*, *models*, *services*.

## Estructura de `Las recetas de Betty`

```
src/
├── categories/                     ← categorías de postres
│   ├── category.model.ts           tipos + validación Zod
│   ├── category.repository.ts      SQL parametrizado contra PostgreSQL
│   ├── category.routes.ts          GET /api/categories
│   └── category.api.ts             llamadas del frontend
├── recipes/                        ← recetas dulces y escalado de porciones
│   ├── recipe.model.ts             tipos + validación Zod (compartidos API y frontend)
│   ├── recipe.repository.ts        SQL escrito a mano y parametrizado
│   ├── recipe.routes.ts            endpoints CRUD /api/recipes
│   ├── recipe.api.ts               cliente tipado del frontend
│   └── recipe.view.ts              pantalla (DOM sin framework)
├── shopping-lists/                 ← listas de compras consolidadas con tabla hash
│   ├── shopping-list.model.ts      tipos + validación Zod
│   ├── shopping-list.repository.ts SQL de listas (Sprints siguientes)
│   ├── shopping-list.routes.ts     rutas HTTP de listas
│   ├── shopping-list.api.ts        cliente del frontend
│   └── shopping-list.view.ts       pantalla (DOM)
├── shared/                         ← lo técnico y reutilizable, sin reglas de negocio
│   ├── config.ts  db.ts  logger.ts  http-client.ts  operation-log.ts
│   ├── structures/                 estructuras de datos propias (E3): pila, lista, cola, tabla hash
│   └── algorithms/                 algoritmos propios (E4): ordenamiento, búsqueda, benchmark
└── app/                            ← arranque: conecta las funcionalidades
    ├── server.ts                   arranca la API y maneja señales (SIGINT, SIGTERM)
    ├── create-app.ts               monta /api/categories y /api/recipes
    └── web/                        index.html, main.ts, styles.css
```

Sin leer una línea de código, la estructura comunica que se trata de un sistema de **recetas y
listas de compras**. Con capas técnicas (`controllers/`, `models/`, `services/`) podría ser cualquier
aplicación.

## Reglas

| Regla | Por qué |
| --- | --- |
| Una carpeta por funcionalidad, con nombre del negocio en inglés y en plural (`recipes`, `categories`, `shopping-lists`) | La estructura cuenta qué hace el producto |
| Cada funcionalidad tiene su `*.model.ts` | Sus tipos son el contrato entre API, base de datos y pantalla |
| Prohibidas en `src/` las carpetas por capa técnica: `controllers`, `models`, `services`, `routes`, `views`, `utils`, `lib`, `server`, `web`… | Repartirían una funcionalidad en cinco lugares |
| `shared/` no importa nada de ninguna funcionalidad | Lo compartido no puede depender del negocio |
| Las funcionalidades no importan nada de `app/` | `app/` conecta las funcionalidades, no al revés |
| Una funcionalidad puede usar otra solo a través de su `*.model.ts` o su repositorio | Así el acoplamiento se ve y se controla |
| Las migraciones viven en `db/migrations/` | PostgreSQL necesita un único orden de migraciones |

`tests/unit/architecture.test.ts` comprueba estas reglas en cada `npm test` y en la CI. Si alguien crea
`src/controllers/`, la CI queda en rojo.

## Diagrama

```mermaid
flowchart LR
  U[Navegador] -->|HTTP| W[app/web<br/>main.ts]
  W --> V[recipes / categories<br/>*.view.ts · *.api.ts]
  V -->|fetch /api| R[funcionalidad/*.routes.ts]
  R --> P[funcionalidad/*.repository.ts]
  P -->|SQL parametrizado| D[(PostgreSQL)]
  R -. usa .-> S[shared/<br/>structures · algorithms · logger]
```
