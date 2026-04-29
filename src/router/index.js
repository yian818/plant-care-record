import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import AddPlantView from '../views/AddPlantView.vue'
import HistoryView from '../views/HistoryView.vue'
import PlantDetailView from '../views/PlantDetailView.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView
  },
  {
    path: '/add',
    name: 'add',
    component: AddPlantView
  },
  {
    path: '/history',
    name: 'history',
    component: HistoryView
  },
  {
    path: '/plant/:id',
    name: 'plant-detail',
    component: PlantDetailView
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router