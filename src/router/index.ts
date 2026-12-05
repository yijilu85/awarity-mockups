/**
 * router/index.ts
 *
 * Manual routes for ./src/pages/*.vue
 *
 * Hash-History, damit Deep-Links auch auf GitHub Pages (ohne Server-Rewrites) funktionieren.
 */

// Composables
import { createRouter, createWebHashHistory } from 'vue-router'
import Index from '@/pages/index.vue'
import QuizPage from '@/pages/QuizPage.vue'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: Index,
    },
    {
      path: '/quiz/:id',
      component: QuizPage,
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
