# Universidades API (Arquitectura Hexagonal)
Backend REST para la app Kodular. Spring Boot 3 + PostgreSQL.
- `domain`: modelos y excepciones (sin dependencias de frameworks)
- `application`: puertos (in/out) y casos de uso (services)
- `infrastructure`: adaptadores (REST, JPA, email, seguridad) y configuración

Swagger: `/swagger-ui.html`

Usuario inicial: `admin@demo.com` / `admin123`

## App móvil (Ionic + Vue)

La app Android que consume esta API está en [`ionic-app/`](ionic-app/README.md).

## Backend Node + PostgreSQL (usado por la app Ionic)

Además del backend Spring Boot, el repositorio incluye [`backend-node/`](backend-node/README.md): Node 22 + Express 5 + PostgreSQL con **los mismos endpoints** y arquitectura hexagonal. Está desplegado en Render (Docker + base de datos PostgreSQL gratuita) en https://universidades-api.onrender.com y envía el correo de recuperación de clave con Brevo.

- App móvil: [`ionic-app/`](ionic-app/README.md) · APK: [`ionic-app/AppUniversidades.apk`](ionic-app/AppUniversidades.apk)
- Pruebas: 41 en la app y 27 en el backend.
