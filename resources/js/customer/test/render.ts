import { VueQueryPlugin } from '@tanstack/vue-query'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createMemoryHistory } from 'vue-router'

import App from '@/App.vue'
import { createAppQueryClient } from '@/lib/query-client'
import { createAppRouter } from '@/router'

/** Opens the portal at `path` as a browser would, and waits until the page has opened. */
export async function renderApp(path = '/') {
  const history = createMemoryHistory()
  history.replace(path)
  const router = createAppRouter(history)

  const queryClient = createAppQueryClient()
  // The app's retry rule stays; tests only skip the waits between attempts.
  queryClient.setDefaultOptions({
    queries: { ...queryClient.getDefaultOptions().queries, retryDelay: 0 },
  })

  const wrapper = mount(App, {
    attachTo: document.body,
    global: {
      plugins: [createPinia(), [VueQueryPlugin, { queryClient }], router],
    },
  })

  // A failed start rejects here and shows App's error screen, which is what tests then check.
  await router.isReady().catch(() => {})
  await flushPromises()

  return { router, wrapper }
}
