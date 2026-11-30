import { http } from '@/lib/http'

import type { PasswordChange } from './types'

/** Saves the new password and returns Laravel's confirmation message. */
export async function updatePassword(change: PasswordChange): Promise<string> {
  const response = await http.put<{ message: string }>('/password', change)
  return response.data.message
}
