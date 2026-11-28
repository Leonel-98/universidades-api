/**
 * Adaptadores de persistencia (puertos *Repository). `db` es cualquier objeto con
 * `query(sql, params) -> { rows }` (pg.Pool en producción, pg-mem en pruebas).
 */
const normalizar = (s) => String(s ?? '').trim()

function repositorio(db, { tabla, columnas, desdeFila, aFila, orden = 'id' }) {
  const lista = columnas.join(', ')
  const marcas = columnas.map((_, i) => `$${i + 1}`).join(', ')
  const asignaciones = columnas.map((c, i) => `${c} = $${i + 1}`).join(', ')
  const filas = async (sql, params = []) => (await db.query(sql, params)).rows.map(desdeFila)

  return {
    filas,
    findAll: () => filas(`SELECT * FROM ${tabla} ORDER BY ${orden}`),
    async findById(id) { return (await filas(`SELECT * FROM ${tabla} WHERE id = $1`, [id]))[0] ?? null },
    async existsById(id) { return (await db.query(`SELECT 1 FROM ${tabla} WHERE id = $1`, [id])).rows.length > 0 },
    async deleteById(id) { await db.query(`DELETE FROM ${tabla} WHERE id = $1`, [id]) },
    async save(entidad) {
      const valores = aFila(entidad)
      if (entidad.id == null) {
        const r = await db.query(`INSERT INTO ${tabla} (${lista}) VALUES (${marcas}) RETURNING *`, valores)
        return desdeFila(r.rows[0])
      }
      const r = await db.query(
        `UPDATE ${tabla} SET ${asignaciones} WHERE id = $${columnas.length + 1} RETURNING *`,
        [...valores, entidad.id],
      )
      return desdeFila(r.rows[0])
    },
  }
}

export function crearRepositorios(db) {
  const paisBase = repositorio(db, {
    tabla: 'paises',
    columnas: ['nombre', 'codigo', 'idioma', 'moneda'],
    desdeFila: (r) => ({ id: r.id, nombre: r.nombre, codigo: r.codigo, idioma: r.idioma, moneda: r.moneda }),
    aFila: (p) => [p.nombre, p.codigo, p.idioma, p.moneda],
  })
  const paises = {
    ...paisBase,
    findByNombreContiene: (t) =>
      paisBase.filas('SELECT * FROM paises WHERE lower(nombre) LIKE $1 ORDER BY id', [`%${normalizar(t).toLowerCase()}%`]),
    findByIdioma: (i) =>
      paisBase.filas('SELECT * FROM paises WHERE lower(idioma) = $1 ORDER BY id', [normalizar(i).toLowerCase()]),
  }

  const uniBase = repositorio(db, {
    tabla: 'universidades',
    columnas: ['nombre', 'categoria', 'web', 'rector', 'email', 'acceso', 'telefono', 'ciudad', 'numero_carreras', 'num_sedes', 'pais_id'],
    desdeFila: (r) => ({
      id: r.id, nombre: r.nombre, categoria: r.categoria, web: r.web, rector: r.rector, email: r.email,
      acceso: r.acceso, telefono: r.telefono, ciudad: r.ciudad,
      numeroCarreras: r.numero_carreras, numSedes: r.num_sedes, paisId: r.pais_id,
    }),
    aFila: (u) => [u.nombre, u.categoria, u.web, u.rector, u.email, u.acceso, u.telefono, u.ciudad, u.numeroCarreras, u.numSedes, u.paisId],
  })
  const universidades = {
    ...uniBase,
    findByCiudad: (c) =>
      uniBase.filas('SELECT * FROM universidades WHERE lower(ciudad) = $1 ORDER BY id', [normalizar(c).toLowerCase()]),
    async existsByPaisId(paisId) {
      return (await db.query('SELECT 1 FROM universidades WHERE pais_id = $1 LIMIT 1', [paisId])).rows.length > 0
    },
    findByNumeroCarrerasEntre: (min, max) =>
      uniBase.filas('SELECT * FROM universidades WHERE numero_carreras >= $1 AND numero_carreras <= $2 ORDER BY id', [min, max]),
  }

  const usuBase = repositorio(db, {
    tabla: 'usuarios',
    columnas: ['nombre', 'email', 'password', 'rol'],
    desdeFila: (r) => ({ id: r.id, nombre: r.nombre, email: r.email, password: r.password, rol: r.rol }),
    aFila: (u) => [u.nombre, u.email, u.password, u.rol],
  })
  const usuarios = {
    ...usuBase,
    async findByEmail(e) {
      return (await usuBase.filas('SELECT * FROM usuarios WHERE lower(email) = $1', [normalizar(e).toLowerCase()]))[0] ?? null
    },
    async existsByEmail(e) { return (await this.findByEmail(e)) !== null },
    findByRol: (r) =>
      usuBase.filas('SELECT * FROM usuarios WHERE lower(rol) = $1 ORDER BY id', [normalizar(r).toLowerCase()]),
    findByNombreContiene: (t) =>
      usuBase.filas('SELECT * FROM usuarios WHERE lower(nombre) LIKE $1 ORDER BY id', [`%${normalizar(t).toLowerCase()}%`]),
  }

  return { paises, universidades, usuarios }
}
