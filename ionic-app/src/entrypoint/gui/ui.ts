import { alertController, toastController } from '@ionic/vue'

export function mensajeDe(e: unknown): string {
  return e instanceof Error ? e.message : 'Ocurrió un error inesperado'
}

export async function aviso(mensaje: string, color: 'success' | 'danger' | 'warning' = 'success') {
  const t = await toastController.create({ message: mensaje, duration: 3000, color, position: 'bottom' })
  await t.present()
}

export const avisoError = (e: unknown) => aviso(mensajeDe(e), 'danger')

export async function confirmar(titulo: string, mensaje: string, textoOk = 'Eliminar'): Promise<boolean> {
  return new Promise(async (resolver) => {
    const a = await alertController.create({
      header: titulo,
      message: mensaje,
      buttons: [
        { text: 'Cancelar', role: 'cancel', handler: () => resolver(false) },
        { text: textoOk, role: 'destructive', handler: () => resolver(true) },
      ],
      backdropDismiss: false,
    })
    await a.present()
  })
}
