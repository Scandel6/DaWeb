# Plan de Implementación - Plataforma de Compraventa 2ª Mano

## Estructura final del proyecto
```
/home/salva/web/
├── docker-compose.yml
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   └── adminController.js
│   ├── middlewares/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   └── admin.js
│   ├── schema.sql
│   ├── app.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProductCard.jsx
│   │   │   ├── FilterForm.jsx
│   │   │   └── Pagination.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── ProductDetail.jsx
│   │   │   ├── DashboardUser.jsx
│   │   │   └── DashboardAdmin.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── entrega.md
└── plan.md
```

---

## FASE 0: Preparación (dependencias y estructura)
1. Mover `package.json`, `app.js` y `node_modules` actuales a `backend/`.
2. Instalar `bcrypt` en backend.
3. Crear frontend con `npm create vite@latest frontend -- --template react`.
4. Instalar en frontend: `react-router-dom`.

---

## FASE 1: Base de datos (`backend/schema.sql`)
- Crear DB `compraventa_db`.
- Tablas: `usuarios`, `categorias`, `productos`, `compraventas`.
- Insertar datos de prueba: categorías predefinidas y un usuario gestor + un usuario normal.

---

## FASE 2: Backend (Node.js + Express)

### 2.1 Configuración (`backend/app.js` + `backend/config/db.js`)
- `db.js`: Pool de conexiones mysql2 con promesas.
- `app.js`: Express con `express.json()`, `cookie-parser()`, CORS (`origin: http://localhost:5173`, `credentials: true`).
- Puerto 3000.

### 2.1.1 Docker Compose (`docker-compose.yml`)
- Servicio MySQL 8.0 con:
  - Puerto 3306 expuesto
  - Variable `MYSQL_ROOT_PASSWORD` y `MYSQL_DATABASE`
  - Volumen para persistencia de datos
  - Montaje de `schema.sql` en `docker-entrypoint-initdb.d/` para inicialización automática
- Comandos: `docker-compose up -d` (iniciar), `docker-compose down` (parar)

### 2.2 Auth (`/api/auth/*`)
- `POST /api/auth/register` - alta de usuario (hash bcrypt).
- `POST /api/auth/login` - verifica credenciales, firma JWT, lo devuelve en cookie HttpOnly.
- `POST /api/auth/logout` - limpia la cookie.
- `GET /api/auth/me` - devuelve usuario actual (verifica cookie).

### 2.3 Middleware auth (`middlewares/auth.js`)
- Lee `req.cookies.accessToken`, verifica JWT, adjunta `req.user`.
- Middleware `requireRole('admin')` para rutas admin.

### 2.4 Productos (`/api/productos/*`)
- `GET /api/productos` - lista con filtros (categoría, descripción, estado, precio máx) + paginación.
- `GET /api/productos/:id` - detalle (incrementa visualizaciones).
- `POST /api/productos` - crear producto (auth requerido, `vendedor_id = req.user.id`).
- `PUT /api/productos/:id` - editar producto (solo vendedor).
- `DELETE /api/productos/:id` - eliminar producto (solo vendedor).
- `GET /api/categorias` - lista de categorías.

### 2.5 Compraventas (`/api/compraventas/*`)
- `POST /api/compraventas` - solicitar compra de un producto.
- `GET /api/usuarios/:id/productos-venta` - productos en venta de un usuario.
- `GET /api/usuarios/:id/productos-vendidos` - productos vendidos.
- `GET /api/usuarios/:id/productos-comprados` - productos comprados (opcional).

### 2.6 Admin (`/api/admin/*`)
- `GET /api/admin/usuarios` - todos los usuarios (solo gestor).
- `GET /api/admin/compraventas` - todas las compraventas (solo gestor).

---

## FASE 3: Frontend (React + Vite)

### 3.1 Infraestructura
- `services/api.js`: wrapper de `fetch` con `credentials: 'include'` y base URL `http://localhost:3000/api`.
- `context/AuthContext.jsx`: estado global del usuario (usa `/api/auth/me` al cargar).
- `App.jsx`: React Router con rutas públicas/privadas.

### 3.2 Páginas
| Página | Ruta | Acceso | Descripción |
|---|---|---|---|
| `Login` | `/login` | Público | Formulario email/clave |
| `Register` | `/register` | Público | Formulario alta usuario |
| `HomePage` | `/` | Público | Buscador + filtros + grid de productos + paginación |
| `ProductDetail` | `/producto/:id` | Público | Detalle + botón "Solicitar Compra" |
| `DashboardUser` | `/dashboard` | Usuario | Alta producto + mis productos en venta/vendidos/comprados |
| `DashboardAdmin` | `/admin` | Gestor | Tabla usuarios + tabla compraventas globales |

### 3.3 Componentes reutilizables
- `Navbar` - navegación con login/logout condicional según rol.
- `ProductCard` - tarjeta de producto para el grid.
- `FilterForm` - formulario de filtros (categoría, texto, estado, precio máx).
- `Pagination` - controles de paginación.

---

## FASE 4: UI/UX y Maquetación
- **CSS Grid nativo** en la galería de productos (`grid-template-columns: repeat(auto-fill, minmax(280px, 1fr))`).
- **Bootstrap Grid** para la estructura general y formularios.
- **Mobile-first** con Media Queries.
- Paleta de colores coherente, tipografía personalizada (Google Fonts), modelo de cajas correcto.

---

## Orden de ejecución
1. **FASE 0** - Preparar estructura e instalar dependencias.
2. **FASE 1** - Script SQL.
3. **FASE 2.1** - Config backend + DB.
4. **FASE 2.1.1** - Docker Compose para MySQL.
5. **FASE 2.2-2.3** - Auth completo (register, login, logout, me, middleware).
6. **FASE 2.4** - CRUD productos + categorías.
7. **FASE 2.5** - Compraventas + listados usuario.
8. **FASE 2.6** - Rutas admin.
9. **FASE 3.1** - Infraestructura frontend (api.js, AuthContext, Router).
10. **FASE 3.2** - Páginas públicas (Login, Register, Home, ProductDetail).
11. **FASE 3.3** - Páginas privadas (DashboardUser, DashboardAdmin).
12. **FASE 4** - Estilos, responsive, CSS Grid, Bootstrap, detalles visuales.

---

## Decisiones técnicas
- **Estructura:** Carpetas separadas (backend/ y frontend/)
- **Cliente HTTP:** fetch API nativa
- **Hash contraseñas:** bcrypt
- **Puerto backend:** 3000
- **Base de datos:** MySQL 8.0 en Docker Compose
