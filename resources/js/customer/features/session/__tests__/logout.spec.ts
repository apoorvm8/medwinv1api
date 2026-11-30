import { afterEach, describe, expect, it, vi } from 'vitest'

import { logout } from '../logout'

describe('logout', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.head.innerHTML = ''
    document.body.innerHTML = ''
  })

  it('posts a logout form carrying the CSRF token', () => {
    document.head.innerHTML = '<meta name="csrf-token" content="test-token">'
    const submit = vi.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(() => {})

    logout()

    const form = document.querySelector('form')
    expect(form?.method).toBe('post')
    expect(form?.action).toMatch(/\/customer\/logout$/)
    expect(form?.querySelector<HTMLInputElement>('input[name="_token"]')?.value).toBe('test-token')
    expect(submit).toHaveBeenCalledOnce()
  })
})
