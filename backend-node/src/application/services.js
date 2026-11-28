import { randomInt } from 'node:crypto'
import {
  ArgumentoInvalidoError,
  CredencialesInvalidasError,
  RecursoDuplicadoError,
  RecursoNoEncontradoError,
} from '../domain/errors.js'

// ---------- Países ----------
export class PaisService {
  constructor(repo, universidadRepo) { this.repo = repo; this.universidadRepo = universidadRepo }
  crear(p) { return this.repo.save({ ...p, id: null }) }
  async obtener(id) {
    const p = await this.repo.findById(id)
    if (!p) throw new RecursoNoEncontradoError(`País no encontrado: ${id}`)
    return p
  }
  listar() { return this.repo.findAll() }
  async actualizar(id, p) {
    await this.obtener(id)
    return this.repo.save({ ...p, id })
  }
  async eliminar(id) {
    await this.obtener(id)
    if (await this.universidadRepo.existsByPaisId(id)) {
      throw new RecursoDuplicadoError('No se puede eliminar: hay universidades que pertenecen a este país')
    }
    await this.repo.deleteById(id)
  }
  reportePorNombre(texto) { return this.repo.findByNombreContiene(texto) }
  reportePorIdioma(idioma) { return this.repo.findByIdioma(idioma) }
}

// ---------- Universidades ----------
export class UniversidadService {
  constructor(repo, paisRepo) { this.repo = repo; this.paisRepo = paisRepo }
  async #validarPais(paisId) {
    if (paisId == null || !(await this.paisRepo.existsById(paisId))) {
      throw new RecursoNoEncontradoError(`País no encontrado: ${paisId}`)
    }
  }
  async crear(u) {
    await this.#validarPais(u.paisId)
    return this.repo.save({ ...u, id: null })
  }
  async obtener(id) {
    const u = await this.repo.findById(id)
    if (!u) throw new RecursoNoEncontradoError(`Universidad no encontrada: ${id}`)
    return u
  }
  listar() { return this.repo.findAll() }
  async actualizar(id, u) {
    await this.obtener(id)
    await this.#validarPais(u.paisId)
    return this.repo.save({ ...u, id })
  }
  async eliminar(id) {
    await this.obtener(id)
    await this.repo.deleteById(id)
  }
  reportePorCiudad(ciudad) { return this.repo.findByCiudad(ciudad) }
  reportePorRangoCarreras(min, max) { return this.repo.findByNumeroCarrerasEntre(min, max) }
}

// ---------- Usuarios ----------
export class UsuarioService {
  constructor(repo, encoder) { this.repo = repo; this.encoder = encoder }
  async crear(u) {
    if (!u.password) throw new ArgumentoInvalidoError('La contraseña es obligatoria')
    if (await this.repo.existsByEmail(u.email)) throw new RecursoDuplicadoError('Ya existe un usuario con ese email')
    return this.repo.save({ ...u, id: null, password: await this.encoder.encode(u.password) })
  }
  async obtener(id) {
    const u = await this.repo.findById(id)
    if (!u) throw new RecursoNoEncontradoError(`Usuario no encontrado: ${id}`)
    return u
  }
  listar() { return this.repo.findAll() }
  async actualizar(id, u) {
    const existente = await this.obtener(id)
    const otro = await this.repo.findByEmail(u.email)
    if (otro && otro.id !== id) throw new RecursoDuplicadoError('Ya existe un usuario con ese email')
    const hash = u.password ? await this.encoder.encode(u.password) : existente.password
    return this.repo.save({ ...u, id, password: hash })
  }
  async eliminar(id) {
    await this.obtener(id)
    await this.repo.deleteById(id)
  }
  reportePorRol(rol) { return this.repo.findByRol(rol) }
  reportePorNombre(texto) { return this.repo.findByNombreContiene(texto) }
}

// ---------- Autenticación ----------
const CARACTERES = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'

export class AuthService {
  constructor(repo, encoder, emailSender, generarAleatorio = randomInt) {
    this.repo = repo
    this.encoder = encoder
    this.emailSender = emailSender
    this.aleatorio = generarAleatorio
  }
  async login(email, password) {
    const u = await this.repo.findByEmail(email)
    if (!u || !(await this.encoder.matches(password, u.password))) {
      throw new CredencialesInvalidasError('Email o contraseña incorrectos')
    }
    return u
  }
  async recuperarClave(email) {
    const u = await this.repo.findByEmail(email)
    if (!u) return // no revelamos si el correo existe
    const temporal = Array.from({ length: 8 }, () => CARACTERES[this.aleatorio(CARACTERES.length)]).join('')
    await this.repo.save({ ...u, password: await this.encoder.encode(temporal) })
    await this.emailSender.enviar(
      u.email,
      'Recuperación de contraseña - Universidades App',
      `Hola ${u.nombre},\n\nTu nueva contraseña temporal es: ${temporal}\n\nInicia sesión y cámbiala lo antes posible.\n`,
    )
  }
}
