import { csrfToken } from '@/lib/csrf'

const LOGOUT_URL = '/customer/logout'

/**
 * Logs the customer out with a regular form POST, as the old portal did: Laravel ends the
 * session and redirects the browser to the homepage.
 */
export function logout(): void {
  const form = document.createElement('form')
  form.method = 'post'
  form.action = LOGOUT_URL

  const token = document.createElement('input')
  token.type = 'hidden'
  token.name = '_token'
  token.value = csrfToken()

  form.append(token)
  document.body.append(form)
  form.submit()
}
