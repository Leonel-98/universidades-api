import { DomainError } from '../domain/errors'
import {
  crearNuevoUsuario,
  crearPais,
  crearUniversidad,
  type Pais,
  type Universidad,
  type Usuario,
} from '../domain/models'
import type {
  AbrirEnlacePort,
  AgitarPort,
  AuthGateway,
  PaisGateway,
  SessionStore,
  Ubicacion,
  UbicacionPort,
  UniversidadGateway,
} from '../domain/ports'
import { Email } from '../domain/values'
import type { UseCases } from './usecases'

export interface Dependencias {
  universidades: UniversidadGateway
  paises: PaisGateway
  auth: AuthGateway
  sesion: SessionStore
  ubicacion: UbicacionPort
  agitar: AgitarPort
  enlaces: AbrirEnlacePort
}

const porNombre = <T extends { nombre: string }>(a: T, b: T) =>
  a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' })

function parametro(valor: string, etiqueta: string): string {
  const limpio = (valor ?? '').trim()
  if (!limpio) throw new DomainError(`Escribe ${etiqueta} para consultar`)
  return limpio
}

export class AppService implements UseCases {
  constructor(private readonly d: Dependencias) {}

  // ---------- Sesión ----------
  async login(email: string, password: string): Promise<Usuario> {
    const correo = Email.crear(email).valor
    if (!password) throw new DomainError('La clave es obligatoria')
    const usuario = await this.d.auth.login(correo, password)
    await this.d.sesion.guardar(usuario)
    return usuario
  }

  async registrar(datos: { nombre: string; email: string; password: string }): Promise<Usuario> {
    const nuevo = crearNuevoUsuario(datos)
    return this.d.auth.registrar(nuevo)
  }

  async recuperarClave(email: string): Promise<string> {
    return this.d.auth.recuperarClave(Email.crear(email).valor)
  }

  sesionActual(): Promise<Usuario | null> {
    return this.d.sesion.leer()
  }

  cerrarSesion(): Promise<void> {
    return this.d.sesion.borrar()
  }

  // ---------- Universidades ----------
  async listarUniversidades(): Promise<Universidad[]> {
    return (await this.d.universidades.listar()).sort(porNombre)
  }

  obtenerUniversidad(id: number): Promise<Universidad> {
    return this.d.universidades.obtener(id)
  }

  async guardarUniversidad(datos: Partial<Universidad>): Promise<Universidad> {
    const u = crearUniversidad(datos)
    return u.id ? this.d.universidades.actualizar(u.id, u) : this.d.universidades.crear(u)
  }

  eliminarUniversidad(id: number): Promise<void> {
    return this.d.universidades.eliminar(id)
  }

  async reporteUniversidadesPorCiudad(ciudad: string): Promise<Universidad[]> {
    const res = await this.d.universidades.porCiudad(parametro(ciudad, 'una ciudad'))
    return res.sort(porNombre)
  }

  async reporteUniversidadesPorCarreras(min: number, max: number): Promise<Universidad[]> {
    if (!Number.isInteger(min) || !Number.isInteger(max) || min < 0 || max < 0) {
      throw new DomainError('El mínimo y el máximo deben ser enteros mayores o iguales a 0')
    }
    if (min > max) throw new DomainError('El mínimo no puede ser mayor que el máximo')
    const res = await this.d.universidades.porCarreras(min, max)
    return res.sort((a, b) => b.numeroCarreras - a.numeroCarreras)
  }

  // ---------- Países ----------
  async listarPaises(): Promise<Pais[]> {
    return (await this.d.paises.listar()).sort(porNombre)
  }

  obtenerPais(id: number): Promise<Pais> {
    return this.d.paises.obtener(id)
  }

  async guardarPais(datos: Partial<Pais>): Promise<Pais> {
    const p = crearPais(datos)
    return p.id ? this.d.paises.actualizar(p.id, p) : this.d.paises.crear(p)
  }

  eliminarPais(id: number): Promise<void> {
    return this.d.paises.eliminar(id)
  }

  async reportePaisesPorNombre(texto: string): Promise<Pais[]> {
    return (await this.d.paises.porNombre(parametro(texto, 'parte del nombre'))).sort(porNombre)
  }

  async reportePaisesPorIdioma(idioma: string): Promise<Pais[]> {
    return (await this.d.paises.porIdioma(parametro(idioma, 'un idioma'))).sort(porNombre)
  }

  // ---------- Sensores ----------
  ubicacionActual(): Promise<Ubicacion> {
    return this.d.ubicacion.obtenerActual()
  }

  alAgitar(callback: () => void): Promise<() => void> {
    return this.d.agitar.alAgitar(callback)
  }

  async abrirWeb(url: string): Promise<void> {
    const limpia = (url ?? '').trim()
    if (!limpia) throw new DomainError('Esta universidad no tiene página web registrada')
    return this.d.enlaces.abrir(/^https?:\/\//i.test(limpia) ? limpia : `https://${limpia}`)
  }
}
