import type { NuevoUsuario, Pais, Universidad, Usuario } from './models'

/** Puertos de salida: todo lo externo entra por aquí y se implementa en adapters/. */

export interface UniversidadGateway {
  listar(): Promise<Universidad[]>
  obtener(id: number): Promise<Universidad>
  crear(u: Universidad): Promise<Universidad>
  actualizar(id: number, u: Universidad): Promise<Universidad>
  eliminar(id: number): Promise<void>
  porCiudad(ciudad: string): Promise<Universidad[]>
  porCarreras(min: number, max: number): Promise<Universidad[]>
}

export interface PaisGateway {
  listar(): Promise<Pais[]>
  obtener(id: number): Promise<Pais>
  crear(p: Pais): Promise<Pais>
  actualizar(id: number, p: Pais): Promise<Pais>
  eliminar(id: number): Promise<void>
  porNombre(texto: string): Promise<Pais[]>
  porIdioma(idioma: string): Promise<Pais[]>
}

export interface AuthGateway {
  login(email: string, password: string): Promise<Usuario>
  registrar(u: NuevoUsuario): Promise<Usuario>
  /** El backend genera una clave temporal y la envía por correo. */
  recuperarClave(email: string): Promise<string>
}

export interface SessionStore {
  guardar(usuario: Usuario): Promise<void>
  leer(): Promise<Usuario | null>
  borrar(): Promise<void>
}

export interface Ubicacion {
  latitud: number
  longitud: number
  /** Ciudad resuelta a partir de las coordenadas, si fue posible. */
  ciudad?: string
}

export interface UbicacionPort {
  obtenerActual(): Promise<Ubicacion>
}

export interface AgitarPort {
  /** Escucha el acelerómetro; devuelve la función para dejar de escuchar. */
  alAgitar(callback: () => void): Promise<() => void>
}

export interface AbrirEnlacePort {
  abrir(url: string): Promise<void>
}
