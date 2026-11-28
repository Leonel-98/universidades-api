# Universidades API (Node + Express + PostgreSQL)

Backend equivalente al de Spring Boot de este repositorio: **mismos endpoints y mismos JSON**, así la app Ionic funciona cambiando solo `VITE_API_BASE_URL`.

## Arquitectura hexagonal

```
src/
├── domain/          errores y validaciones (sin Express ni pg)
├── application/     casos de uso (Pais, Universidad, Usuario, Auth) y contratos de puertos
├── infrastructure/
│   ├── persistence/ repositorios PostgreSQL + esquema
│   ├── security/    BCrypt
│   ├── email/       Brevo por API HTTP
│   └── web/         rutas Express y manejo de errores
├── bootstrap.js     único lugar donde se cablea todo (y crea el admin inicial)
└── server.js        lee variables de entorno y arranca
```

## Ejecutar

```bash
cd backend-node
npm install
cp .env.example .env     # exporta DATABASE_URL (Node no lee .env solo): export $(cat .env | xargs)
npm start                # http://localhost:8080
npm test                 # 27 pruebas (pg-mem, sin instalar PostgreSQL)
```

Las tablas se crean solas al arrancar. Usuario inicial: `admin@demo.com` / `admin123`.

## Endpoints

| Recurso | Rutas |
|---|---|
| Salud | `GET /` |
| Auth | `POST /api/auth/login` `{email,password}` · `POST /api/auth/recuperar` `{email}` |
| Países | `GET/POST /api/paises` · `GET/PUT/DELETE /api/paises/{id}` · `GET /api/paises/reportes/por-nombre?texto=` · `.../por-idioma?idioma=` |
| Universidades | `GET/POST /api/universidades` · `GET/PUT/DELETE /api/universidades/{id}` · `.../reportes/por-ciudad?ciudad=` · `.../reportes/por-carreras?min=&max=` |
| Usuarios | `GET/POST /api/usuarios` · `GET/PUT/DELETE /api/usuarios/{id}` · `.../reportes/por-rol?rol=` · `.../reportes/por-nombre?texto=` |

Códigos: `201` al crear, `204` al eliminar, `400 {error, campos}` por datos inválidos, `401`, `404` y `409` con `{error}`. Las respuestas nunca incluyen la clave.

Diferencia con el backend Java: no deja eliminar un país que tiene universidades (`409`).

## Desplegar gratis

1. **Base de datos:** crea un PostgreSQL gratis (Neon o Supabase) y copia su cadena de conexión.
2. **Render:** *New > Web Service* desde este repo, *Root Directory* `backend-node`, runtime Docker (usa el `Dockerfile`) o Node con `npm install` / `npm start`.
3. Variables de entorno: `DATABASE_URL` y, para el correo, `BREVO_API_KEY` y `MAIL_FROM`.
4. Pon la URL de Render en `VITE_API_BASE_URL` de la app Ionic.
