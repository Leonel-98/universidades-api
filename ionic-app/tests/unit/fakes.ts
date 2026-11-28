import { ApiError } from '../../src/domain/errors'
import type { NuevoUsuario, Pais, Universidad, Usuario } from '../../src/domain/models'
import type {
  AuthGateway,
  PaisGateway,
  SessionStore,
  UniversidadGateway,
} from '../../src/domain/ports'
import { AppService } from '../../src/application/services'

class MemRepo<T extends { id?: number }> {
  items: T[] = []
  private seq = 1
  async listar() { return [...this.items] }
  async obtener(id: number) {
    const x = this.items.find((i) => i.id === id)
    if (!x) throw new ApiError('No encontrado', 404)
    return x
  }
  async crear(x: T) { const n = { ...x, id: this.seq++ }; this.items.push(n); return n }
  async actualizar(id: number, x: T) {
    await this.obtener(id)
    const n = { ...x, id }
    this.items = this.items.map((i) => (i.id === id ? n : i))
    return n
  }
  async eliminar(id: number) { await this.obtener(id); this.items = this.items.filter((i) => i.id !== id) }
}

export class FakeUniversidades extends MemRepo<Universidad> implements UniversidadGateway {
  async porCiudad(ciudad: string) {
    return this.items.filter((u) => u.ciudad.toLowerCase() === ciudad.toLowerCase())
  }
  async porCarreras(min: number, max: number) {
    return this.items.filter((u) => u.numeroCarreras >= min && u.numeroCarreras <= max)
  }
}

export class FakePaises extends MemRepo<Pais> implements PaisGateway {
  async porNombre(texto: string) {
    return this.items.filter((p) => p.nombre.toLowerCase().includes(texto.toLowerCase()))
  }
  async porIdioma(idioma: string) {
    return this.items.filter((p) => p.idioma.toLowerCase() === idioma.toLowerCase())
  }
}

export class FakeAuth implements AuthGateway {
  usuarios: (Usuario & { password: string })[] = [
    { id: 1, nombre: 'Admin', email: 'admin@demo.com', rol: 'ADMIN', password: 'admin123' },
  ]
  correosRecuperacion: string[] = []
  async login(email: string, password: string): Promise<Usuario> {
    const u = this.usuarios.find((x) => x.email === email && x.password === password)
    if (!u) throw new ApiError('Email o contraseña incorrectos', 401)
    const { password: _p, ...resto } = u
    return resto
  }
  async registrar(n: NuevoUsuario): Promise<Usuario> {
    if (this.usuarios.some((u) => u.email === n.email)) throw new ApiError('Ya existe un usuario con ese email', 409)
    const u = { id: this.usuarios.length + 1, nombre: n.nombre, email: n.email, rol: n.rol, password: n.password }
    this.usuarios.push(u)
    const { password: _p, ...resto } = u
    return resto
  }
  async recuperarClave(email: string) {
    this.correosRecuperacion.push(email)
    return 'Si el email existe, recibirás una contraseña temporal en tu correo'
  }
}

export class FakeSession implements SessionStore {
  actual: Usuario | null = null
  async guardar(u: Usuario) { this.actual = u }
  async leer() { return this.actual }
  async borrar() { this.actual = null }
}

export function crearServicio() {
  const universidades = new FakeUniversidades()
  const paises = new FakePaises()
  const auth = new FakeAuth()
  const sesion = new FakeSession()
  const abiertos: string[] = []
  let agitar: (() => void) | null = null
  const servicio = new AppService({
    universidades,
    paises,
    auth,
    sesion,
    ubicacion: { obtenerActual: async () => ({ latitud: 4.6, longitud: -74.08, ciudad: 'Bogotá' }) },
    agitar: {
      alAgitar: async (cb) => { agitar = cb; return () => { agitar = null } },
    },
    enlaces: { abrir: async (url) => { abiertos.push(url) } },
  })
  return { servicio, universidades, paises, auth, sesion, abiertos, disparaAgitar: () => agitar?.() }
}
