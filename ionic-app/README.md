# AppUniversidades (Ionic + Vue 3 + Capacitor)

App móvil Android del **Ejercicio 2 · Universidades**. Consume el backend Node + Express + PostgreSQL de este repositorio (carpeta [`backend-node/`](../backend-node/README.md)), desplegado en Render, y está organizada con **arquitectura hexagonal**.

- **Backend en producción:** https://universidades-api.onrender.com
- **APK:** [`AppUniversidades.apk`](AppUniversidades.apk)
- **Video:** ver la sección *Video* al final

> **Nota:** el backend usa el plan gratuito de Render y se duerme tras unos minutos sin uso. Si la primera petición muestra "No se pudo conectar con el servidor", espera cerca de un minuto (o abre https://universidades-api.onrender.com en el navegador) y vuelve a intentar.

## Requisitos de la actividad

| Requisito | Dónde está |
|---|---|
| Base de datos gratuita en internet | PostgreSQL del backend desplegado en Render |
| CRUD de 2 tablas | **Universidades** (`/universidades`) y **Países** (`/paises`, tabla relacionada por `paisId`) |
| 2 reportes parametrizados por tabla | Universidades: por ciudad, por rango de carreras · Países: por nombre, por idioma |
| Login, registro y recordatorio de clave | `/login`, `/registro`, `/recuperar` (el backend envía una clave temporal por correo) |
| 2 sensores | **GPS** (botón "Usar mi ubicación" rellena la ciudad) y **acelerómetro** (agitar refresca las listas) |

## Entidades

- **Universidad**: `id, nombre, categoria, web, rector, email, acceso, telefono, ciudad, numeroCarreras, numSedes, paisId`
- **País**: `id, nombre, codigo, idioma, moneda`

## Arquitectura

```
ionic-app/src/
├── domain/        modelos + validaciones, objetos de valor (Email, Clave), errores y puertos (sin Vue ni fetch)
├── application/   casos de uso (UseCases) y su implementación (AppService)
├── adapters/      HttpClient, gateways del API, sesión (Preferences), GPS/acelerómetro/enlaces (Capacitor)
├── bootstrap/     container.ts: único lugar donde se arma todo
└── entrypoint/gui/  router (guardia de sesión), contexto provide/inject y vistas Ionic
```

La interfaz solo habla con `UseCases`; el dominio no importa Vue, Ionic ni `fetch`.

## API consumido

Base: la URL del backend (`VITE_API_BASE_URL`). Sin token: el login devuelve el usuario y la app guarda la sesión localmente.

| Acción | Endpoint |
|---|---|
| Login | `POST /api/auth/login` `{email, password}` |
| Registro | `POST /api/usuarios` `{nombre, email, password, rol}` |
| Recordar clave | `POST /api/auth/recuperar` `{email}` |
| CRUD universidades | `GET/POST /api/universidades`, `GET/PUT/DELETE /api/universidades/{id}` |
| CRUD países | `GET/POST /api/paises`, `GET/PUT/DELETE /api/paises/{id}` |
| Reportes universidades | `GET /api/universidades/reportes/por-ciudad?ciudad=` · `.../por-carreras?min=&max=` |
| Reportes países | `GET /api/paises/reportes/por-nombre?texto=` · `.../por-idioma?idioma=` |

Los errores llegan como `{"error": "..."}` y se muestran en español. Usuario de prueba: `admin@demo.com` / `admin123`.

> Render gratis **duerme** el servicio: la primera petición puede tardar hasta un minuto. Despiértalo abriendo la URL base en el navegador antes de probar o grabar.

## Ejecutar

```bash
cd ionic-app
cp .env.example .env        # y escribe la URL real de tu backend en VITE_API_BASE_URL
npm install
npm run dev                 # navegador
npm run test                # pruebas unitarias (Vitest)
npm run build               # vue-tsc + vite build
```

## Generar el APK

```bash
cd ionic-app
npm install                 # imprescindible: Gradle lee ../node_modules/@capacitor/*
npm run build               # usa la URL del .env: debe existir antes de compilar
npx cap sync android
```

En **Android Studio**: `File > Open` → `ionic-app/android` → JDK 21 → esperar Gradle →
`Build > Generate App Bundles or APKs > Generate APKs`. El APK queda en
`android/app/build/outputs/apk/debug/app-debug.apk`; cópialo como `ionic-app/AppUniversidades.apk`.

Probar: instalar en BlueStacks o celular y recorrer registro, login, CRUD de ambas tablas, 4 reportes, GPS y agitar.

## Capturas de la app

Capturas tomadas en tamaño de celular (390 × 844) con la app compilada y el backend de este repositorio ejecutándose en local con datos de ejemplo. Las pantallas de login, registro, recuperar clave, menú, CRUD y reportes son las mismas que se ven en el APK.

| | | |
|---|---|---|
| ![Login](docs/capturas/01-login.png) | ![Registro](docs/capturas/02-registro.png) | ![Recuperar clave](docs/capturas/04-recuperar-clave.png) |
| Login | Registro | Recordar clave |
| ![Menú](docs/capturas/05-menu.png) | ![Países](docs/capturas/06-paises-lista.png) | ![País nuevo](docs/capturas/07-pais-formulario.png) |
| Menú | CRUD Países | Formulario de país |
| ![Universidades](docs/capturas/09-universidades-lista.png) | ![Universidad con GPS](docs/capturas/10-universidad-formulario-gps.png) | ![Reporte por ciudad](docs/capturas/11-reporte-universidades-ciudad.png) |
| CRUD Universidades | Formulario con GPS | Reporte por ciudad |
| ![Reporte por carreras](docs/capturas/12-reporte-universidades-carreras.png) | ![Países por nombre](docs/capturas/13-reporte-paises-nombre.png) | ![Países por idioma](docs/capturas/14-reporte-paises-idioma.png) |
| Reporte por carreras | Países por nombre | Países por idioma |

## Pruebas

- App: `npm run test` → **41 pruebas** aprobadas (dominio, casos de uso y adaptadores).
- Backend: `cd backend-node && npm test` → **27 pruebas** aprobadas.

## Video

Link: _pendiente_
