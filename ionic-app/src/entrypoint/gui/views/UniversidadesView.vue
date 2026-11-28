<script setup lang="ts">
import { IonBackButton, IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem, IonItemOption, IonItemOptions, IonItemSliding, IonLabel, IonList, IonPage, IonRefresher, IonRefresherContent, IonTitle, IonToolbar, onIonViewWillEnter } from '@ionic/vue'
import { add, globeOutline, trashOutline } from 'ionicons/icons'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Universidad } from '../../../domain/models'
import { useApplication } from '../context'
import { aviso, avisoError, confirmar } from '../ui'
import { useShake } from '../useShake'

const app = useApplication()
const router = useRouter()
const universidades = ref<Universidad[]>([])
const nombresPais = ref<Record<number, string>>({})
const cargando = ref(false)

async function cargar() {
  cargando.value = true
  try {
    const [unis, paises] = await Promise.all([app.listarUniversidades(), app.listarPaises()])
    universidades.value = unis
    nombresPais.value = Object.fromEntries(paises.map((p) => [p.id!, p.nombre]))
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

async function eliminar(u: Universidad) {
  if (!(await confirmar('Eliminar universidad', `¿Eliminar "${u.nombre}"?`))) return
  try {
    await app.eliminarUniversidad(u.id!)
    await aviso('Universidad eliminada')
    await cargar()
  } catch (e) {
    await avisoError(e)
  }
}

async function abrirWeb(u: Universidad) {
  try {
    await app.abrirWeb(u.web)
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
        <ion-title>Universidades</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <ion-refresher slot="fixed" @ion-refresh="refrescar"><ion-refresher-content /></ion-refresher>
      <p class="aviso">Desliza un elemento para eliminar · Agita el teléfono para refrescar</p>
      <p v-if="!cargando && universidades.length === 0" class="vacio">No hay universidades registradas.</p>
      <ion-list>
        <ion-item-sliding v-for="u in universidades" :key="u.id">
          <ion-item button detail @click="router.push(`/universidades/${u.id}`)">
            <ion-label>
              <h2>{{ u.nombre }}</h2>
              <p>{{ u.ciudad || 'Sin ciudad' }} · {{ nombresPais[u.paisId] ?? 'País #' + u.paisId }}</p>
              <p>{{ u.categoria || 'Sin categoría' }} · {{ u.numeroCarreras }} carreras · {{ u.numSedes }} sedes</p>
            </ion-label>
            <ion-button v-if="u.web" slot="end" fill="clear" @click.stop="abrirWeb(u)">
              <ion-icon slot="icon-only" :icon="globeOutline" />
            </ion-button>
          </ion-item>
          <ion-item-options side="end">
            <ion-item-option color="danger" @click="eliminar(u)"><ion-icon slot="icon-only" :icon="trashOutline" /></ion-item-option>
          </ion-item-options>
        </ion-item-sliding>
      </ion-list>
      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button @click="router.push('/universidades/nueva')"><ion-icon :icon="add" /></ion-fab-button>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>
