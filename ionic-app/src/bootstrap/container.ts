import { ApiAuthGateway, ApiPaisGateway, ApiUniversidadGateway } from '../adapters/ApiGateways'
import { CapacitorAgitar, CapacitorEnlaces, CapacitorUbicacion } from '../adapters/CapacitorSensors'
import { HttpClient } from '../adapters/HttpClient'
import { PreferencesSessionStore } from '../adapters/PreferencesSessionStore'
import { AppService } from '../application/services'
import type { UseCases } from '../application/usecases'

/** Único lugar donde se "arma" la aplicación: crea adaptadores y los inyecta al servicio. */
const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080').replace(/\/+$/, '')
const http = new HttpClient(baseUrl)

export const useCases: UseCases = new AppService({
  universidades: new ApiUniversidadGateway(http),
  paises: new ApiPaisGateway(http),
  auth: new ApiAuthGateway(http),
  sesion: new PreferencesSessionStore(),
  ubicacion: new CapacitorUbicacion(),
  agitar: new CapacitorAgitar(),
  enlaces: new CapacitorEnlaces(),
})
