import { useMutation } from '@tanstack/vue-query'

import { updatePassword } from './api'

export function useUpdatePassword() {
  return useMutation({ mutationFn: updatePassword })
}
