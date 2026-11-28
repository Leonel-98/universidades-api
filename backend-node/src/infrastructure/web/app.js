import cors from 'cors'
import express from 'express'
import {
  ArgumentoInvalidoError,
  CredencialesInvalidasError,
  RecursoDuplicadoError,
  RecursoNoEncontradoError,
  ValidacionError,
} from '../../domain/errors.js'
import {
  validarLogin, validarPais, validarRecuperar, validarUniversidad, validarUsuario,
} from '../../domain/validation.js'

const sinPassword = ({ password: _p, ...u }) => u

function idDe(req) {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id <= 0) throw new ArgumentoInvalidoError(`Identificador inválido: ${req.params.id}`)
  return id
}

function param(req, nombre) {
  const v = req.query[nombre]
  if (v === undefined || String(v).trim() === '') throw new ArgumentoInvalidoError(`Falta el parámetro '${nombre}'`)
  return String(v)
}

function entero(req, nombre) {
  const n = Number(param(req, nombre))
  if (!Number.isInteger(n)) throw new ArgumentoInvalidoError(`El parámetro '${nombre}' debe ser un número entero`)
  return n
}

/** CRUD genérico: recurso -> servicio + validador + presentación. */
function crud({ servicio, validar, presentar = (x) => x, extras = () => {} }) {
  const r = express.Router()
  extras(r) // los reportes van antes de /:id
  r.post('/', async (req, res) => res.status(201).json(presentar(await servicio.crear(validar(req.body)))))
  r.get('/', async (_req, res) => res.json((await servicio.listar()).map(presentar)))
  r.get('/:id', async (req, res) => res.json(presentar(await servicio.obtener(idDe(req)))))
  r.put('/:id', async (req, res) => res.json(presentar(await servicio.actualizar(idDe(req), validar(req.body)))))
  r.delete('/:id', async (req, res) => { await servicio.eliminar(idDe(req)); res.status(204).end() })
  return r
}

export function crearApp({ paisService, universidadService, usuarioService, authService }) {
  const app = express()
  app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'] }))
  app.use(express.json())

  app.get('/', (_req, res) => res.json({ status: 'OK', api: 'Universidades API' }))

  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = validarLogin(req.body)
    res.json(sinPassword(await authService.login(email, password)))
  })
  app.post('/api/auth/recuperar', async (req, res) => {
    await authService.recuperarClave(validarRecuperar(req.body).email)
    res.json({ mensaje: 'Si el email existe, recibirás una contraseña temporal en tu correo' })
  })

  app.use('/api/paises', crud({
    servicio: paisService,
    validar: validarPais,
    extras: (r) => {
      r.get('/reportes/por-nombre', async (req, res) => res.json(await paisService.reportePorNombre(param(req, 'texto'))))
      r.get('/reportes/por-idioma', async (req, res) => res.json(await paisService.reportePorIdioma(param(req, 'idioma'))))
    },
  }))
  app.use('/api/universidades', crud({
    servicio: universidadService,
    validar: validarUniversidad,
    extras: (r) => {
      r.get('/reportes/por-ciudad', async (req, res) => res.json(await universidadService.reportePorCiudad(param(req, 'ciudad'))))
      r.get('/reportes/por-carreras', async (req, res) =>
        res.json(await universidadService.reportePorRangoCarreras(entero(req, 'min'), entero(req, 'max'))))
    },
  }))
  app.use('/api/usuarios', crud({
    servicio: usuarioService,
    validar: validarUsuario,
    presentar: sinPassword,
    extras: (r) => {
      r.get('/reportes/por-rol', async (req, res) =>
        res.json((await usuarioService.reportePorRol(param(req, 'rol'))).map(sinPassword)))
      r.get('/reportes/por-nombre', async (req, res) =>
        res.json((await usuarioService.reportePorNombre(param(req, 'texto'))).map(sinPassword)))
    },
  }))

  app.use((_req, res) => res.status(404).json({ error: 'Ruta no encontrada' }))

  // Manejo global de errores: mismo formato {error: "..."} que el backend Java.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err instanceof ValidacionError) return res.status(400).json({ error: err.message, campos: err.campos })
    if (err instanceof RecursoNoEncontradoError) return res.status(404).json({ error: err.message })
    if (err instanceof RecursoDuplicadoError) return res.status(409).json({ error: err.message })
    if (err instanceof CredencialesInvalidasError) return res.status(401).json({ error: err.message })
    if (err instanceof ArgumentoInvalidoError) return res.status(400).json({ error: err.message })
    if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' })
    if (err?.code === '23503') return res.status(409).json({ error: 'No se puede eliminar: hay universidades que pertenecen a este país' })
    console.error(err)
    res.status(500).json({ error: 'Error interno del servidor' })
  })

  return app
}
