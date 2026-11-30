import type { PasswordChange, PasswordErrors } from './types'

/** Letters, digits and @$!%*#?& only, as the old portal and Laravel both require. */
const PASSWORD_PATTERN = /^[a-z0-9@$!%*#?&]{2,}$/i

/**
 * The old portal's rules and messages, checked before the form is sent; Laravel checks the same
 * rules again. Values arrive trimmed, as the old portal sent them.
 */
export function validatePasswordChange(change: PasswordChange): PasswordErrors {
  const errors: PasswordErrors = {}

  if (!change.current_password) {
    errors.current_password = 'Old Password Is Required.'
  }

  if (!change.password) {
    errors.password = 'New Password Is Required.'
  } else if (change.password.length < 3) {
    errors.password = 'Password Must Be At Least 3 Characters.'
  } else if (!PASSWORD_PATTERN.test(change.password)) {
    errors.password = 'Invalid Password Format (Alphanumeric With Special Characters Allowed).'
  }

  if (change.password_confirmation !== change.password) {
    errors.password_confirmation = 'Confirm Password Must Match With New Password'
  }

  return errors
}
