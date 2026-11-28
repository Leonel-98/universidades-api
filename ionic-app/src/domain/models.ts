import { DomainError } from './errors'
import { Clave, Email, esEmailValido } from './values'

// ---------- País (tabla 2) ----------
export interface Pais {
  id?: number
  nombre: string
  codigo: string
  idioma: string
  moneda: string
}

export function crearPais(datos: Partial<Pais>): Pais {
  const nombre = (datos.nombre ?? '').trim()
  const codigo = (datos.codigo ?? '').trim().toUpperCase()
  if (!nombre) throw new DomainError('El nombre del país es obligatorio')
  if (!codigo) throw new DomainError('El código del país es obligatorio')
  return {
    id: datos.id,
    nombre,
    codigo,
    idioma: (datos.idioma ?? '').trim(),
    moneda: (datos.moneda ?? '').trim(),
  }
}

// ---------- Universidad (tabla 1, con clave foránea paisId) ----------
export interface Universidad {
  id?: number
  nombre: string
  categoria: string
  web: string
  rector: string
  email: string
  acceso: string
  telefono: string
  ciudad: string
  numeroCarreras: number
  numSedes: number
  paisId: number
}

function entero(valor: unknown, campo: string): number {
  if (valor === '' || valor === null || valor === undefined) return 0
  const n = Number(valor)
  if (!Number.isInteger(n) || n < 0) {
    throw new DomainError(`${campo} debe ser un número entero mayor o igual a 0`)
  }
  return n
}

export function crearUniversidad(datos: Partial<Universidad>): Universidad {
  const nombre = (datos.nombre ?? '').trim()
  if (!nombre) throw new DomainError('El nombre de la universidad es obligatorio')
  const email = (datos.email ?? '').trim()
  if (email && !esEmailValido(email)) throw new DomainError('El correo no es válido')
  const paisId = Number(datos.paisId)
  if (!datos.paisId || !Number.isInteger(paisId) || paisId <= 0) {
    throw new DomainError('Debes seleccionar un país')
  }
  return {
    id: datos.id,
    nombre,
    categoria: (datos.categoria ?? '').trim(),
    web: (datos.web ?? '').trim(),
    rector: (datos.rector ?? '').trim(),
    email,
    acceso: (datos.acceso ?? '').trim(),
    telefono: (datos.telefono ?? '').trim(),
    ciudad: (datos.ciudad ?? '').trim(),
    numeroCarreras: entero(datos.numeroCarreras, 'El número de carreras'),
    numSedes: entero(datos.numSedes, 'El número de sedes'),
    paisId,
  }
}

// ---------- Usuario ----------
export interface Usuario {
  id: number
  nombre: string
  email: string
  rol: string
}

export interface NuevoUsuario {
  nombre: string
  email: string
  password: string
  rol: string
}

export function crearNuevoUsuario(datos: { nombre: string; email: string; password: string }): NuevoUsuario {
  const nombre = (datos.nombre ?? '').trim()
  if (!nombre) throw new DomainError('El nombre es obligatorio')
  return {
    nombre,
    email: Email.crear(datos.email).valor,
    password: Clave.crear(datos.password).valor,
    rol: 'USER',
  }
}
