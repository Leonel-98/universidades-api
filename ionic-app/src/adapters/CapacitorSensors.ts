import { AppLauncher } from '@capacitor/app-launcher'
import { Capacitor } from '@capacitor/core'
import { Geolocation } from '@capacitor/geolocation'
import { Motion } from '@capacitor/motion'
import { ApiError } from '../domain/errors'
import type { AbrirEnlacePort, AgitarPort, Ubicacion, UbicacionPort } from '../domain/ports'

/** Sensor 1: GPS. Obtiene coordenadas y, si hay internet, la ciudad (geocodificación inversa gratuita). */
export class CapacitorUbicacion implements UbicacionPort {
  async obtenerActual(): Promise<Ubicacion> {
    try {
      if (Capacitor.isNativePlatform()) {
        const permiso = await Geolocation.requestPermissions()
        if (permiso.location === 'denied') {
          throw new ApiError('Permiso de ubicación denegado. Actívalo en los ajustes del teléfono.')
        }
      }
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 20_000 })
      const { latitude: latitud, longitude: longitud } = pos.coords
      return { latitud, longitud, ciudad: await this.ciudadDe(latitud, longitud) }
    } catch (e) {
      if (e instanceof ApiError) throw e
      throw new ApiError('No se pudo obtener la ubicación. Verifica que el GPS esté activado.')
    }
  }

  private async ciudadDe(lat: number, lon: number): Promise<string | undefined> {
    try {
      const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=es`
      const r = await fetch(url)
      if (!r.ok) return undefined
      const d = (await r.json()) as { city?: string; locality?: string }
      return d.city || d.locality || undefined
    } catch {
      return undefined
    }
  }
}

/** Sensor 2: acelerómetro. Detecta una sacudida por la magnitud de la aceleración. */
const UMBRAL = 18 // m/s² (la gravedad en reposo es ~9.8)
const ESPERA_MS = 1200

export class CapacitorAgitar implements AgitarPort {
  async alAgitar(callback: () => void): Promise<() => void> {
    let ultimo = 0
    const handle = await Motion.addListener('accel', (ev) => {
      const a = ev.acceleration
      if (!a) return
      const magnitud = Math.sqrt((a.x ?? 0) ** 2 + (a.y ?? 0) ** 2 + (a.z ?? 0) ** 2)
      const ahora = Date.now()
      if (magnitud > UMBRAL && ahora - ultimo > ESPERA_MS) {
        ultimo = ahora
        callback()
      }
    })
    return () => {
      void handle.remove()
    }
  }
}

export class CapacitorEnlaces implements AbrirEnlacePort {
  async abrir(url: string): Promise<void> {
    if (Capacitor.isNativePlatform()) await AppLauncher.openUrl({ url })
    else window.open(url, '_blank', 'noopener')
  }
}
