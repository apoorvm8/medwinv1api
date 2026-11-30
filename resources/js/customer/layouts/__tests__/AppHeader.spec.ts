import { describe, expect, it, vi } from 'vitest'

import { renderApp } from '@/test/render'

describe('AppHeader', () => {
  it("has the old portal's Setting(s) menu and EXIT", async () => {
    const { wrapper } = await renderApp()

    const buttons = wrapper.findAll('header button').map((button) => button.text())
    expect(buttons).toContain('Setting(s)')
    expect(buttons).toContain('EXIT')
  })

  it('EXIT logs the customer out', async () => {
    const submit = vi.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(() => {})
    const { wrapper } = await renderApp()

    const exit = wrapper.findAll('header button').find((button) => button.text() === 'EXIT')
    await exit?.trigger('click')

    expect(submit).toHaveBeenCalledOnce()
    expect(document.querySelector('form')?.action).toMatch(/\/customer\/logout$/)
  })
})
