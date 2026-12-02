# 🍳 CookFlow

Aplicación web para guardar recetas, preparar listas de la compra y valorar restaurantes.

Proyecto del grado: base de datos en **SQL Server**, API REST en **Node.js + Express** y frontend en **HTML, CSS y JavaScript**.

## Funcionalidades

- Listado de recetas con buscador y filtro por categoría, y detalle con ingredientes (cantidades por persona).
- Registro e inicio de sesión (contraseñas cifradas con bcrypt, autenticación con JWT).
- Crear, editar y eliminar recetas propias, con ingredientes dinámicos.
- Favoritos.
- Listas de la compra con nombre editable: se indica el número de personas y se añaden recetas; los ingredientes repetidos se suman.
- Restaurantes: ranking por puntuación media y registro de visitas con nota y comentario.
- Panel de administración (categorías, ingredientes y restaurantes) y edición de cualquier receta, solo para el rol `admin`.

## Estructura

```
COOKFLOW/
  Backend/
    app.js
    controllers/     lógica de cada recurso
    routes/          rutas de la API
    middleware/      auth (JWT) y soloAdmin
    db/              conexión y utilidades
    scripts/         seedUsuarios.js
    database/        scripts SQL
  Frontend/
    *.html, css/, js/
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

Crea un login de SQL Server para la aplicación (cambia la contraseña) y activa el modo de autenticación mixto:

```sql
CREATE LOGIN cookflow_app WITH PASSWORD = 'TuPasswordSegura123!';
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
DB_PASSWORD=...
JWT_SECRET=una_cadena_larga_y_aleatoria
JWT_EXPIRES=2h
```

Genera el secreto con:
`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

### 3. Datos de ejemplo (opcional)

```bash
node scripts/seedUsuarios.js
```

Después ejecuta `database/03_seed.sql` en SSMS (el orden importa: los usuarios se crean con Node porque sus contraseñas van cifradas).

### 4. Arrancar

```bash
node app.js
```

API en `http://localhost:3000`. Abre `Frontend/index.html` con Live Server.

## Usuarios de prueba

| Email | Contraseña | Rol |
|---|---|---|
| cookflow@cookflow.com | CookFlow2026! | admin |
| marta@demo.com | demo1234 | usuario |
| luis@demo.com | demo1234 | usuario |

Son credenciales de demostración; no las uses en un entorno real.

## API

Las rutas protegidas necesitan la cabecera `Authorization: Bearer <token>` (el token se obtiene en `/usuarios/login`).

| Recurso | Públicas | Con login |
|---|---|---|
| `/recetas` | GET `/`, `/:id`, `/categoria/:id`, `/:id/ingredientes` | POST, PUT, DELETE (solo autor o admin), ingredientes de receta |
| `/categorias` | GET | POST, PUT, DELETE (admin) |
| `/ingredientes` | GET (`?buscar=`) | POST, PUT, DELETE (admin) |
| `/restaurantes` | GET, `/ranking`, `/:id` | POST, PUT, DELETE (admin) |
| `/usuarios` | POST `/registro`, `/login` | GET, PUT, DELETE (solo la propia cuenta) |
| `/visitas` | - | GET, POST, PUT `/:RESid`, DELETE `/:RESid` |
| `/favoritos` | - | GET, POST `/:RECid`, DELETE `/:RECid` |
| `/listas` | - | GET, POST, PUT `/:id`, DELETE `/:id`, `/:id/items`, `/:id/receta/:RECid` |

## Seguridad

- Contraseñas con bcrypt; el hash nunca se devuelve por la API.
- JWT con caducidad (2 h) y rol incluido.
- Todas las consultas usan procedimientos almacenados con parámetros (sin concatenar SQL).
- El usuario sale del token, no del cuerpo de la petición.
- `.env` está en `.gitignore`.

## Estado del proyecto

- [x] Base de datos y procedimientos almacenados
- [x] API completa con autenticación y roles
- [x] Frontend: recetas, favoritos, listas, restaurantes y panel de admin
- [ ] Imágenes de las recetas
- [ ] Adaptación completa a móvil
- [ ] Despliegue

## Autor

Oscar · [github.com/osca958](https://github.com/osca958)