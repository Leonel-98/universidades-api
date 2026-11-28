import { IonicVue } from '@ionic/vue'
import { createApp } from 'vue'
import '@ionic/vue/css/core.css'
import '@ionic/vue/css/normalize.css'
import '@ionic/vue/css/structure.css'
import '@ionic/vue/css/typography.css'
import '@ionic/vue/css/padding.css'
import '@ionic/vue/css/flex-utils.css'
import './styles.css'
import { useCases } from '../../bootstrap/container'
import App from './App.vue'
import { APP_KEY } from './context'
import { crearRouter } from './router'

const app = createApp(App)
  .use(IonicVue)
  .use(crearRouter(useCases))
  .provide(APP_KEY, useCases)

app.mount('#app')
