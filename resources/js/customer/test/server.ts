import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'

import type { Customer } from '@/features/session/types'

export const testCustomer: Customer = {
  acctno: 9901,
  name: 'QA PORTAL OUTLET',
  address: ['12 MAIN ROAD', 'SECTOR 4', 'NEW DELHI'],
  services: { backup: true, stock: true },
  outlets: [
    { acctno: 9901, name: 'QA PORTAL OUTLET' },
    { acctno: 9902, name: 'QA LINKED OUTLET' },
  ],
}

/**
 * The portal's API as the tests see it: the test customer, with no backups and no stock. A test
 * changes an answer with `server.use(...)`.
 */
export const server = setupServer(
  http.get('/customer/api/session', () => HttpResponse.json({ data: testCustomer })),
  http.get('/customer/api/backups/:type', () => HttpResponse.json({ data: [] })),
  http.get('/customer/api/stock', () =>
    HttpResponse.json({
      data: [],
      meta: { current_page: 1, last_page: 1, per_page: 15, total: 0 },
    }),
  ),
  http.get('/customer/api/stock/file-times', () => HttpResponse.json({ data: {} })),
)

/** Makes the session endpoint answer with the test customer, changed by `changes`. */
export function serveCustomer(changes: Partial<Customer>): void {
  server.use(
    http.get('/customer/api/session', () =>
      HttpResponse.json({ data: { ...testCustomer, ...changes } }),
    ),
  )
}
