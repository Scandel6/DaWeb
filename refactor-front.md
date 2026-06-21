# Plan de Refactorización del Frontend

## Objetivo
Reducir CSS personalizado al máximo, usando react-bootstrap como fuente principal de estilos y CSS Grid nativo solo donde react-bootstrap no cubre los layouts responsivos (`auto-fill`/`auto-fit`).

---

## Situación actual
- **index.css**: 148 líneas — sobrescribe `.card`, `.btn`, `.form-control`, `h1-h6`, `a`
- **custom.css**: 400 líneas — `.product-card`, `.product-detail-*`, `.auth-card`, `.stat-card`, etc.
- Los componentes importan `custom.css` y usan clases personalizadas

---

## Paso 1: Limpiar index.css
Eliminar todos los overrides de Bootstrap. Mantener solo:
- Google Fonts
- Variables CSS (`:root`)
- Reset básico
- `.app` layout
- Media query de `font-size` para móviles

## Paso 2: Reducir custom.css
Solo 4 grids CSS:
| Clase | Uso |
|-------|-----|
| `.products-grid` | Galería de productos |
| `.filters-grid` | Formularios de filtros |
| `.stats-grid` | Tarjetas de estadísticas |
| `.dashboard-products-grid` | Productos del dashboard |

+ 3 media queries mínimas para responsive.

## Paso 3: Refactorizar componentes
- **Navbar.jsx**: Nav `me-auto` con links, Nav `ms-auto` con botones separados. "Registrarse" con `variant="primary"` (relleno).
- **ProductCard.jsx**: Eliminar `import custom.css`. Usar solo react-bootstrap.
- **FilterForm.jsx**: Eliminar `import custom.css`. Mantener `filters-grid`.
- **Pagination.jsx**: Sin cambios.
- **Loading.jsx**: Sin cambios.

## Paso 4: Refactorizar páginas
- **Login.jsx / Register.jsx**: Eliminar `custom.css`. Usar `Row`/`Col` de Bootstrap para centrar.
- **HomePage.jsx**: Sin cambios.
- **ProductDetail.jsx**: Eliminar `custom.css`. Usar `Row`/`Col` de Bootstrap.
- **DashboardAdmin.jsx**: Eliminar `custom.css`. Mantener `stats-grid`.
- **DashboardUser.jsx**: Eliminar `custom.css`. Mantener `filters-grid` y `dashboard-products-grid`.

## Paso 5: Eliminar importaciones
Quitar `import '../styles/custom.css'` de todos los archivos.

## Resultado esperado
- **CSS total**: ~85 líneas (vs ~550 actuales)
- **react-bootstrap**: fuente principal de estilos
- **CSS Grid nativo**: solo 4 layouts responsivos
