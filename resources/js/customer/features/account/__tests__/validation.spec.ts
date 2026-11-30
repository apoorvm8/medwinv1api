import { describe, expect, it } from 'vitest'

import type { PasswordChange } from '../types'
import { validatePasswordChange } from '../validation'

function change(current: string, password: string, confirmation = password): PasswordChange {
  return { current_password: current, password, password_confirmation: confirmation }
}

describe('validatePasswordChange', () => {
  it('accepts letters, digits and @$!%*#?&', () => {
    expect(validatePasswordChange(change('old', 'New@123'))).toEqual({})
  })

  it.each([
    [
      'nothing entered',
      change('', ''),
      { current_password: 'Old Password Is Required.', password: 'New Password Is Required.' },
    ],
    ['too short', change('old', 'ab'), { password: 'Password Must Be At Least 3 Characters.' }],
    [
      'a space',
      change('old', 'abc def'),
      { password: 'Invalid Password Format (Alphanumeric With Special Characters Allowed).' },
    ],
    [
      'a character not allowed',
      change('old', 'abc^1'),
      { password: 'Invalid Password Format (Alphanumeric With Special Characters Allowed).' },
    ],
    [
      'a different confirmation',
      change('old', 'abc123', 'abc124'),
      { password_confirmation: 'Confirm Password Must Match With New Password' },
    ],
  ])('refuses %s with the old message', (_case, input, errors) => {
    expect(validatePasswordChange(input)).toEqual(errors)
  })
})
