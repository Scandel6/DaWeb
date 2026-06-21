# Plataforma de Compraventa de 2ª Mano

Aplicación web para compraventa de productos de segunda mano. Permite registrar usuarios, publicar productos, buscar con filtros, gestionar compraventas y administrar el sistema.

## Requisitos

- Node.js >= 18
- Docker y Docker Compose
- npm

## Arranque

### 1. Base de datos

```bash
docker-compose up -d
```

Esto levanta MySQL 8.0 en el puerto 3306 y ejecuta `schema.sql` automáticamente para crear las tablas y los datos de prueba.

### 2. Backend

```bash
cd backend
cp .env.example .env      # <-- configurar variables
npm install
npm run dev
```

Variables de entorno necesarias en `backend/.env`:

| Variable | Descripción | Default |
|----------|-------------|---------|
| `DB_HOST` | Host de MySQL | `localhost` |
| `DB_USER` | Usuario de MySQL | `root` |
| `DB_PASSWORD` | Contraseña de MySQL | *(vacío)* |
| `DB_NAME` | Nombre de la base de datos | `compraventa_db` |
| `JWT_SECRET` | Secreto para firmar tokens JWT | *(obligatorio)* |

Backend disponible en `http://localhost:3000`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend disponible en `http://localhost:5173`.

## Usuarios de prueba

Contraseña para todos: `123456`

| Rol | Email |
|-----|-------|
| Admin | admin@compraventa.com |
| Usuario | juan@email.com |
| Usuario | maria@email.com |

## Parar el proyecto

```bash
# Parar backend y frontend: Ctrl+C en cada terminal
# Parar base de datos:
docker-compose down
```
