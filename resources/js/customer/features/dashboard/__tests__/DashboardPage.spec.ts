import { DOMWrapper } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import { renderApp } from '@/test/render'
import { serveCustomer } from '@/test/server'

describe('DashboardPage', () => {
  it('welcomes the customer with their address', async () => {
    const { wrapper } = await renderApp()

    expect(wrapper.get('main h2').text()).toBe('Welcome, QA PORTAL OUTLET,')
    expect(wrapper.get('main h2 + p').text()).toBe('12 MAIN ROAD, SECTOR 4 - NEW DELHI')
  })

  it('leaves out empty address lines', async () => {
    serveCustomer({ address: ['12 MAIN ROAD', null, 'NEW DELHI'] })
    const { wrapper } = await renderApp()

    expect(wrapper.get('main h2 + p').text()).toBe('12 MAIN ROAD - NEW DELHI')
  })

  it.each([
    ['backups', '/backup'],
    ['stock', '/stock-data'],
  ])('opens the %s page from its card', async (page, href) => {
    const { router, wrapper } = await renderApp()

    await wrapper.get(`main a[href="${href}"]`).trigger('click')

    // The page's code loads on first visit (compiled on demand in tests), so the navigation
    // finishes a little later.
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe(page), { timeout: 5000 })
  })

  it('explains a missing service instead of opening it', async () => {
    serveCustomer({ services: { backup: true, stock: false } })
    const { router, wrapper } = await renderApp()

    await wrapper.get('main a[href="/stock-data"]').trigger('click')

    // The card asks the server first, as the old portal did, so the dialog follows its answer.
    await vi.waitFor(() =>
      expect(new DOMWrapper(document.body).find('[role="alertdialog"]').text()).toContain(
        'You do not have access to the stock data service, please contact admin.',
      ),
    )
    expect(router.currentRoute.value.name).toBe('dashboard')
  })
})
