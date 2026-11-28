<script setup lang="ts">
import { IonButton, IonContent, IonHeader, IonInput, IonPage, IonSpinner, IonText, IonTitle, IonToolbar } from '@ionic/vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useApplication } from '../context'
import { avisoError } from '../ui'

const app = useApplication()
const router = useRouter()
const email = ref('')
const password = ref('')
const cargando = ref(false)

async function entrar() {
  cargando.value = true
  try {
    await app.login(email.value, password.value)
    await router.replace('/menu')
  } catch (e) {
    await avisoError(e)
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <ion-page>
    <ion-header><ion-toolbar color="primary"><ion-title>Universidades</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <form class="centrado" @submit.prevent="entrar">
        <h2>Iniciar sesión</h2>
        <ion-input v-model="email" type="email" label="Correo" label-placement="floating" fill="outline" autocomplete="email" class="ion-margin-bottom" />
        <ion-input v-model="password" type="password" label="Clave" label-placement="floating" fill="outline" autocomplete="current-password" class="ion-margin-bottom">
        </ion-input>
        <ion-button type="submit" expand="block" :disabled="cargando">
          <ion-spinner v-if="cargando" name="crescent" /><span v-else>Entrar</span>
        </ion-button>
        <p v-if="cargando" class="aviso">Conectando… la primera vez puede tardar hasta un minuto mientras el servidor despierta.</p>
        <ion-button fill="clear" expand="block" router-link="/registro">Crear una cuenta</ion-button>
        <ion-button fill="clear" expand="block" size="small" router-link="/recuperar">¿Olvidaste tu clave?</ion-button>
        <ion-text color="medium"><p class="aviso">Usuario de prueba: admin@demo.com / admin123</p></ion-text>
      </form>
    </ion-content>
  </ion-page>
</template>
