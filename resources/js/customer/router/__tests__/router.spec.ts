import { describe, expect, it } from 'vitest'

import { renderApp } from '@/test/render'

describe('router', () => {
  it.each([
    ['/', 'Dashboard'],
    ['/backup', 'Backup'],
    ['/stock-data', 'Stock Data'],
    ['/change-password', 'Change Password'],
  ])('shows the page at %s with its old name', async (path, title) => {
    const { wrapper } = await renderApp(path)

    expect(wrapper.get('header h1').text()).toBe(title)
  })

  it('sends unknown addresses to the dashboard', async () => {
    const { router } = await renderApp('/no-such-page')

    expect(router.currentRoute.value.name).toBe('dashboard')
  })

  it('highlights only the current page in the sidebar', async () => {
    const { wrapper } = await renderApp('/backup')

    const active = wrapper.findAll('[data-sidebar="menu-button"][data-active]')
    expect(active.map((link) => link.text())).toEqual(['Backup'])
  })
})
