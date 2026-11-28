<script setup lang="ts">
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonInput, IonPage, IonSelect, IonSelectOption, IonSpinner, IonTitle, IonToolbar, onIonViewWillEnter } from '@ionic/vue'
import { locateOutline } from 'ionicons/icons'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Pais, Universidad } from '../../../domain/models'
import { useApplication } from '../context'
import { aviso, avisoError } from '../ui'

const app = useApplication()
const route = useRoute()
const router = useRouter()
const id = computed(() => (route.params.id ? Number(route.params.id) : undefined))
const vacio = (): Partial<Universidad> => ({
  nombre: '', categoria: '', web: '', rector: '', email: '', acceso: '', telefono: '', ciudad: '',
  numeroCarreras: 0, numSedes: 0, paisId: undefined,
})
const form = ref<Partial<Universidad>>(vacio())
const paises = ref<Pais[]>([])
const guardando = ref(false)
const buscandoGps = ref(false)

onIonViewWillEnter(async () => {
  form.value = vacio()
  try {
    paises.value = await app.listarPaises()
    if (id.value) form.value = { ...(await app.obtenerUniversidad(id.value)) }
  } catch (e) {
    await avisoError(e)
  }
})

/** Sensor GPS: rellena el campo ciudad con la ubicación actual. */
async function usarGps() {
  buscandoGps.value = true
  try {
    const u = await app.ubicacionActual()
    if (u.ciudad) {
      form.value.ciudad = u.ciudad
      await aviso(`Ubicación detectada: ${u.ciudad}`)
    } else {
      form.value.ciudad = `${u.latitud.toFixed(4)}, ${u.longitud.toFixed(4)}`
      await aviso('No se pudo obtener el nombre de la ciudad; se usaron las coordenadas', 'warning')
    }
  } catch (e) {
    await avisoError(e)
  } finally {
    buscandoGps.value = false
  }
}

async function guardar() {
  guardando.value = true
  try {
    await app.guardarUniversidad({ ...form.value, id: id.value })
    await aviso(id.value ? 'Universidad actualizada' : 'Universidad creada')
    router.back()
  } catch (e) {
    await avisoError(e)
  } finally {
    guardando.value = false
  }
}
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start"><ion-back-button default-href="/universidades" text="" /></ion-buttons>
        <ion-title>{{ id ? 'Editar universidad' : 'Nueva universidad' }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <form class="centrado" @submit.prevent="guardar">
        <ion-input v-model="form.nombre" label="Nombre *" label-placement="floating" fill="outline" class="ion-margin-bottom" />
        <ion-select v-model="form.paisId" label="País *" label-placement="floating" fill="outline" interface="action-sheet" class="ion-margin-bottom">
          <ion-select-option v-for="p in paises" :key="p.id" :value="p.id">{{ p.nombre }}</ion-select-option>
        </ion-select>
        <ion-input v-model="form.categoria" label="Categoría (pública, privada…)" label-placement="floating" fill="outline" class="ion-margin-bottom" />
        <ion-input v-model="form.web" label="Página web" label-placement="floating" fill="outline" inputmode="url" class="ion-margin-bottom" />
        <ion-input v-model="form.rector" label="Rector" label-placement="floating" fill="outline" class="ion-margin-bottom" />
        <ion-input v-model="form.email" type="email" label="Correo" label-placement="floating" fill="outline" class="ion-margin-bottom" />
        <ion-input v-model="form.acceso" label="Acceso" label-placement="floating" fill="outline" class="ion-margin-bottom" />
        <ion-input v-model="form.telefono" type="tel" label="Teléfono" label-placement="floating" fill="outline" class="ion-margin-bottom" />
        <ion-input v-model="form.ciudad" label="Ciudad" label-placement="floating" fill="outline" class="ion-margin-bottom" />
        <ion-button expand="block" fill="outline" class="ion-margin-bottom" :disabled="buscandoGps" @click="usarGps">
          <ion-spinner v-if="buscandoGps" name="crescent" />
          <template v-else><ion-icon slot="start" :icon="locateOutline" />Usar mi ubicación (GPS)</template>
        </ion-button>
        <ion-input v-model="form.numeroCarreras" type="number" min="0" label="Número de carreras" label-placement="floating" fill="outline" class="ion-margin-bottom" />
        <ion-input v-model="form.numSedes" type="number" min="0" label="Número de sedes" label-placement="floating" fill="outline" class="ion-margin-bottom" />
        <ion-button type="submit" expand="block" :disabled="guardando">
          <ion-spinner v-if="guardando" name="crescent" /><span v-else>Guardar</span>
        </ion-button>
      </form>
    </ion-content>
  </ion-page>
</template>
