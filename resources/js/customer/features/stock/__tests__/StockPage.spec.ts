import type { VueWrapper } from '@vue/test-utils'
import { DOMWrapper } from '@vue/test-utils'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import { renderApp } from '@/test/render'
import { server } from '@/test/server'

import type { StockRefreshResult, StockRow } from '../types'

function stockRow(n: number, changes: Partial<StockRow> = {}): StockRow {
  return {
    outlet_id: 9901,
    outlet_name: 'QA PORTAL OUTLET',
    item_name: `ITEM ${n}`,
    company_name: 'CIPLA',
    packing: '10 TAB',
    pack_size: '10.00',
    mrp: '25.50',
    stock: 5,
    last_date: '2026-10-20',
    last_time: '18:45',
    ...changes,
  }
}

/** Answers the stock table with `rows` and `total`, and keeps each request's parameters. */
function serveStock(rows: StockRow[], total = rows.length) {
  const requests: Record<string, string>[] = []
  server.use(
    http.get('/customer/api/stock', ({ request }) => {
      const params = Object.fromEntries(new URL(request.url).searchParams)
      requests.push(params)
      const perPage = Number(params.per_page)
      return HttpResponse.json({
        data: rows,
        meta: {
          current_page: Number(params.page),
          last_page: Math.ceil(total / perPage),
          per_page: perPage,
          total,
        },
      })
    }),
  )
  return requests
}

function serveFileTimes(times: Record<string, string | null>) {
  let calls = 0
  server.use(
    http.get('/customer/api/stock/file-times', () => {
      calls += 1
      return HttpResponse.json({ data: times })
    }),
  )
  return () => calls
}

async function openStock(path = '/stock-data') {
  const { router, wrapper } = await renderApp(path)
  await vi.waitFor(() => expect(wrapper.find('[data-slot="skeleton"]').exists()).toBe(false), {
    timeout: 5000,
  })
  return { router, wrapper }
}

function headers(wrapper: VueWrapper) {
  return wrapper.findAll('thead th').map((header) => header.text())
}

function findByText(within: Pick<DOMWrapper<Element>, 'findAll'>, selector: string, text: string) {
  const [match] = within.findAll(selector).filter((element) => element.text() === text)
  if (!match) {
    throw new Error(`No ${selector} with the text "${text}"`)
  }
  return match
}

/** The parameters of the latest stock request. */
function last(requests: Record<string, string>[]) {
  return requests[requests.length - 1]
}

const refreshResult: StockRefreshResult = {
  success: true,
  message: 'Stock data refreshed.',
  imported_count: 1,
  skipped_count: 1,
  failed_count: 0,
  outlets: [
    {
      acctno: 9901,
      status: 'imported',
      message: 'Stock CSV was downloaded from cloud and imported successfully.',
      outlet_name: 'QA PORTAL OUTLET',
    },
    {
      acctno: 9902,
      status: 'skipped',
      message: 'Already latest stock updated.',
      outlet_name: 'QA LINKED OUTLET',
    },
  ],
}

describe('StockPage', () => {
  it("opens on the customer's own outlet, with its name and file time, item names A to Z", async () => {
    const requests = serveStock([stockRow(1)])
    serveFileTimes({ '9901': '2026-10-20T18:45:00+05:30', '9902': null })
    const { wrapper } = await openStock()

    expect(wrapper.get('main h2').text()).toBe('QA PORTAL OUTLET (9901)')
    await vi.waitFor(() => expect(wrapper.text()).toContain('File last updated: 20/10/2026 18:45'))
    expect(last(requests)).toEqual({
      outlet: '9901',
      sort: 'item_name',
      direction: 'asc',
      page: '1',
      per_page: '15',
    })
  })

  it('says when the outlet was never imported from the cloud', async () => {
    serveStock([])
    serveFileTimes({ '9901': null })
    const { wrapper } = await openStock()

    await vi.waitFor(() =>
      expect(wrapper.text()).toContain('File last updated: not yet imported from cloud.'),
    )
  })

  it("shows the old table's columns, numbering rows across pages", async () => {
    serveStock([stockRow(16), stockRow(17)], 17)
    const { wrapper } = await openStock('/stock-data?page=2')

    expect(headers(wrapper)).toEqual([
      'S NO',
      'ITEM NAME',
      'COMPANY NAME',
      'PACKING',
      'PACKSIZE',
      'MRP',
      'STOCK',
      'LAST DATE',
      'LAST TIME',
    ])
    expect(
      wrapper
        .findAll('tbody tr')[0]
        ?.findAll('td')
        .map((cell) => cell.text()),
    ).toEqual(['16', 'ITEM 16', 'CIPLA', '10 TAB', '10.00', '25.50', '5', '20/10/26', '18:45'])
  })

  it('for All, shows the outlet columns and no outlet heading', async () => {
    const requests = serveStock([stockRow(1)])
    const { wrapper } = await openStock('/stock-data?outlet=all')

    expect(headers(wrapper).slice(0, 3)).toEqual(['S NO', 'OUTLET ID', 'OUTLET NAME'])
    expect(wrapper.find('main h2').exists()).toBe(false)
    expect(last(requests)?.outlet).toBe('all')
  })

  it('searches once typing stops, from the first page, and keeps it in the address', async () => {
    const requests = serveStock([stockRow(1)])
    const { router, wrapper } = await openStock('/stock-data?page=3')

    await wrapper.get('input[type="search"]').setValue('para cipla')

    await vi.waitFor(() => expect(last(requests)?.search).toBe('para cipla'))
    expect(last(requests)?.page).toBe('1')
    expect(router.currentRoute.value.query.search).toBe('para cipla')
  })

  it('empties the search box when the Stock data link opens the page afresh', async () => {
    serveStock([stockRow(1)])
    const { router, wrapper } = await openStock('/stock-data?search=para')
    const box = () => wrapper.get('input[type="search"]').element as HTMLInputElement
    expect(box().value).toBe('para')

    await router.push('/stock-data')

    await vi.waitFor(() => expect(box().value).toBe(''))
  })

  it('sorts by MRP, A to Z first, then Z to A', async () => {
    const requests = serveStock([stockRow(1)])
    const { wrapper } = await openStock()

    await findByText(wrapper, 'thead button', 'MRP').trigger('click')
    await vi.waitFor(() => expect(last(requests)).toMatchObject({ sort: 'mrp', direction: 'asc' }))

    await findByText(wrapper, 'thead button', 'MRP').trigger('click')
    await vi.waitFor(() => expect(last(requests)).toMatchObject({ sort: 'mrp', direction: 'desc' }))
  })

  it('pages with the page buttons', async () => {
    const requests = serveStock([stockRow(1)], 40)
    const { wrapper } = await openStock()

    expect(wrapper.text()).toContain('Showing 1 to 15 of 40 entries')
    await wrapper.get('button[aria-label="Next Page"]').trigger('click')

    await vi.waitFor(() => expect(last(requests)?.page).toBe('2'))
  })

  it('Refresh shows its progress, then each outlet, and reloads the table and file time', async () => {
    const requests = serveStock([stockRow(1)])
    const fileTimeCalls = serveFileTimes({ '9901': null })
    // The refresh answers only once the test lets it, so the running state can be seen.
    let finish = () => {}
    const finished = new Promise<void>((resolve) => {
      finish = resolve
    })
    server.use(
      http.post('/customer/api/stock/refresh', async () => {
        await finished
        return HttpResponse.json({ data: refreshResult })
      }),
    )
    const { wrapper } = await openStock()
    const body = new DOMWrapper(document.body)
    const requestsBefore = requests.length

    await findByText(wrapper, 'button', 'Refresh').trigger('click')
    await vi.waitFor(() => expect(body.text()).toContain('Refreshing stock…'))
    expect(body.text()).toContain('Contacting storage and updating outlets. This may take a while.')
    expect(body.get('[role="alertdialog"]').findAll('button')).toHaveLength(0)

    finish()

    await vi.waitFor(() => expect(body.text()).toContain('Refresh complete'))
    const dialog = body.get('[role="alertdialog"]')
    expect(dialog.text()).toContain('Stock data refreshed.')
    expect(dialog.text()).toContain('Already latest')
    expect(dialog.text()).toContain('Outlet ID 9901 — QA PORTAL OUTLET')
    expect(findByText(dialog, '[data-slot="badge"]', 'Imported').exists()).toBe(true)
    expect(findByText(dialog, '[data-slot="badge"]', 'Skipped').exists()).toBe(true)
    await vi.waitFor(() => expect(requests.length).toBeGreaterThan(requestsBefore))
    await vi.waitFor(() => expect(fileTimeCalls()).toBeGreaterThan(1))
  })

  it("says when Refresh fails, with Laravel's message", async () => {
    serveStock([stockRow(1)])
    server.use(
      http.post('/customer/api/stock/refresh', () =>
        HttpResponse.json({ message: 'Server Error' }, { status: 500 }),
      ),
    )
    const { wrapper } = await openStock()
    const body = new DOMWrapper(document.body)

    await findByText(wrapper, 'button', 'Refresh').trigger('click')

    await vi.waitFor(() => expect(body.text()).toContain('Refresh failed'))
    expect(body.get('[role="alertdialog"]').text()).toContain('Server Error')
  })
})
