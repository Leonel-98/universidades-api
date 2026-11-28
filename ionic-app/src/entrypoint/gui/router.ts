import { createRouter, createWebHistory } from '@ionic/vue-router'
import type { RouteRecordRaw } from 'vue-router'
import type { UseCases } from '../../application/usecases'

const PUBLICAS = ['/login', '/registro', '/recuperar']

const rutas: RouteRecordRaw[] = [
  { path: '/', redirect: '/menu' },
  { path: '/login', component: () => import('./views/LoginView.vue') },
  { path: '/registro', component: () => import('./views/RegistroView.vue') },
  { path: '/recuperar', component: () => import('./views/RecuperarView.vue') },
  { path: '/menu', component: () => import('./views/MenuView.vue') },
  { path: '/universidades', component: () => import('./views/UniversidadesView.vue') },
  { path: '/universidades/nueva', component: () => import('./views/UniversidadFormView.vue') },
  { path: '/universidades/:id', component: () => import('./views/UniversidadFormView.vue') },
  { path: '/paises', component: () => import('./views/PaisesView.vue') },
  { path: '/paises/nuevo', component: () => import('./views/PaisFormView.vue') },
  { path: '/paises/:id', component: () => import('./views/PaisFormView.vue') },
  { path: '/reportes/universidades', component: () => import('./views/ReportesUniversidadesView.vue') },
  { path: '/reportes/paises', component: () => import('./views/ReportesPaisesView.vue') },
]

export function crearRouter(app: UseCases) {
  const router = createRouter({ history: createWebHistory(), routes: rutas })
  // Guardia: sin sesión → /login; con sesión no tiene sentido ver el login.
  router.beforeEach(async (to) => {
    const usuario = await app.sesionActual()
    const publica = PUBLICAS.includes(to.path)
    if (!usuario && !publica) return '/login'
    if (usuario && to.path === '/login') return '/menu'
    return true
  })
  return router
}
