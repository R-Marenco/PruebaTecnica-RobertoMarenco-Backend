# Prueba Técnica - Backend (Node + Express + Prisma)

Este repositorio contiene una API mínima con usuarios y países, usando Prisma como ORM.

## Requisitos

- Node.js (>=16)
- npm o pnpm
- Una base de datos configurada y accesible (indica la URL en la variable de entorno `DATABASE_URL`)
- Variables de entorno recomendadas:
  - `DATABASE_URL` - URL de conexión a la base de datos para Prisma
  - `JWT_SECRET` - secreto para firmar/verificar JWT (si no está, el proyecto usa `default_secret` por defecto)
  - `JWT_EXPIRES_IN` - tiempo de expiración del token (ej: `1h`)


## Instalación y comandos útiles

Instala dependencias:

```powershell
npm install
```

Generar el cliente de Prisma:

```powershell
npm run prisma:generate
```

Aplicar migraciones (modo desarrollo) y sincronizar esquema con la DB:

```powershell
npm run prisma:migrate
```

Sembrar datos iniciales (seed):

```powershell
npm run prisma:seed
```

Levantar la API en modo desarrollo (watch con tsx):

```powershell
npm run dev
```


## Autenticación

- La API utiliza JWT.
- Para los endpoints protegidos debes enviar el header:
  - `Authorization: Bearer <token>`
- El token se obtiene en el endpoint de login (`POST /auth/login`).


## Endpoints

Base router: `/api` — las rutas se montan bajo `/auth`, `/usuarios` y `/paises`.

Notas generales:
- Todos los endpoints bajo `/usuarios` y `/paises` requieren token válido.
- Paginación disponible en los endpoints que listan recursos: query params `page` (por defecto 1) y `limit` (por defecto 10).

### 1) POST /auth/login
- Descripción: Autenticar usuario y obtener token JWT (y se guarda en DB para soporte de revocación).
- Body (JSON):
  - email: string (requerido)
  - password: string (requerido)
- Respuesta exitosa (200):
  - { data: {token: string}, message: "Login successful" }
- Errores:
  - 401 si las credenciales son inválidas

Ejemplo de body:
```json
{
  "email": "user@example.com",
  "password": "secret123"
}
```


### Usuarios (base: /usuarios)
Todos requieren header `Authorization: Bearer <token>`.

1. GET /usuarios
- Descripción: Obtener lista paginada de usuarios.
- Query params:
  - page: number (opcional, default: 1)
  - limit: number (opcional, default: 10)
- Respuesta (200): { data: users, metadata: { totalCount, limit, currentPage, pages } }

2. GET /usuarios/:id
- Descripción: Obtener usuario por id.
- Params: id (string)
- Respuesta (200): { data: user }
- 404 si no existe

3. POST /usuarios
- Descripción: Crear un nuevo usuario.
- Body (JSON):
  - email: string (requerido)
  - name: string (requerido)
  - username: string (requerido)
  - password: string (requerido)
  - countryCode: string (código del país existente, requerido)
- Respuesta (201): { data: newUser }
- Errores posibles:
  - 400 si email/username ya existen o countryCode no existe

Ejemplo de body:
```json
{
  "email": "nuevo@example.com",
  "name": "Nombre Apellido",
  "username": "nuevo_usuario",
  "password": "MiPassword123",
  "countryCode": "AR"
}
```

4. PUT /usuarios/:id
- Descripción: Actualizar un usuario (parcialmente).
- Params: id (string)
- Body (JSON) — campos opcionales:
  - email?: string
  - name?: string
  - username?: string
  - password?: string (si se envía, se hashea con la salt del usuario)
  - countryCode?: string
- Respuesta (201): { data: updatedUser }
- Errores:
  - 400 si email/username en uso o countryCode inválido
  - 404 si usuario no existe

Ejemplo de body (actualización parcial):
```json
{
  "name": "Nuevo Nombre",
  "countryCode": "US"
}
```

5. DELETE /usuarios/:id
- Descripción: Eliminar un usuario por id.
- Params: id (string)
- Respuesta (200): { data: deletedUser }
- 404 si no existe


### Países (base: /paises)
Todos requieren header `Authorization: Bearer <token>`.

1. GET /paises
- Descripción: Obtener lista paginada de países.
- Query params: `page`, `limit` (opcional)
- Respuesta (200): { data: countries, metadata }

2. POST /paises
- Descripción: Crear un país.
- Body (JSON):
  - name: string (requerido)
  - code: string (requerido) — debe ser único
- Respuesta (201): { data: newCountry }
- Errores:
  - 400 si ya existe un país con ese código

Ejemplo de body:
```json
{
  "name": "Argentina",
  "code": "AR"
}
```

3. PUT /paises/:id
- Descripción: Actualizar país (parcialmente).
- Params: id (string)
- Body (JSON) — campos opcionales:
  - name?: string
  - code?: string
- Respuesta (200): { data: updatedCountry }
- Errores:
  - 404 si el país no existe
  - 400 si el nuevo code ya está en uso

4. DELETE /paises/:id
- Descripción: Eliminar país por id.
- Params: id (string)
- Respuesta (200): { data: deletedCountry }
- 404 si no existe


## Notas y recomendaciones

- Asegúrate de establecer `DATABASE_URL` antes de ejecutar `prisma:generate `, `prisma:migrate` o `prisma:seed`.
- Recomendable configurar `JWT_SECRET` en entorno de producción.
- Los tokens se almacenan en la tabla `Token` (Prisma) para soportar revocación.


## Comandos rápidos (PowerShell)

```powershell
# instalar dependencias
npm install

# generar cliente prisma
npm run prisma:generate

# aplicar migraciones (dev)
npm run prisma:migrate

# ejecutar seed
npm run prisma:seed

# iniciar en modo dev
npm run dev
```