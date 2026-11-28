import { Preferences } from '@capacitor/preferences'
import type { Usuario } from '../domain/models'
import type { SessionStore } from '../domain/ports'

const CLAVE = 'usuario-sesion'

export class PreferencesSessionStore implements SessionStore {
  async guardar(usuario: Usuario): Promise<void> {
    await Preferences.set({ key: CLAVE, value: JSON.stringify(usuario) })
  }
  async leer(): Promise<Usuario | null> {
    const { value } = await Preferences.get({ key: CLAVE })
    if (!value) return null
    try {
      return JSON.parse(value) as Usuario
    } catch {
      return null
    }
  }
  async borrar(): Promise<void> {
    await Preferences.remove({ key: CLAVE })
  }
}
