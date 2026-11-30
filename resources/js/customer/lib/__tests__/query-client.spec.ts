import { describe, expect, it } from 'vitest'

import { ApiError } from '../http'
import { shouldRetry } from '../query-client'

describe('shouldRetry', () => {
  it('retries a lost connection or a server error twice', () => {
    expect(shouldRetry(0, new ApiError(0, {}))).toBe(true)
    expect(shouldRetry(1, new ApiError(500, {}))).toBe(true)
    expect(shouldRetry(2, new ApiError(500, {}))).toBe(false)
  })

  it('never retries a refused request', () => {
    expect(shouldRetry(0, new ApiError(403, {}))).toBe(false)
    expect(shouldRetry(0, new ApiError(422, {}))).toBe(false)
  })
})
