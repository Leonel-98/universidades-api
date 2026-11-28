import type { NuevoUsuario, Pais, Universidad, Usuario } from '../domain/models'
import type { AuthGateway, PaisGateway, UniversidadGateway } from '../domain/ports'
import type { HttpClient } from './HttpClient'

/** El API devuelve arreglos, pero si llegara un objeto {id: {...}} lo convertimos a arreglo. */
export function aLista<T>(datos: unknown): T[] {
  if (Array.isArray(datos)) return datos as T[]
  if (datos && typeof datos === 'object') return Object.values(datos) as T[]
  return []
}

function aUniversidad(r: Partial<Universidad>): Universidad {
  return {
    id: r.id,
    nombre: r.nombre ?? '',
    categoria: r.categoria ?? '',
    web: r.web ?? '',
    rector: r.rector ?? '',
    email: r.email ?? '',
    acceso: r.acceso ?? '',
    telefono: r.telefono ?? '',
    ciudad: r.ciudad ?? '',
    numeroCarreras: r.numeroCarreras ?? 0,
    numSedes: r.numSedes ?? 0,
    paisId: r.paisId as number,
  }
}

function aPais(r: Partial<Pais>): Pais {
  return {
    id: r.id,
    nombre: r.nombre ?? '',
    codigo: r.codigo ?? '',
    idioma: r.idioma ?? '',
    moneda: r.moneda ?? '',
  }
}

export class ApiUniversidadGateway implements UniversidadGateway {
  constructor(private readonly http: HttpClient) {}
  async listar() {
    return aLista<Universidad>(await this.http.get('/api/universidades')).map(aUniversidad)
  }
  async obtener(id: number) {
    return aUniversidad(await this.http.get(`/api/universidades/${id}`))
  }
  async crear(u: Universidad) {
    return aUniversidad(await this.http.post('/api/universidades', cuerpo(u)))
  }
  async actualizar(id: number, u: Universidad) {
    return aUniversidad(await this.http.put(`/api/universidades/${id}`, cuerpo(u)))
  }
  eliminar(id: number) {
    return this.http.delete(`/api/universidades/${id}`)
  }
  async porCiudad(ciudad: string) {
    return aLista<Universidad>(await this.http.get('/api/universidades/reportes/por-ciudad', { ciudad })).map(aUniversidad)
  }
  async porCarreras(min: number, max: number) {
    return aLista<Universidad>(await this.http.get('/api/universidades/reportes/por-carreras', { min, max })).map(aUniversidad)
  }
}

/** El cuerpo no lleva `id` (va en la URL). */
function cuerpo<T extends { id?: number }>(x: T): Omit<T, 'id'> {
  const { id: _id, ...resto } = x
  return resto
}

export class ApiPaisGateway implements PaisGateway {
  constructor(private readonly http: HttpClient) {}
  async listar() {
    return aLista<Pais>(await this.http.get('/api/paises')).map(aPais)
  }
  async obtener(id: number) {
    return aPais(await this.http.get(`/api/paises/${id}`))
  }
  async crear(p: Pais) {
    return aPais(await this.http.post('/api/paises', cuerpo(p)))
  }
  async actualizar(id: number, p: Pais) {
    return aPais(await this.http.put(`/api/paises/${id}`, cuerpo(p)))
  }
  eliminar(id: number) {
    return this.http.delete(`/api/paises/${id}`)
  }
  async porNombre(texto: string) {
    return aLista<Pais>(await this.http.get('/api/paises/reportes/por-nombre', { texto })).map(aPais)
  }
  async porIdioma(idioma: string) {
    return aLista<Pais>(await this.http.get('/api/paises/reportes/por-idioma', { idioma })).map(aPais)
  }
}

export class ApiAuthGateway implements AuthGateway {
  constructor(private readonly http: HttpClient) {}
  login(email: string, password: string) {
    return this.http.post<Usuario>('/api/auth/login', { email, password })
  }
  registrar(u: NuevoUsuario) {
    return this.http.post<Usuario>('/api/usuarios', u)
  }
  async recuperarClave(email: string) {
    const r = await this.http.post<{ mensaje?: string }>('/api/auth/recuperar', { email })
    return r?.mensaje ?? 'Si el correo existe, recibirás una clave temporal.'
  }
}
