# Guion del video (8 a 10 minutos)

**Antes de grabar:** abrir la URL base del backend para despertarlo, APK instalado, código abierto en las pestañas `domain/models.ts`, `application/services.ts`, `adapters/ApiGateways.ts`, `bootstrap/container.ts`, y tener a mano `admin@demo.com` / `admin123`.

1. **Introducción (0:30)** – nombre, correo, ejercicio 2 · Universidades, nombre de la actividad.
2. **Requisitos y repositorio (1:00)** – mostrar el repo en GitHub, carpeta `ionic-app/`, README con la tabla de requisitos.
3. **Arquitectura en el código (1:30)** – `domain` (validaciones), `application` (casos de uso), `adapters` (HTTP y sensores), `bootstrap/container.ts`, y que la GUI solo usa `UseCases`.
4. **Pruebas unitarias (1:00)** – ejecutar `npm run test` (41 pruebas) y mostrar que pasan.
5. **Registro, login y recordatorio (1:30)** – crear cuenta, entrar, y desde "¿Olvidaste tu clave?" pedir la clave temporal; mostrar el correo recibido.
6. **CRUD Países (1:00)** – crear, editar, eliminar; mostrar **agitar** el teléfono para refrescar (acelerómetro).
7. **CRUD Universidades (1:30)** – crear con país seleccionado y botón **GPS** que rellena la ciudad; editar y eliminar; botón de página web.
8. **Reportes (1:30)** – universidades por ciudad y por rango de carreras; países por nombre y por idioma.
9. **Cierre (0:30)** – resumen, link del repositorio, salir de sesión.

Después: subir a YouTube, poner el link en `README.md` y en el documento, y hacer el último commit y push.
