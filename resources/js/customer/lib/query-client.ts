import { QueryClient } from '@tanstack/vue-query'

import { ApiError } from './http'

/** Retries a lost connection or a server error twice; a refused (4xx) request won't change. */
export function shouldRetry(failureCount: number, error: Error): boolean {
  const refused = error instanceof ApiError && error.status >= 400 && error.status < 500
  return !refused && failureCount < 2
}

export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Backups and stock change a few times a day, so data under a minute old is reused.
        staleTime: 60_000,
        retry: shouldRetry,
      },
    },
  })
}
