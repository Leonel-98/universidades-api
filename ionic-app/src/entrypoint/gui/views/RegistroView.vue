<script setup lang="ts">
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonPage, IonSpinner, IonTitle, IonToolbar } from '@ionic/vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useApplication } from '../context'
import { aviso, avisoError } from '../ui'

const app = useApplication()
const router = useRouter()
const nombre = ref('')
const email = ref('')
const password = ref('')
const cargando = ref(false)

async function registrar() {
  cargando.value = true
  try {
    await app.registrar({ nombre: nombre.value, email: email.value, password: password.value })
    await aviso('Cuenta creada. Ya puedes iniciar sesión.')
    await router.replace('/login')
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
        <ion-title>Registro</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <form class="centrado" @submit.prevent="registrar">
        <ion-input v-model="nombre" label="Nombre" label-placement="floating" fill="outline" class="ion-margin-bottom" />
        <ion-input v-model="email" type="email" label="Correo" label-placement="floating" fill="outline" class="ion-margin-bottom" />
        <ion-input v-model="password" type="password" label="Clave (mínimo 6 caracteres)" label-placement="floating" fill="outline" class="ion-margin-bottom" />
        <ion-button type="submit" expand="block" :disabled="cargando">
          <ion-spinner v-if="cargando" name="crescent" /><span v-else>Registrarme</span>
        </ion-button>
      </form>
    </ion-content>
  </ion-page>
</template>
