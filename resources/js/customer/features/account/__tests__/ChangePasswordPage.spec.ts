import type { VueWrapper } from '@vue/test-utils'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import { renderApp } from '@/test/render'
import { server } from '@/test/server'

import type { PasswordChange } from '../types'

/** Answers the password endpoint with `answer`, and keeps what the page sent. */
function servePassword(answer: () => Response) {
  const sent: PasswordChange[] = []
  server.use(
    http.put('/customer/api/password', async ({ request }) => {
      sent.push((await request.json()) as PasswordChange)
      return answer()
    }),
  )
  return sent
}

async function fill(
  wrapper: VueWrapper,
  current: string,
  password: string,
  confirmation = password,
) {
  await wrapper.get('#current-password').setValue(current)
  await wrapper.get('#new-password').setValue(password)
  await wrapper.get('#confirm-password').setValue(confirmation)
}

function fieldError(wrapper: VueWrapper, inputId: string) {
  return wrapper.get(`#${inputId}`).element.closest('[data-slot="field"]')?.textContent ?? ''
}

describe('ChangePasswordPage', () => {
  it("checks the old portal's rules before sending anything", async () => {
    const sent = servePassword(() =>
      HttpResponse.json({ message: 'Login Password Updated Successfully.' }),
    )
    const { wrapper } = await renderApp('/change-password')

    await wrapper.get('form').trigger('submit')

    expect(fieldError(wrapper, 'current-password')).toContain('Old Password Is Required.')
    expect(fieldError(wrapper, 'new-password')).toContain('New Password Is Required.')
    expect(sent).toEqual([])
  })

  it("shows Laravel's answer under its field", async () => {
    servePassword(() =>
      HttpResponse.json(
        {
          message: 'Incorrect Old Password Provided.',
          errors: { current_password: ['Incorrect Old Password Provided.'] },
        },
        { status: 422 },
      ),
    )
    const { wrapper } = await renderApp('/change-password')

    await fill(wrapper, 'wrong', 'new@123')
    await wrapper.get('form').trigger('submit')

    await vi.waitFor(() =>
      expect(fieldError(wrapper, 'current-password')).toContain('Incorrect Old Password Provided.'),
    )
  })

  it('sends the trimmed values, says it worked and clears the form', async () => {
    const sent = servePassword(() =>
      HttpResponse.json({ message: 'Login Password Updated Successfully.' }),
    )
    const { wrapper } = await renderApp('/change-password')

    await fill(wrapper, ' secret1 ', ' new@123 ')
    await wrapper.get('form').trigger('submit')

    await vi.waitFor(() => expect(wrapper.text()).toContain('Login Password Updated Successfully.'))
    expect(sent).toEqual([
      { current_password: 'secret1', password: 'new@123', password_confirmation: 'new@123' },
    ])
    expect((wrapper.get('#current-password').element as HTMLInputElement).value).toBe('')
  })

  it('Clear empties the form and its messages', async () => {
    const { wrapper } = await renderApp('/change-password')

    await fill(wrapper, 'old', 'ab')
    await wrapper.get('form').trigger('submit')
    expect(fieldError(wrapper, 'new-password')).toContain('Password Must Be At Least 3 Characters.')

    const clear = wrapper.findAll('button').find((button) => button.text() === 'Clear')
    await clear?.trigger('click')

    expect(fieldError(wrapper, 'new-password')).not.toContain('Password Must Be')
    expect((wrapper.get('#new-password').element as HTMLInputElement).value).toBe('')
  })
})
