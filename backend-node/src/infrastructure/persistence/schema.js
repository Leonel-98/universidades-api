/** Crea las tablas si no existen (equivale a ddl-auto=update del backend Java). */
export async function crearEsquema(db) {
  await db.query(`CREATE TABLE IF NOT EXISTS paises (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    codigo VARCHAR(255) NOT NULL,
    idioma VARCHAR(255),
    moneda VARCHAR(255)
  )`)
  await db.query(`CREATE TABLE IF NOT EXISTS universidades (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    categoria VARCHAR(255),
    web VARCHAR(255),
    rector VARCHAR(255),
    email VARCHAR(255),
    acceso VARCHAR(255),
    telefono VARCHAR(255),
    ciudad VARCHAR(255),
    numero_carreras INTEGER,
    num_sedes INTEGER,
    pais_id INTEGER NOT NULL REFERENCES paises(id)
  )`)
  await db.query(`CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol VARCHAR(255) NOT NULL
  )`)
}
