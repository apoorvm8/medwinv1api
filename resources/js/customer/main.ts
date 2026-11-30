import './styles/main.css'

import { VueQueryPlugin } from '@tanstack/vue-query'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import { createWebHistory } from 'vue-router'

import App from './App.vue'
import { createAppQueryClient } from './lib/query-client'
import { createAppRouter, BASE_PATH } from './router'

// Pinia goes before the router: the router's first navigation already reads the session store.
createApp(App)
  .use(createPinia())
  .use(VueQueryPlugin, { queryClient: createAppQueryClient() })
  .use(createAppRouter(createWebHistory(BASE_PATH)))
  .mount('#app')
