<script setup lang="ts">
import { IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle, IonContent, IonHeader, IonIcon, IonPage, IonTitle, IonToolbar, onIonViewWillEnter } from '@ionic/vue'
import { barChartOutline, businessOutline, earthOutline, logOutOutline, statsChartOutline } from 'ionicons/icons'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useApplication } from '../context'

const app = useApplication()
const router = useRouter()
const nombre = ref('')

onIonViewWillEnter(async () => {
  nombre.value = (await app.sesionActual())?.nombre ?? ''
})

async function salir() {
  await app.cerrarSesion()
  await router.replace('/login')
}

const opciones = [
  { ruta: '/universidades', titulo: 'Universidades', detalle: 'Ver, crear, editar y eliminar', icono: businessOutline },
  { ruta: '/paises', titulo: 'Países', detalle: 'Ver, crear, editar y eliminar', icono: earthOutline },
  { ruta: '/reportes/universidades', titulo: 'Reportes de universidades', detalle: 'Por ciudad y por rango de carreras', icono: barChartOutline },
  { ruta: '/reportes/paises', titulo: 'Reportes de países', detalle: 'Por nombre y por idioma', icono: statsChartOutline },
]
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Menú</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="salir"><ion-icon slot="start" :icon="logOutOutline" />Salir</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div class="centrado">
        <p v-if="nombre">Hola, <strong>{{ nombre }}</strong></p>
        <ion-card v-for="o in opciones" :key="o.ruta" class="menu-card" button @click="router.push(o.ruta)">
          <ion-card-header>
            <ion-card-subtitle><ion-icon :icon="o.icono" /></ion-card-subtitle>
            <ion-card-title>{{ o.titulo }}</ion-card-title>
          </ion-card-header>
          <ion-card-content>{{ o.detalle }}</ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  </ion-page>
</template>
