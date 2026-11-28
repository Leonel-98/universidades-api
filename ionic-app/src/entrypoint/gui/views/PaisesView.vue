<script setup lang="ts">
import { IonBackButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem, IonItemOption, IonItemOptions, IonItemSliding, IonLabel, IonList, IonPage, IonRefresher, IonRefresherContent, IonTitle, IonToolbar, onIonViewWillEnter } from '@ionic/vue'
import { add, trashOutline } from 'ionicons/icons'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Pais } from '../../../domain/models'
import { useApplication } from '../context'
import { aviso, avisoError, confirmar } from '../ui'
import { useShake } from '../useShake'

const app = useApplication()
const router = useRouter()
const paises = ref<Pais[]>([])
const cargando = ref(false)

async function cargar() {
  cargando.value = true
  try {
    paises.value = await app.listarPaises()
  } catch (e) {
    await avisoError(e)
  } finally {
    cargando.value = false
  }
}

async function refrescar(ev: CustomEvent) {
  await cargar()
  ;(ev.target as HTMLIonRefresherElement).complete()
}

async function eliminar(p: Pais) {
  if (!(await confirmar('Eliminar país', `¿Eliminar "${p.nombre}"?`))) return
  try {
    await app.eliminarPais(p.id!)
    await aviso('País eliminado')
    await cargar()
  } catch (e) {
    await avisoError(e)
  }
}

onIonViewWillEnter(cargar)
useShake(async () => {
  await cargar()
  await aviso('Lista actualizada (agitaste el teléfono)')
})
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start"><ion-back-button default-href="/menu" text="" /></ion-buttons>
        <ion-title>Países</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <ion-refresher slot="fixed" @ion-refresh="refrescar"><ion-refresher-content /></ion-refresher>
      <p class="aviso">Desliza un elemento para eliminar · Agita el teléfono para refrescar</p>
      <p v-if="!cargando && paises.length === 0" class="vacio">No hay países registrados.</p>
      <ion-list>
        <ion-item-sliding v-for="p in paises" :key="p.id">
          <ion-item button detail @click="router.push(`/paises/${p.id}`)">
            <ion-label>
              <h2>{{ p.nombre }} <small>({{ p.codigo }})</small></h2>
              <p>{{ p.idioma || 'Sin idioma' }} · {{ p.moneda || 'Sin moneda' }}</p>
            </ion-label>
          </ion-item>
          <ion-item-options side="end">
            <ion-item-option color="danger" @click="eliminar(p)"><ion-icon slot="icon-only" :icon="trashOutline" /></ion-item-option>
          </ion-item-options>
        </ion-item-sliding>
      </ion-list>
      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button @click="router.push('/paises/nuevo')"><ion-icon :icon="add" /></ion-fab-button>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>
