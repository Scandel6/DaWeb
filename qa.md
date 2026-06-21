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

---

## 4. ¿Por qué se valida la contraseña fuera de la base de datos en `login`?

Porque **bcrypt usa hashes con salt aleatorio**, lo que significa que la misma contraseña genera un hash diferente cada vez.

Si intentaras hacer algo como:
```sql
SELECT * FROM usuarios WHERE email = ? AND clave = HASH(?)
```

No funcionaría porque:
1. **MySQL no tiene funciones nativas para bcrypt**
2. Aunque las tuviera, el salt sería diferente cada vez, así que el hash generado no coincidiría con el almacenado

Por eso el flujo correcto es:
1. Buscar el usuario por email en la BD
2. Traer el hash almacenado (`user.clave`)
3. Usar `bcrypt.compare(clave, user.clave)` que internamente extrae el salt del hash almacenado y lo usa para verificar

Es el estándar de seguridad para contraseñas hasheadas.

---

## 5. ¿Por qué `WHERE 1=1` en `getAllProducts`?

No es estrictamente necesario. Es un **truco común** para simplificar la construcción dinámica de queries. Así cada filtro puede empezar con `AND` sin tener que comprobar si es la primera condición o no. Se podría haber hecho de otra forma (por ejemplo, guardando los filtros en un array y uniéndolos con `AND`).

---

## 6. ¿Para qué sirve `countQuery` en `getAllProducts`?

Sirve para la **paginación**. La query principal tiene `LIMIT` y `OFFSET`, así que solo devuelve 10 productos por página. Pero el frontend necesita saber **cuántos productos hay en total** (con los filtros aplicados) para calcular cuántas páginas mostrar. `countQuery` hace un `COUNT(*)` con los mismos filtros pero sin LIMIT, y devuelve el total.

Sin ella, no sabrías si hay 1 página o 50.
