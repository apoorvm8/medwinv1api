import { defineStore } from 'pinia'
import { ref } from 'vue'

import { fetchSession } from './api'
import type { Customer, Service } from './types'

/**
 * The logged-in customer (router/guards.ts loads it), and what the "Access" dialog says when a
 * page can't open. The message stays after the dialog closes, so it doesn't vanish as it fades.
 */
export const useSessionStore = defineStore('session', () => {
  const customer = ref<Customer | null>(null)
  const accessMessage = ref('')
  const accessDialogOpen = ref(false)

  async function load() {
    customer.value = await fetchSession()
  }

  function hasService(service: Service) {
    return customer.value?.services[service] ?? false
  }

  function showAccessMessage(message: string) {
    accessMessage.value = message
    accessDialogOpen.value = true
  }

  return { customer, accessMessage, accessDialogOpen, load, hasService, showAccessMessage }
})
