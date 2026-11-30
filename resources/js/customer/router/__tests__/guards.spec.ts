import { DOMWrapper, flushPromises } from '@vue/test-utils'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { renderApp } from '@/test/render'
import { serveCustomer, server, testCustomer } from '@/test/server'

/** The dialog renders at the end of <body>, outside the app's own element. */
function accessDialog() {
  return new DOMWrapper(document.body).find('[role="alertdialog"]')
}

describe('sessionGuard', () => {
  it('keeps the customer on their page and explains a missing service', async () => {
    serveCustomer({ services: { backup: true, stock: false } })
    const { router } = await renderApp('/backup')

    await router.push('/stock-data')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('backups')
    expect(accessDialog().text()).toContain(
      'You do not have access to the stock data service, please contact admin.',
    )
  })

  it('opens the dashboard behind the dialog when the page is opened by its address', async () => {
    serveCustomer({ services: { backup: false, stock: true } })
    const { router } = await renderApp('/backup')

    expect(router.currentRoute.value.name).toBe('dashboard')
    expect(accessDialog().text()).toContain(
      'You do not have access to the backup service, please contact admin.',
    )
  })

  it('asks the server again when a service opens, so an admin switching it on applies at once', async () => {
    serveCustomer({ services: { backup: true, stock: false } })
    const { router } = await renderApp('/backup')

    serveCustomer({ services: { backup: true, stock: true } })
    await router.push('/stock-data')

    expect(router.currentRoute.value.name).toBe('stock')
  })

  it('refuses a service the admin switched off after the portal opened', async () => {
    const { router } = await renderApp()

    serveCustomer({ services: { backup: true, stock: false } })
    await router.push('/stock-data')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('dashboard')
    expect(accessDialog().text()).toContain(
      'You do not have access to the stock data service, please contact admin.',
    )
  })

  it("says so when access can't be checked", async () => {
    const { router } = await renderApp()

    server.use(
      http.get('/customer/api/session', () =>
        HttpResponse.json({ message: 'Server Error' }, { status: 500 }),
      ),
    )
    await router.push('/stock-data')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('dashboard')
    expect(accessDialog().text()).toContain('Unable to verify access. Please try again.')
  })

  it('does not ask again for a new search or page on the same page', async () => {
    let sessionRequests = 0
    server.use(
      http.get('/customer/api/session', () => {
        sessionRequests += 1
        return HttpResponse.json({ data: testCustomer })
      }),
    )
    const { router } = await renderApp('/stock-data')
    const afterOpening = sessionRequests

    await router.push({ name: 'stock', query: { page: '2' } })

    expect(router.currentRoute.value.query.page).toBe('2')
    expect(sessionRequests).toBe(afterOpening)
  })

  it('closes the dialog with OK', async () => {
    serveCustomer({ services: { backup: true, stock: false } })
    await renderApp('/stock-data')

    await accessDialog().get('button').trigger('click')
    await flushPromises()

    expect(accessDialog().exists()).toBe(false)
  })

  it('shows a reload screen when the customer cannot be loaded', async () => {
    server.use(
      http.get('/customer/api/session', () =>
        HttpResponse.json({ message: 'Server Error' }, { status: 500 }),
      ),
    )

    const { wrapper } = await renderApp()

    expect(wrapper.text()).toContain('The portal could not open')
    expect(wrapper.get('button').text()).toBe('Reload')
  })
})
