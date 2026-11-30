import type { RouteLocationNormalized, RouteLocationNormalizedLoaded } from 'vue-router'
import { START_LOCATION } from 'vue-router'

import { useSessionStore } from '@/features/session/store'
import type { Service } from '@/features/session/types'

/** The old portal's messages for a service the customer can't open. */
const NO_ACCESS: Record<Service, string> = {
  backup: 'You do not have access to the backup service, please contact admin.',
  stock: 'You do not have access to the stock data service, please contact admin.',
}
const CHECK_FAILED = 'Unable to verify access. Please try again.'

/**
 * Loads the customer before the first page shows, and keeps them out of services they don't have:
 * the "Access" dialog explains instead.
 */
export async function sessionGuard(
  to: RouteLocationNormalized,
  from: RouteLocationNormalizedLoaded,
) {
  const session = useSessionStore()
  const { service } = to.meta
  // Opened by its address, there is no page to stay on, so the dashboard shows behind the dialog.
  const refused = () => (from === START_LOCATION ? { name: 'dashboard' } : false)

  if (!session.customer) {
    await session.load()
  } else if (service && to.name !== from.name) {
    // As the old portal did, opening a service asks the server again, so an admin's change
    // applies at once. A new search or page on the same page doesn't ask.
    try {
      await session.load()
    } catch {
      session.showAccessMessage(CHECK_FAILED)
      return refused()
    }
  }

  if (!service || session.hasService(service)) {
    return true
  }

  session.showAccessMessage(NO_ACCESS[service])
  return refused()
}
