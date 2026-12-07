# 🍳 CookFlow

Aplicación web para guardar recetas, preparar listas de la compra y valorar restaurantes.

Proyecto del grado: base de datos en **SQL Server**, API REST en **Node.js + Express** y frontend en **HTML, CSS y JavaScript**.

## Funcionalidades

- Listado de recetas con buscador y filtro por categoría, y detalle con ingredientes (cantidades por persona).
- Registro e inicio de sesión (contraseñas cifradas con bcrypt, autenticación con JWT).
- Crear, editar y eliminar recetas propias, con ingredientes dinámicos.
- Favoritos.
- Listas de la compra con nombre editable: se indica el número de personas, se añaden recetas y los ingredientes repetidos se suman.
- Restaurantes: ranking por puntuación media y registro de visitas con nota y comentario.
- Panel de administración (categorías, ingredientes y restaurantes) y edición de cualquier receta, solo para el rol `admin`.

## Estructura

```
COOKFLOW/
  Backend/
    app.js            configuración de Express (CORS, helmet, rutas)
    server.js         arranque del servidor
    controllers/      lógica de cada recurso
    routes/           rutas de la API
    middleware/       auth (JWT) y soloAdmin
    db/               conexión y utilidades
    scripts/          seedUsuarios.js
    database/         scripts SQL
    tests/            pruebas automáticas (Jest + Supertest)
  Frontend/
    *.html, css/, js/, img/
```

## Requisitos

- Node.js 18 o superior
- SQL Server (Express vale) y SQL Server Management Studio
- VS Code con la extensión Live Server (para el frontend)

## Instalación

### 1. Base de datos

Ejecuta en SSMS, en este orden, los scripts de `Backend/database/`:

1. `00_crear_bd.sql`
2. `01_tablas.sql`
3. `02_procedimientos.sql`

Crea un login de SQL Server para la aplicación (elige tu propia contraseña) y activa el modo de autenticación mixto:

```sql
CREATE LOGIN cookflow_app WITH PASSWORD = '<tu_contraseña>';
USE CookFlow;
CREATE USER cookflow_app FOR LOGIN cookflow_app;
ALTER ROLE db_datareader ADD MEMBER cookflow_app;
ALTER ROLE db_datawriter ADD MEMBER cookflow_app;
GRANT EXECUTE TO cookflow_app;
```

### 2. Backend

```bash
cd Backend
npm install
```

Copia `.env.example` a `.env` y rellénalo:

```env
DB_SERVER=localhost
DB_INSTANCE=SQLEXPRESS01
DB_NAME=CookFlow
DB_USER=cookflow_app
DB_PASSWORD=
JWT_SECRET=
JWT_EXPIRES=2h
CORS_ORIGIN=http://127.0.0.1:5500,http://localhost:5500
SEED_ADMIN_PASSWORD=
```

Genera el secreto JWT con:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

El `.env` nunca debe subirse al repositorio (ya está en `.gitignore`).

### 3. Datos de ejemplo (opcional)

1. Define `SEED_ADMIN_PASSWORD` en el `.env` (contraseña del usuario administrador).
2. Crea los usuarios (sus contraseñas se guardan cifradas, por eso se hace con Node):
   ```bash
   node scripts/seedUsuarios.js
   ```
3. Ejecuta `database/03_seed.sql` en SSMS.

### 4. Arrancar

```bash
npm start        # o: npm run dev (se reinicia al guardar)
```

API en `http://localhost:3000`. Abre `Frontend/index.html` con Live Server.

## Usuarios de prueba

| Email | Contraseña | Rol |
|---|---|---|
| cookflow@cookflow.com | la definida en `SEED_ADMIN_PASSWORD` | admin |
| marta@demo.com | demo1234 | usuario |
| luis@demo.com | demo1234 | usuario |

Las cuentas demo son solo para pruebas locales.

## API

Las rutas protegidas necesitan la cabecera `Authorization: Bearer <token>` (el token se obtiene en `/usuarios/login`).

| Recurso | Públicas | Con login |
|---|---|---|
| `/recetas` | GET `/`, `/:id`, `/categoria/:id`, `/:id/ingredientes` | POST, PUT, DELETE (solo autor o admin), ingredientes de receta |
| `/categorias` | GET | POST, PUT, DELETE (admin) |
| `/ingredientes` | GET (`?buscar=`) | POST, PUT, DELETE (admin) |
| `/restaurantes` | GET, `/ranking`, `/:id` | POST, PUT, DELETE (admin) |
| `/usuarios` | POST `/registro`, `/login` | GET `/:id` y PUT/DELETE (solo la propia cuenta o admin); GET `/` solo admin |
| `/visitas` | - | GET, POST, PUT `/:RESid`, DELETE `/:RESid` |
| `/favoritos` | - | GET, POST `/:RECid`, DELETE `/:RECid` |
| `/listas` | - | GET, POST, PUT `/:id`, DELETE `/:id`, `/:id/items`, `/:id/receta/:RECid` (solo del propietario) |

## Seguridad

- Contraseñas con bcrypt; el hash nunca se devuelve por la API.
- JWT con caducidad (2 h) y rol incluido.
- Rutas de escritura de catálogos solo para administradores; el usuario sale siempre del token, no del cuerpo de la petición.
- Cada usuario solo accede a sus propias listas, visitas y favoritos.
- CORS restringido a los orígenes de `CORS_ORIGIN`, cabeceras con `helmet` y límite de intentos en login y registro.
- Consultas mediante procedimientos almacenados con parámetros (sin concatenar SQL).
- Credenciales y clave JWT en variables de entorno, fuera del repositorio.
- Para producción: HTTPS, y sustituir el token en `localStorage` por una cookie `httpOnly`, `Secure` y `SameSite` con protección CSRF.

## Pruebas automáticas

Las pruebas (Jest + Supertest) comprueban autenticación, permisos y listas de la compra (escalado por personas, suma de repetidos y aislamiento entre usuarios). Se ejecutan contra una base aparte, `CookFlow_test`, y un guardián impide usar cualquier base que no acabe en `_test`.

1. Crea `CookFlow_test` y carga en ella los scripts `01`, `02` y `03` (cambiando el nombre de la base).
2. Crea los usuarios con `DB_NAME=CookFlow_test`.
3. Copia `.env.test.example` a `.env.test` y rellénalo.
4. Ejecuta:
   ```bash
   npm test
   ```

## Estado del proyecto

- [x] Base de datos y procedimientos almacenados
- [x] API completa con autenticación y roles
- [x] Frontend: recetas, favoritos, listas, restaurantes y panel de admin
- [x] Imágenes de recetas
- [x] Pruebas automáticas
- [x] Memoria del proyecto
- [ ] Despliegue

## Autor

Oscar · [github.com/osca958](https://github.com/osca958)
