import { isCancel } from 'axios'
import * as msw from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { server } from '@/test/server'

import { ApiError, http } from '../http'

describe('http', () => {
  afterEach(() => {
    document.cookie = 'XSRF-TOKEN=; max-age=0'
  })

  it("calls Laravel's JSON endpoints under /customer/api", async () => {
    server.use(
      msw.http.get('/customer/api/stock', ({ request }) =>
        msw.HttpResponse.json({
          accept: request.headers.get('Accept'),
          query: Object.fromEntries(new URL(request.url).searchParams),
        }),
      ),
    )

    const response = await http.get<unknown>('/stock', { params: { outlet: 'all', page: 2 } })

    expect(response.data).toEqual({
      accept: 'application/json',
      query: { outlet: 'all', page: '2' },
    })
  })

  it("passes Laravel's CSRF check by sending its XSRF-TOKEN cookie back as a header", async () => {
    // Laravel URL-encodes the cookie; the header must carry the decoded value.
    document.cookie = 'XSRF-TOKEN=test-token%3D'
    server.use(
      msw.http.put('/customer/api/password', async ({ request }) =>
        msw.HttpResponse.json({
          xsrf: request.headers.get('X-XSRF-TOKEN'),
          type: request.headers.get('Content-Type'),
          body: await request.json(),
        }),
      ),
    )

    const response = await http.put<unknown>('/password', { password: 'new@123' })

    expect(response.data).toEqual({
      xsrf: 'test-token=',
      type: 'application/json',
      body: { password: 'new@123' },
    })
  })

  it("turns a refused request into an ApiError with Laravel's message and field errors", async () => {
    server.use(
      msw.http.put('/customer/api/password', () =>
        msw.HttpResponse.json(
          {
            message: 'Old Password Is Required.',
            errors: { current_password: ['Old Password Is Required.'] },
          },
          { status: 422 },
        ),
      ),
    )

    const request = http.put('/password', {})

    await expect(request).rejects.toBeInstanceOf(ApiError)
    await expect(request).rejects.toMatchObject({
      status: 422,
      message: 'Old Password Is Required.',
      errors: { current_password: ['Old Password Is Required.'] },
    })
  })

  it('falls back to a general message when the error has no JSON', async () => {
    server.use(
      msw.http.get(
        '/customer/api/session',
        () => new msw.HttpResponse('<h1>Bad Gateway</h1>', { status: 502 }),
      ),
    )

    await expect(http.get('/session')).rejects.toMatchObject({
      status: 502,
      message: 'Something went wrong. Please try again.',
    })
  })

  it('reports an unreachable server as status 0', async () => {
    server.use(msw.http.get('/customer/api/session', () => msw.HttpResponse.error()))

    await expect(http.get('/session')).rejects.toMatchObject({
      status: 0,
      message: 'Could not reach the server. Check your connection and try again.',
    })
  })

  it('lets a cancelled request end as a cancellation, not as an ApiError', async () => {
    server.use(
      msw.http.get('/customer/api/session', async () => {
        await msw.delay('infinite')
      }),
    )
    const controller = new AbortController()

    const request = http.get('/session', { signal: controller.signal })
    controller.abort()

    await expect(request).rejects.toSatisfy(isCancel)
  })

  it.each([401, 419])('sends the customer to log in again after a %i', async (status) => {
    const assign = vi.fn()
    vi.stubGlobal('location', { ...window.location, assign })
    server.use(msw.http.get('/customer/api/session', () => new msw.HttpResponse(null, { status })))

    const settled = vi.fn()
    void http.get('/session').then(settled, settled)

    await vi.waitFor(() => expect(assign).toHaveBeenCalledWith('/'))
    expect(settled).not.toHaveBeenCalled()
  })
})
