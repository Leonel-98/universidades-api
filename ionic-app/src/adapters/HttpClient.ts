import { ApiError } from '../domain/errors'

/** Render (plan gratis) duerme el servicio: la primera petición puede tardar ~1 minuto. */
const TIEMPO_LIMITE_MS = 70_000

export class HttpClient {
  constructor(private readonly baseUrl: string, private readonly timeoutMs = TIEMPO_LIMITE_MS) {}

  get<T>(ruta: string, params?: Record<string, string | number>): Promise<T> {
    return this.pedir<T>('GET', ruta, undefined, params)
  }
  post<T>(ruta: string, cuerpo: unknown): Promise<T> {
    return this.pedir<T>('POST', ruta, cuerpo)
  }
  put<T>(ruta: string, cuerpo: unknown): Promise<T> {
    return this.pedir<T>('PUT', ruta, cuerpo)
  }
  delete(ruta: string): Promise<void> {
    return this.pedir<void>('DELETE', ruta)
  }

  private async pedir<T>(
    metodo: string,
    ruta: string,
    cuerpo?: unknown,
    params?: Record<string, string | number>,
  ): Promise<T> {
    const consulta = params
      ? '?' + new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString()
      : ''
    const control = new AbortController()
    const temporizador = setTimeout(() => control.abort(), this.timeoutMs)
    try {
      const resp = await fetch(`${this.baseUrl}${ruta}${consulta}`, {
        method: metodo,
        headers: cuerpo !== undefined ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' },
        body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
        signal: control.signal,
      })
      const texto = await resp.text()
      let datos: unknown = undefined
      if (texto) {
        try {
          datos = JSON.parse(texto)
        } catch {
          datos = undefined
        }
      }
      if (!resp.ok) throw new ApiError(mensajeDeError(datos, resp.status), resp.status)
      return datos as T
    } catch (e) {
      if (e instanceof ApiError) throw e
      if (e instanceof DOMException && e.name === 'AbortError') {
        throw new ApiError('El servidor tardó demasiado en responder. Intenta de nuevo (puede estar despertando).')
      }
      throw new ApiError('No se pudo conectar con el servidor. Revisa tu conexión a internet.')
    } finally {
      clearTimeout(temporizador)
    }
  }
}

export function mensajeDeError(datos: unknown, status: number): string {
  if (datos && typeof datos === 'object') {
    const d = datos as { error?: unknown; campos?: Record<string, string> }
    const detalle = d.campos ? Object.entries(d.campos).map(([c, m]) => `${c}: ${m}`).join('; ') : ''
    if (typeof d.error === 'string') return detalle ? `${d.error} (${detalle})` : d.error
  }
  if (status === 404) return 'No se encontró el recurso solicitado'
  if (status === 401) return 'Credenciales incorrectas'
  if (status >= 500) return 'El servidor tuvo un problema. Intenta más tarde.'
  return `Error inesperado (${status})`
}
