# DOCUMENTACIÓN

## Dependencias utilizadas

### Backend
- express
- jsonwebtoken
- cors
- cookie-parser
- mysql2
- bcrypt
- dotenv

### Frontend
- react
- react-dom
- react-router-dom
- react-bootstrap

---

## Comandos para ejecutar el proyecto

### 1. Base de datos (Docker)
```bash
# Iniciar MySQL en Docker
docker-compose up -d

# Parar MySQL
docker-compose down
```

### 2. Backend (Express)
```bash
cd backend

# Instalar dependencias (primera vez)
npm install

# Ejecutar en modo desarrollo
npm run dev

# O ejecutar en modo producción
npm start
```
El backend estará disponible en: `http://localhost:3000`

### 3. Frontend (React + Vite)
```bash
cd frontend

# Instalar dependencias (primera vez)
npm install

# Ejecutar servidor de desarrollo
npm run dev
```
El frontend estará disponible en: `http://localhost:5173`

---

## Flujo de ejecución completo

1. Iniciar la base de datos: `docker-compose up -d`
2. Iniciar el backend: `cd backend && npm run dev`
3. Iniciar el frontend: `cd frontend && npm run dev`
4. Abrir navegador en: `http://localhost:5173`

---

## Usuarios de prueba (contraseña: 123456)

- **Administrador:** admin@compraventa.com
- **Usuario normal:** juan@email.com
- **Usuario normal:** maria@email.com

---

## Endpoints de la API

### Autenticación (`/api/auth`)

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Registrar nuevo usuario | No |
| POST | `/api/auth/login` | Iniciar sesión | No |
| POST | `/api/auth/logout` | Cerrar sesión | Sí |
| GET | `/api/auth/me` | Obtener usuario actual | Sí |

#### Ejemplo: Registro
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Test","apellidos":"User","email":"test@email.com","clave":"123456"}'
```

#### Ejemplo: Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"juan@email.com","clave":"123456"}'
```

### Productos (`/api/productos`)

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| GET | `/api/productos` | Listar productos (con filtros y paginación) | No |
| GET | `/api/productos/categorias` | Listar categorías | No |
| GET | `/api/productos/:id` | Detalle de un producto | No |
| POST | `/api/productos` | Crear producto | Sí |
| PUT | `/api/productos/:id` | Editar producto (solo vendedor) | Sí |
| DELETE | `/api/productos/:id` | Eliminar producto (solo vendedor) | Sí |

#### Parámetros de consulta para GET `/api/productos`
- `categoria` - Filtrar por categoría (ID o nombre)
- `descripcion` - Buscar en título y descripción
- `estado` - Filtrar por estado (nuevo, como nuevo, buen estado, aceptable, para piezas o reparar)
- `precio_max` - Precio máximo
- `page` - Número de página (default: 1)
- `limit` - Resultados por página (default: 10)

#### Ejemplo: Listar productos con filtros
```bash
curl "http://localhost:3000/api/productos?categoria=Electrónica&precio_max=500&page=1&limit=10"
```

#### Ejemplo: Crear producto (requiere cookie de autenticación)
```bash
curl -X POST http://localhost:3000/api/productos \
  -H "Content-Type: application/json" \
  -b "accessToken=TU_TOKEN_AQUI" \
  -d '{"titulo":"Producto nuevo","descripcion":"Descripción del producto","precio":100,"estado":"nuevo","categoria_id":1,"envio_disponible":true,"lugar_recogida":"Murcia centro"}'
```

### Compraventas (`/api/compraventas`)

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| POST | `/api/compraventas` | Solicitar compra de un producto | Sí |
| GET | `/api/compraventas/usuarios/:id/venta` | Productos en venta de un usuario | No |
| GET | `/api/compraventas/usuarios/:id/vendidos` | Productos vendidos por un usuario | No |
| GET | `/api/compraventas/usuarios/:id/comprados` | Productos comprados por un usuario | No |

#### Ejemplo: Solicitar compra (requiere cookie de autenticación)
```bash
curl -X POST http://localhost:3000/api/compraventas \
  -H "Content-Type: application/json" \
  -b "accessToken=TU_TOKEN_AQUI" \
  -d '{"producto_id":1}'
```

#### Ejemplo: Obtener productos en venta de un usuario
```bash
curl "http://localhost:3000/api/compraventas/usuarios/2/venta?page=1&limit=10"
```

#### Ejemplo: Obtener productos vendidos por un usuario
```bash
curl "http://localhost:3000/api/compraventas/usuarios/2/vendidos?page=1&limit=10"
```

### Administración (`/api/admin`)

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/usuarios` | Listar todos los usuarios | Sí (gestor) |
| GET | `/api/admin/compraventas` | Listar todas las compraventas | Sí (gestor) |

#### Ejemplo: Obtener todos los usuarios (requiere cookie de autenticación con rol gestor)
```bash
curl "http://localhost:3000/api/admin/usuarios" \
  -b "accessToken=TU_TOKEN_AQUI"
```

#### Ejemplo: Obtener todas las compraventas (requiere cookie de autenticación con rol gestor)
```bash
curl "http://localhost:3000/api/admin/compraventas" \
  -b "accessToken=TU_TOKEN_AQUI"
```

---

## Estructura del Frontend

### Carpetas principales
- `src/services/` - Servicios HTTP (api.js)
- `src/context/` - Context API (AuthContext.jsx)
- `src/pages/` - Páginas de la aplicación
- `src/components/` - Componentes reutilizables

### Servicios HTTP (`src/services/api.js`)
Wrapper de fetch con `credentials: 'include'` para enviar cookies automáticamente en todas las peticiones.

### Estado Global (`src/context/AuthContext.jsx`)
- `user` - Usuario autenticado actual
- `loading` - Estado de carga inicial
- `login(email, clave)` - Iniciar sesión
- `register(nombre, apellidos, email, clave)` - Registrar usuario
- `logout()` - Cerrar sesión
- `checkAuth()` - Verificar autenticación

### Rutas de la aplicación
| Ruta | Página | Acceso | Descripción |
|------|--------|--------|-------------|
| `/` | HomePage | Público | Listado de productos con filtros y paginación |
| `/login` | Login | Público | Formulario de inicio de sesión |
| `/register` | Register | Público | Formulario de registro de usuario |
| `/producto/:id` | ProductDetail | Público | Detalle de producto y solicitud de compra |
| `/dashboard` | DashboardUser | Usuario | Panel de usuario con gestión de productos |
| `/admin` | DashboardAdmin | Admin | Panel de administración |

### Páginas implementadas

#### Login (`/login`)
- Formulario de email y contraseña
- Redirige a `/dashboard` (usuario) o `/admin` (admin) tras login exitoso
- Enlace a página de registro

#### Register (`/register`)
- Formulario con nombre, apellidos, email, contraseña y confirmación
- Validación de contraseñas coincidentes
- Redirige a `/login` tras registro exitoso

#### HomePage (`/`)
- Listado de productos en grid responsive
- Filtros: búsqueda, categoría, estado, precio máximo
- Paginación de resultados
- Muestra categoría, estado, precio, visualizaciones, envío y ubicación

#### ProductDetail (`/producto/:id`)
- Detalle completo del producto
- Información del vendedor
- Botón "Solicitar Compra" (redirige a login si no autenticado)
- Incrementa contador de visualizaciones

#### DashboardUser (`/dashboard`)
- Panel con pestañas para gestionar productos
- **Crear Producto**: Formulario completo para dar de alta nuevos productos
- **Mis Productos en Venta**: Grid con los productos actualmente en venta del usuario
- **Productos Vendidos**: Tabla con historial de ventas realizadas
- **Productos Comprados**: Tabla con historial de compras realizadas

#### DashboardAdmin (`/admin`)
- Panel de administración exclusivo para rol admin
- Resumen estadístico: total usuarios, total compraventas, volumen total
- Tabla de todos los usuarios registrados con su rol
- Tabla de todas las compraventas realizadas en la plataforma

### Componentes reutilizables
- `ProductCard` - Tarjeta de producto para el grid
- `FilterForm` - Formulario de filtros de búsqueda
- `Pagination` - Controles de paginación
- `Navbar` - Barra de navegación con login/logout condicional según rol

#### Navbar
Barra de navegación superior que se muestra en todas las páginas. Incluye:
- Logo/título del sitio con enlace a la página principal
- **Si no está autenticado**: Enlaces a "Iniciar Sesión" y "Registrarse"
- **Si está autenticado como usuario**: Enlace a "Mi Panel" (DashboardUser)
- **Si está autenticado como admin**: Enlace a "Panel Admin" (DashboardAdmin)
- Nombre del usuario autenticado y botón "Cerrar Sesión"
- Diseño responsive con menú hamburguesa en móviles

---

## Diseño Visual y UI/UX

### Paleta de Colores
Se ha definido una paleta de colores coherente mediante variables CSS:

- **Primary**: `#4a90e2` (azul) - Color principal para botones y enlaces
- **Primary Dark**: `#357abd` - Variación oscura para hover
- **Secondary**: `#6c757d` (gris) - Color secundario
- **Success**: `#28a745` (verde) - Para acciones exitosas
- **Danger**: `#dc3545` (rojo) - Para errores y alertas
- **Warning**: `#ffc107` (amarillo) - Para advertencias
- **Info**: `#17a2b8` (cian) - Para información

### Tipografía
- **Fuente principal**: Inter (Google Fonts)
- **Pesos disponibles**: 300, 400, 500, 600, 700
- **Fallback**: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif

### Diseño Responsive
- **Mobile-first**: Diseñado primero para móviles y escalado para pantallas mayores
- **Breakpoints**:
  - `576px` - Móviles pequeños
  - `768px` - Tablets
  - `992px` - Laptops
  - `1200px` - Desktops

### Componentes Visuales Mejorados
- **Cards**: Sombras suaves, hover con elevación, bordes redondeados
- **Botones**: Transiciones suaves, hover con elevación y sombra
- **Formularios**: Focus con borde azul y sombra sutil
- **Tablas**: Bordes redondeados, hover en filas, encabezados destacados
- **Tabs**: Indicador de pestaña activa con borde inferior
- **Paginación**: Botones con hover animado y transiciones
- **Navbar**: Sombra inferior, marca con peso de fuente destacado
- **Badges**: Bordes redondeados, padding mejorado

### Efectos y Animaciones
- **Transiciones**: 0.3s ease para todos los elementos interactivos
- **Hover**: Elevación de cards y botones con `translateY`
- **Sombras**: Tres niveles (sm, md, lg) para profundidad visual
- **Gradientes**: Imágenes de productos con gradientes diagonales y overlay