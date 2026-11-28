import { inject, type InjectionKey } from 'vue'
import type { UseCases } from '../../application/usecases'

export const APP_KEY: InjectionKey<UseCases> = Symbol('useCases')

export function useApplication(): UseCases {
  const app = inject(APP_KEY)
  if (!app) throw new Error('Casos de uso no disponibles: falta provide(APP_KEY)')
  return app
}
