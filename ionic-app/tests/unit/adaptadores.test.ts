import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiAuthGateway, ApiPaisGateway, ApiUniversidadGateway, aLista } from '../../src/adapters/ApiGateways'
import { HttpClient, mensajeDeError } from '../../src/adapters/HttpClient'
import { ApiError } from '../../src/domain/errors'

type Llamada = { url: string; init: RequestInit }

function simularFetch(respuestas: { status?: number; cuerpo?: unknown }[]) {
  const llamadas: Llamada[] = []
  let i = 0
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    llamadas.push({ url, init })
    const r = respuestas[Math.min(i++, respuestas.length - 1)]
    const status = r.status ?? 200
    return new Response(r.cuerpo === undefined ? null : JSON.stringify(r.cuerpo), { status })
  })
  return llamadas
}

afterEach(() => vi.unstubAllGlobals())

const http = () => new HttpClient('https://api.test')

describe('HttpClient', () => {
  it('arma la URL con parámetros codificados', async () => {
    const llamadas = simularFetch([{ cuerpo: [] }])
    await http().get('/api/x', { ciudad: 'Medellín & cía', min: 3 })
    expect(llamadas[0].url).toBe('https://api.test/api/x?ciudad=Medell%C3%ADn+%26+c%C3%ADa&min=3')
  })
  it('envía JSON en POST', async () => {
    const llamadas = simularFetch([{ status: 201, cuerpo: { id: 1 } }])
    await http().post('/api/x', { a: 1 })
    expect(llamadas[0].init.method).toBe('POST')
    expect(llamadas[0].init.body).toBe('{"a":1}')
  })
  it('acepta 204 sin cuerpo en DELETE', async () => {
    simularFetch([{ status: 204 }])
    await expect(http().delete('/api/x/1')).resolves.toBeUndefined()
  })
  it('convierte {error} del API en ApiError con su mensaje y estado', async () => {
    simularFetch([{ status: 409, cuerpo: { error: 'Ya existe un usuario con ese email' } }])
    const e = (await http().post('/api/usuarios', {}).catch((x) => x)) as ApiError
    expect(e).toBeInstanceOf(ApiError)
    expect(e.message).toBe('Ya existe un usuario con ese email')
    expect(e.status).toBe(409)
  })
  it('incluye los campos inválidos en el mensaje', () => {
    expect(mensajeDeError({ error: 'Datos inválidos', campos: { nombre: 'must not be blank' } }, 400))
      .toBe('Datos inválidos (nombre: must not be blank)')
  })
  it('mensajes por defecto según el estado', () => {
    expect(mensajeDeError(undefined, 404)).toContain('No se encontró')
    expect(mensajeDeError(undefined, 500)).toContain('servidor')
  })
  it('error de red en español', async () => {
    vi.stubGlobal('fetch', async () => { throw new TypeError('Failed to fetch') })
    await expect(http().get('/x')).rejects.toThrow('No se pudo conectar')
  })
  it('tiempo límite agotado', async () => {
    vi.stubGlobal('fetch', (_u: string, init: RequestInit) =>
      new Promise((_r, rechazar) => {
        init.signal!.addEventListener('abort', () => rechazar(new DOMException('abort', 'AbortError')))
      }))
    await expect(new HttpClient('https://api.test', 20).get('/x')).rejects.toThrow('tardó demasiado')
  })
})

describe('gateways contra el contrato del API', () => {
  it('aLista normaliza arreglo, objeto {id:{...}} y nulos', () => {
    expect(aLista([{ a: 1 }])).toEqual([{ a: 1 }])
    expect(aLista({ '1': { a: 1 }, '2': { a: 2 } })).toEqual([{ a: 1 }, { a: 2 }])
    expect(aLista(null)).toEqual([])
  })
  it('universidades: rellena nulos y quita el id del cuerpo al actualizar', async () => {
    const llamadas = simularFetch([
      { cuerpo: [{ id: 1, nombre: 'UN', ciudad: null, numeroCarreras: null, paisId: 2 }] },
      { cuerpo: { id: 1, nombre: 'UN', paisId: 2 } },
    ])
    const g = new ApiUniversidadGateway(http())
    const [u] = await g.listar()
    expect(u).toMatchObject({ ciudad: '', numeroCarreras: 0, numSedes: 0, paisId: 2 })
    await g.actualizar(1, { ...u })
    expect(llamadas[1].url).toBe('https://api.test/api/universidades/1')
    expect(JSON.parse(llamadas[1].init.body as string)).not.toHaveProperty('id')
  })
  it('universidades: rutas de reportes', async () => {
    const llamadas = simularFetch([{ cuerpo: [] }])
    const g = new ApiUniversidadGateway(http())
    await g.porCiudad('Cali')
    await g.porCarreras(10, 50)
    expect(llamadas.map((l) => l.url)).toEqual([
      'https://api.test/api/universidades/reportes/por-ciudad?ciudad=Cali',
      'https://api.test/api/universidades/reportes/por-carreras?min=10&max=50',
    ])
  })
  it('países: rutas de reportes', async () => {
    const llamadas = simularFetch([{ cuerpo: [] }])
    const g = new ApiPaisGateway(http())
    await g.porNombre('col')
    await g.porIdioma('Español')
    expect(llamadas.map((l) => l.url)).toEqual([
      'https://api.test/api/paises/reportes/por-nombre?texto=col',
      'https://api.test/api/paises/reportes/por-idioma?idioma=Espa%C3%B1ol',
    ])
  })
  it('auth: login, registro y recuperar usan los endpoints correctos', async () => {
    const llamadas = simularFetch([
      { cuerpo: { id: 1, nombre: 'Admin', email: 'admin@demo.com', rol: 'ADMIN' } },
      { status: 201, cuerpo: { id: 2, nombre: 'Ana', email: 'ana@m.co', rol: 'USER' } },
      { cuerpo: { mensaje: 'Revisa tu correo' } },
    ])
    const g = new ApiAuthGateway(http())
    expect((await g.login('admin@demo.com', 'admin123')).rol).toBe('ADMIN')
    await g.registrar({ nombre: 'Ana', email: 'ana@m.co', password: 'secreta', rol: 'USER' })
    expect(await g.recuperarClave('ana@m.co')).toBe('Revisa tu correo')
    expect(llamadas.map((l) => l.url)).toEqual([
      'https://api.test/api/auth/login',
      'https://api.test/api/usuarios',
      'https://api.test/api/auth/recuperar',
    ])
    expect(JSON.parse(llamadas[0].init.body as string)).toEqual({ email: 'admin@demo.com', password: 'admin123' })
  })
})
