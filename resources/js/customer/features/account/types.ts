/** The change-password form, named as app/Http/Requests/Customer/UpdatePasswordRequest.php reads it. */
export interface PasswordChange {
  current_password: string
  password: string
  password_confirmation: string
}

export type PasswordErrors = Partial<Record<keyof PasswordChange, string>>
