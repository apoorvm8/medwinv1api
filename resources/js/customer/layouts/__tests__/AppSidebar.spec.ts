import { describe, expect, it } from 'vitest'

import { renderApp } from '@/test/render'

describe('AppSidebar', () => {
  it('welcomes the customer by name, with their initials', async () => {
    const { wrapper } = await renderApp()

    const footer = wrapper.get('[data-sidebar="footer"]')
    expect(footer.findAll('p span').map((line) => line.text())).toEqual([
      'Welcome,',
      'QA PORTAL OUTLET',
    ])
    expect(footer.get('[data-slot="avatar-fallback"]').text()).toBe('QP')
  })
})
