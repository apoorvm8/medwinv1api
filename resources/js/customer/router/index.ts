import type { Router, RouteRecordRaw, RouterHistory } from 'vue-router'
import { createRouter } from 'vue-router'

import type { Service } from '@/features/session/types'
import AppLayout from '@/layouts/AppLayout.vue'

import { sessionGuard } from './guards'

declare module 'vue-router' {
  interface RouteMeta {
    /** The page's name in the top bar. The browser tab always says "Customer Dashboard". */
    title: string
    /** The service a customer needs for the page; sessionGuard keeps out those without it. */
    service?: Service
  }
}

/** Where Laravel serves this app (routes/web.php). */
export const BASE_PATH = '/customer'

/** Page addresses are the old portal's, so customers' bookmarks keep working. */
export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: AppLayout,
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('@/features/dashboard/pages/DashboardPage.vue'),
        meta: { title: 'Dashboard' },
      },
      {
        path: 'backup',
        name: 'backups',
        component: () => import('@/features/backups/pages/BackupsPage.vue'),
        meta: { title: 'Backup', service: 'backup' },
      },
      {
        path: 'stock-data',
        name: 'stock',
        component: () => import('@/features/stock/pages/StockPage.vue'),
        meta: { title: 'Stock Data', service: 'stock' },
      },
      {
        path: 'change-password',
        name: 'change-password',
        component: () => import('@/features/account/pages/ChangePasswordPage.vue'),
        meta: { title: 'Change Password' },
      },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: { name: 'dashboard' } },
]

export function createAppRouter(history: RouterHistory): Router {
  const router = createRouter({ history, routes })

  router.beforeEach(sessionGuard)

  return router
}
