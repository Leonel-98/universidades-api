<script setup lang="ts">
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonLabel, IonList, IonPage, IonSegment, IonSegmentButton, IonSpinner, IonTitle, IonToolbar } from '@ionic/vue'
import { ref } from 'vue'
import type { Pais } from '../../../domain/models'
import { useApplication } from '../context'
import { avisoError } from '../ui'

const app = useApplication()
const pestana = ref<'nombre' | 'idioma'>('nombre')
const texto = ref('')
const idioma = ref('')
const resultado = ref<Pais[]>([])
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
      pestana.value === 'nombre'
        ? await app.reportePaisesPorNombre(texto.value)
        : await app.reportePaisesPorIdioma(idioma.value)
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
        <ion-title>Reportes de países</ion-title>
      </ion-toolbar>
      <ion-toolbar>
        <ion-segment v-model="pestana" @ion-change="cambiar">
          <ion-segment-button value="nombre"><ion-label>Por nombre</ion-label></ion-segment-button>
          <ion-segment-button value="idioma"><ion-label>Por idioma</ion-label></ion-segment-button>
        </ion-segment>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div class="centrado">
        <ion-input v-if="pestana === 'nombre'" v-model="texto" label="Parte del nombre" label-placement="floating" fill="outline" class="ion-margin-bottom" @keyup.enter="consultar" />
        <ion-input v-else v-model="idioma" label="Idioma (ej. Español)" label-placement="floating" fill="outline" class="ion-margin-bottom" @keyup.enter="consultar" />
        <ion-button expand="block" :disabled="cargando" @click="consultar">
          <ion-spinner v-if="cargando" name="crescent" /><span v-else>Consultar</span>
        </ion-button>
        <p v-if="consultado" class="aviso">{{ resultado.length }} resultado(s)</p>
        <p v-if="consultado && resultado.length === 0" class="vacio">Sin resultados para esa consulta.</p>
        <ion-list>
          <ion-item v-for="p in resultado" :key="p.id">
            <ion-label>
              <h2>{{ p.nombre }} <small>({{ p.codigo }})</small></h2>
              <p>{{ p.idioma || 'Sin idioma' }} · {{ p.moneda || 'Sin moneda' }}</p>
            </ion-label>
          </ion-item>
        </ion-list>
      </div>
    </ion-content>
  </ion-page>
</template>
