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