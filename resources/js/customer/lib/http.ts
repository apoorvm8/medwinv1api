import type { AxiosError } from 'axios'
import axios, { isCancel } from 'axios'

/** The homepage, which holds the login form. */
const LOGIN_PAGE = '/'

/** What a Laravel API Resource answers with: the resource wrapped in `data`. */
export interface ResourceResponse<T> {
  data: T
}

/** What a paginated Laravel resource collection answers with (the `meta` fields the app reads). */
export interface PaginatedResponse<T> {
  data: T[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

interface ErrorBody {
  message?: string
  errors?: Record<string, string[]>
}

/**
 * A failed request, with a message ready to show. `errors` holds Laravel's field errors (422);
 * status 0 means the server could not be reached.
 */
export class ApiError extends Error {
  readonly status: number
  readonly errors: Record<string, string[]>

  constructor(status: number, { message, errors }: ErrorBody) {
    super(message ?? 'Something went wrong. Please try again.')
    this.name = 'ApiError'
    this.status = status
    this.errors = errors ?? {}
  }
}

/**
 * The portal's line to Laravel's JSON endpoints (routes/web.php). The browser sends the login
 * session cookie by itself, and axios copies Laravel's XSRF-TOKEN cookie into the X-XSRF-TOKEN
 * header, which passes Laravel's CSRF check.
 */
export const http = axios.create({
  baseURL: '/customer/api',
  headers: { Accept: 'application/json' },
})

http.interceptors.response.use(null, (error: AxiosError<ErrorBody | undefined>) => {
  if (isCancel(error)) {
    return Promise.reject(error)
  }

  const { response } = error

  // 401: the session has ended. 419: its CSRF token ended with it. Both mean logging in again.
  if (response?.status === 401 || response?.status === 419) {
    window.location.assign(LOGIN_PAGE)
    // The browser is leaving the page; a promise that never settles keeps errors from flashing.
    return new Promise<never>(() => {})
  }

  if (!response) {
    return Promise.reject(
      new ApiError(0, {
        message: 'Could not reach the server. Check your connection and try again.',
      }),
    )
  }

  return Promise.reject(new ApiError(response.status, response.data ?? {}))
})
