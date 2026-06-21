# Preguntas y Respuestas - Backend

## 1. ¿Qué función tiene cada carpeta del backend?

| Carpeta | Función |
|---------|---------|
| `config/` | Configuración de la aplicación. Aquí está `db.js` que crea la conexión (pool) a MySQL. |
| `controllers/` | Lógica de negocio. Cada controlador agrupa las funciones que procesan las peticiones (ej: `authController.js` maneja register, login, logout...). |
| `middlewares/` | Funciones que se ejecutan **entre** la petición y la respuesta. Ej: `auth.js` verifica el JWT antes de dejar pasar al usuario. |
| `routes/` | Define las URLs y qué controlador/middleware atiende cada una. Es el "mapa" de la API. |

El flujo es: **Route** → **Middleware** (si lo hay) → **Controller** → **Response**

---

## 2. ¿Cuál es el funcionamiento interno de `routes/auth.js`?

```js
const router = express.Router();
```
Crea un "mini-servidor" Express que se monta sobre `/api/auth` (definido en `app.js`).

```js
router.post('/register', authController.register);
```
Cuando llega un `POST /api/auth/register`, llama directamente a la función `register` del controlador.

```js
router.get('/me', authenticateToken, authController.getMe);
```
Aquí hay **dos pasos** encadenados:
1. Primero pasa por `authenticateToken` (middleware) — si el token no es válido, responde con error y **no continúa**.
2. Si el token es válido, llama a `getMe` del controlador.

Es como una cadena de filtros: cada eslabón decide si pasa al siguiente o corta la petición.

---

## 3. ¿Por qué `register` y `login` son `async` en `authController.js`?

Porque dentro hacen operaciones que **tardan tiempo** y no bloquean el hilo:

- `await pool.query(...)` — consulta a MySQL
- `await bcrypt.hash(...)` — hashear contraseña (es costoso computacionalmente)
- `await bcrypt.compare(...)` — comparar contraseña con el hash

Sin `async/await`, tendrías que usar callbacks o promesas encadenadas (`.then().then()...`), lo cual es más lioso. `async/await` hace que el código asíncrono se lea como si fuera síncrono, pero por debajo Node.js sigue siendo no-bloqueante.

`logout` **no** es `async` porque solo limpia una cookie — es una operación instantánea, no necesita esperar nada.
