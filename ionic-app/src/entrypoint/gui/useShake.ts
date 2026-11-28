import { onIonViewDidEnter, onIonViewWillLeave } from '@ionic/vue'
import { useApplication } from './context'
import { avisoError } from './ui'

/** Sensor acelerómetro: ejecuta `accion` cuando se agita el dispositivo mientras la vista está activa. */
export function useShake(accion: () => void | Promise<void>) {
  const app = useApplication()
  let parar: (() => void) | null = null

  onIonViewDidEnter(async () => {
    try {
      parar = await app.alAgitar(() => void accion())
    } catch (e) {
      await avisoError(e)
    }
  })
  onIonViewWillLeave(() => {
    parar?.()
    parar = null
  })
}
