<script setup lang="ts">
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonPage, IonSpinner, IonTitle, IonToolbar } from '@ionic/vue'
import { ref } from 'vue'
import { useApplication } from '../context'
import { aviso, avisoError } from '../ui'

const app = useApplication()
const email = ref('')
const cargando = ref(false)

async function enviar() {
  cargando.value = true
  try {
    await aviso(await app.recuperarClave(email.value))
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
        <ion-buttons slot="start"><ion-back-button default-href="/login" text="" /></ion-buttons>
        <ion-title>Recordar clave</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <form class="centrado" @submit.prevent="enviar">
        <p>Escribe tu correo y te enviaremos una clave temporal.</p>
        <ion-input v-model="email" type="email" label="Correo" label-placement="floating" fill="outline" class="ion-margin-bottom" />
        <ion-button type="submit" expand="block" :disabled="cargando">
          <ion-spinner v-if="cargando" name="crescent" /><span v-else>Enviar clave temporal</span>
        </ion-button>
      </form>
    </ion-content>
  </ion-page>
</template>
