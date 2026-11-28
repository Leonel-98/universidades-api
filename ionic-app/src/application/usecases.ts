import type { Pais, Universidad, Usuario } from '../domain/models'
import type { Ubicacion } from '../domain/ports'

/** Puerto de entrada: lo único que la GUI conoce de la aplicación. */
export interface UseCases {
  // Sesión
  login(email: string, password: string): Promise<Usuario>
  registrar(datos: { nombre: string; email: string; password: string }): Promise<Usuario>
  recuperarClave(email: string): Promise<string>
  sesionActual(): Promise<Usuario | null>
  cerrarSesion(): Promise<void>

  // Universidades
  listarUniversidades(): Promise<Universidad[]>
  obtenerUniversidad(id: number): Promise<Universidad>
  guardarUniversidad(datos: Partial<Universidad>): Promise<Universidad>
  eliminarUniversidad(id: number): Promise<void>
  reporteUniversidadesPorCiudad(ciudad: string): Promise<Universidad[]>
  reporteUniversidadesPorCarreras(min: number, max: number): Promise<Universidad[]>

  // Países
  listarPaises(): Promise<Pais[]>
  obtenerPais(id: number): Promise<Pais>
  guardarPais(datos: Partial<Pais>): Promise<Pais>
  eliminarPais(id: number): Promise<void>
  reportePaisesPorNombre(texto: string): Promise<Pais[]>
  reportePaisesPorIdioma(idioma: string): Promise<Pais[]>

  // Sensores y utilidades
  ubicacionActual(): Promise<Ubicacion>
  alAgitar(callback: () => void): Promise<() => void>
  abrirWeb(url: string): Promise<void>
}
