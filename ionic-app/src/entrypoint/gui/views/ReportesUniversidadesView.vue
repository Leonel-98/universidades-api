<script setup lang="ts">
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonLabel, IonList, IonPage, IonSegment, IonSegmentButton, IonSpinner, IonTitle, IonToolbar } from '@ionic/vue'
import { ref } from 'vue'
import type { Universidad } from '../../../domain/models'
import { useApplication } from '../context'
import { avisoError } from '../ui'

const app = useApplication()
const pestana = ref<'ciudad' | 'carreras'>('ciudad')
const ciudad = ref('')
const min = ref('0')
const max = ref('100')
const resultado = ref<Universidad[]>([])
const consultado = ref(false)
const cargando = ref(false)

function cambiar() {
  resultado.value = []
  consultado.value = false
}

async function consultar() {
  cargando.value = true
  try {
    resultado.value =
      pestana.value === 'ciudad'
        ? await app.reporteUniversidadesPorCiudad(ciudad.value)
        : await app.reporteUniversidadesPorCarreras(Number(min.value), Number(max.value))
    consultado.value = true
  } catch (e) {
    await avisoError(e)
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start"><ion-back-button default-href="/menu" text="" /></ion-buttons>
        <ion-title>Reportes de universidades</ion-title>
      </ion-toolbar>
      <ion-toolbar>
        <ion-segment v-model="pestana" @ion-change="cambiar">
          <ion-segment-button value="ciudad"><ion-label>Por ciudad</ion-label></ion-segment-button>
          <ion-segment-button value="carreras"><ion-label>Por carreras</ion-label></ion-segment-button>
        </ion-segment>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div class="centrado">
        <template v-if="pestana === 'ciudad'">
          <ion-input v-model="ciudad" label="Ciudad" label-placement="floating" fill="outline" class="ion-margin-bottom" @keyup.enter="consultar" />
        </template>
        <template v-else>
          <ion-input v-model="min" type="number" min="0" label="Mínimo de carreras" label-placement="floating" fill="outline" class="ion-margin-bottom" />
          <ion-input v-model="max" type="number" min="0" label="Máximo de carreras" label-placement="floating" fill="outline" class="ion-margin-bottom" />
        </template>
        <ion-button expand="block" :disabled="cargando" @click="consultar">
          <ion-spinner v-if="cargando" name="crescent" /><span v-else>Consultar</span>
        </ion-button>
        <p v-if="consultado" class="aviso">{{ resultado.length }} resultado(s)</p>
        <p v-if="consultado && resultado.length === 0" class="vacio">Sin resultados para esa consulta.</p>
        <ion-list>
          <ion-item v-for="u in resultado" :key="u.id">
            <ion-label>
              <h2>{{ u.nombre }}</h2>
              <p>{{ u.ciudad || 'Sin ciudad' }} · {{ u.categoria || 'Sin categoría' }}</p>
              <p>{{ u.numeroCarreras }} carreras · {{ u.numSedes }} sedes · Rector: {{ u.rector || '—' }}</p>
            </ion-label>
          </ion-item>
        </ion-list>
      </div>
    </ion-content>
  </ion-page>
</template>
