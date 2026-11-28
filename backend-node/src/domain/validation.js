import { ValidacionError } from './errors.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const vacio = (v) => v === undefined || v === null || String(v).trim() === ''
const texto = (v) => (v === undefined || v === null ? null : String(v).trim())

function lanzarSiHay(campos) {
  if (Object.keys(campos).length) throw new ValidacionError(campos)
}

function entero(v, campo, campos) {
  if (v === undefined || v === null || v === '') return null
  const n = Number(v)
  if (!Number.isInteger(n) || n < 0) {
    campos[campo] = 'debe ser un entero mayor o igual a 0'
    return null
  }
  return n
}

export function validarPais(b = {}) {
  const campos = {}
  if (vacio(b.nombre)) campos.nombre = 'no debe estar vacío'
  if (vacio(b.codigo)) campos.codigo = 'no debe estar vacío'
  lanzarSiHay(campos)
  return { nombre: texto(b.nombre), codigo: texto(b.codigo), idioma: texto(b.idioma), moneda: texto(b.moneda) }
}

export function validarUniversidad(b = {}) {
  const campos = {}
  if (vacio(b.nombre)) campos.nombre = 'no debe estar vacío'
  if (!vacio(b.email) && !EMAIL_RE.test(String(b.email).trim())) campos.email = 'debe ser una dirección de correo válida'
  const numeroCarreras = entero(b.numeroCarreras, 'numeroCarreras', campos)
  const numSedes = entero(b.numSedes, 'numSedes', campos)
  const paisId = Number(b.paisId)
  if (b.paisId === undefined || b.paisId === null || b.paisId === '') campos.paisId = 'no debe ser nulo'
  else if (!Number.isInteger(paisId) || paisId <= 0) campos.paisId = 'debe ser un identificador válido'
  lanzarSiHay(campos)
  return {
    nombre: texto(b.nombre), categoria: texto(b.categoria), web: texto(b.web), rector: texto(b.rector),
    email: texto(b.email), acceso: texto(b.acceso), telefono: texto(b.telefono), ciudad: texto(b.ciudad),
    numeroCarreras, numSedes, paisId,
  }
}

export function validarUsuario(b = {}) {
  const campos = {}
  if (vacio(b.nombre)) campos.nombre = 'no debe estar vacío'
  if (vacio(b.email)) campos.email = 'no debe estar vacío'
  else if (!EMAIL_RE.test(String(b.email).trim())) campos.email = 'debe ser una dirección de correo válida'
  if (!vacio(b.password) && String(b.password).length < 6) campos.password = 'el tamaño debe ser mínimo 6'
  if (vacio(b.rol)) campos.rol = 'no debe estar vacío'
  lanzarSiHay(campos)
  return {
    nombre: texto(b.nombre), email: texto(b.email).toLowerCase(),
    password: vacio(b.password) ? null : String(b.password), rol: texto(b.rol),
  }
}

export function validarLogin(b = {}) {
  const campos = {}
  if (vacio(b.email)) campos.email = 'no debe estar vacío'
  else if (!EMAIL_RE.test(String(b.email).trim())) campos.email = 'debe ser una dirección de correo válida'
  if (vacio(b.password)) campos.password = 'no debe estar vacío'
  lanzarSiHay(campos)
  return { email: String(b.email).trim().toLowerCase(), password: String(b.password) }
}

export function validarRecuperar(b = {}) {
  const campos = {}
  if (vacio(b.email)) campos.email = 'no debe estar vacío'
  else if (!EMAIL_RE.test(String(b.email).trim())) campos.email = 'debe ser una dirección de correo válida'
  lanzarSiHay(campos)
  return { email: String(b.email).trim().toLowerCase() }
}
