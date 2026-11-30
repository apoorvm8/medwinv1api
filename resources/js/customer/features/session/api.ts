import type { ResourceResponse } from '@/lib/http'
import { http } from '@/lib/http'

import type { Customer } from './types'

export async function fetchSession(): Promise<Customer> {
  const response = await http.get<ResourceResponse<Customer>>('/session')
  return response.data.data
}
