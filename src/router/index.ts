import { createRouter, createWebHashHistory, createWebHistory, type RouteRecordRaw, type Router } from 'vue-router'
import { setupGuards } from './guards'

const HomeView = () => import('@/views/HomeView.vue')
const CityView = () => import('@/views/CityView.vue')
const SpotView = () => import('@/views/SpotView.vue')
const JournalView = () => import('@/views/JournalView.vue')
const NotFoundView = () => import('@/views/NotFoundView.vue')

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { title: '探索地图', needsData: true }
  },
  {
    path: '/city/:cityId',
    name: 'city',
    component: CityView,
    meta: { titleFrom: 'city', needsData: true }
  },
  {
    path: '/city/:cityId/spot/:spotId',
    name: 'spot',
    component: SpotView,
    meta: { titleFrom: 'spot', needsData: true, recordVisit: true }
  },
  {
    path: '/journal',
    name: 'journal',
    component: JournalView,
    meta: { title: '我的旅行手账', needsData: true }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView,
    meta: { title: '没有这条小路' }
  }
]

if (import.meta.env.DEV) {
  const CoordDebugView = () => import('@/views/dev/CoordDebugView.vue')
  routes.push({
    path: '/dev/coords',
    name: 'dev-coords',
    component: CoordDebugView,
    meta: { title: '坐标标注工具' }
  })
}

const history = import.meta.env.VITE_ROUTER_MODE === 'hash' ? createWebHashHistory() : createWebHistory()

export const router: Router = createRouter({
  history,
  routes,
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  }
})

setupGuards(router)