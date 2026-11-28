<script setup lang="ts">
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonPage, IonSpinner, IonTitle, IonToolbar, onIonViewWillEnter } from '@ionic/vue'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useApplication } from '../context'
import { aviso, avisoError } from '../ui'

const app = useApplication()
const route = useRoute()
const router = useRouter()
const id = computed(() => (route.params.id ? Number(route.params.id) : undefined))
const form = ref({ nombre: '', codigo: '', idioma: '', moneda: '' })
const guardando = ref(false)

onIonViewWillEnter(async () => {
  form.value = { nombre: '', codigo: '', idioma: '', moneda: '' }
  if (id.value) {
    try {
      const p = await app.obtenerPais(id.value)
      form.value = { nombre: p.nombre, codigo: p.codigo, idioma: p.idioma, moneda: p.moneda }
    } catch (e) {
      await avisoError(e)
    }
  }
})

async function guardar() {
  guardando.value = true
  try {
    await app.guardarPais({ id: id.value, ...form.value })
    await aviso(id.value ? 'País actualizado' : 'País creado')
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
        <ion-buttons slot="start"><ion-back-button default-href="/paises" text="" /></ion-buttons>
        <ion-title>{{ id ? 'Editar país' : 'Nuevo país' }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <form class="centrado" @submit.prevent="guardar">
        <ion-input v-model="form.nombre" label="Nombre *" label-placement="floating" fill="outline" class="ion-margin-bottom" />
        <ion-input v-model="form.codigo" label="Código (ej. CO) *" label-placement="floating" fill="outline" :maxlength="3" class="ion-margin-bottom" />
        <ion-input v-model="form.idioma" label="Idioma" label-placement="floating" fill="outline" class="ion-margin-bottom" />
        <ion-input v-model="form.moneda" label="Moneda" label-placement="floating" fill="outline" class="ion-margin-bottom" />
        <ion-button type="submit" expand="block" :disabled="guardando">
          <ion-spinner v-if="guardando" name="crescent" /><span v-else>Guardar</span>
        </ion-button>
      </form>
    </ion-content>
  </ion-page>
</template>
