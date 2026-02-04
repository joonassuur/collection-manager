import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import CollectionView from '../views/CollectionView.vue'
import ItemDetailView from '../views/ItemDetailView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/collection/:id',
      name: 'collection',
      component: CollectionView,
    },
    {
      path: '/collection/:id/item/:itemId',
      name: 'item-detail',
      component: ItemDetailView,
    },
  ],
})

export default router
