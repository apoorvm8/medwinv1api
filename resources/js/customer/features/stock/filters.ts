import { computed } from 'vue'
import type { LocationQuery } from 'vue-router'
import { useRoute, useRouter } from 'vue-router'

import type { StockFilters, StockSortColumn } from './types'

export const STOCK_PAGE_SIZES = [10, 15, 25, 50, 100]

const SORT_COLUMNS: StockSortColumn[] = ['item_name', 'company_name', 'mrp', 'stock']

/** The old table's starting point: item names A to Z, 15 rows a page. */
const DEFAULTS: Omit<StockFilters, 'outlet'> = {
  search: '',
  sort: 'item_name',
  direction: 'asc',
  page: 1,
  perPage: 15,
}

export function isStockSortColumn(column: string): column is StockSortColumn {
  return SORT_COLUMNS.some((sortColumn) => sortColumn === column)
}

/**
 * The stock table's outlet, search, sort and page, kept in the page address so a reload or a
 * shared link shows the same rows. `outlets` are the customer's account numbers, own first: the
 * default outlet, as in the old portal.
 */
export function useStockFilters(outlets: () => string[]) {
  const route = useRoute()
  const router = useRouter()

  const filters = computed(() => readFilters(route.query, outlets()))

  function setFilters(changes: Partial<StockFilters>) {
    void router.replace({ query: writeQuery({ ...filters.value, ...changes }, outlets()) })
  }

  return { filters, setFilters }
}

function readFilters(query: LocationQuery, outlets: string[]): StockFilters {
  const read = (key: string) => {
    const value = query[key]
    return typeof value === 'string' ? value : undefined
  }
  const outlet = read('outlet')
  const sort = read('sort')
  const page = Number(read('page'))
  const perPage = Number(read('per_page'))

  return {
    outlet:
      outlet !== undefined && (outlet === 'all' || outlets.includes(outlet))
        ? outlet
        : (outlets[0] ?? 'all'),
    search: read('search') ?? DEFAULTS.search,
    sort: sort !== undefined && isStockSortColumn(sort) ? sort : DEFAULTS.sort,
    direction: read('direction') === 'desc' ? 'desc' : 'asc',
    page: Number.isInteger(page) && page > 0 ? page : DEFAULTS.page,
    perPage: STOCK_PAGE_SIZES.includes(perPage) ? perPage : DEFAULTS.perPage,
  }
}

/** Only what differs from the defaults goes in the address. */
function writeQuery(filters: StockFilters, outlets: string[]): Record<string, string> {
  const query: Record<string, string> = {}
  if (filters.outlet !== outlets[0]) {
    query.outlet = filters.outlet
  }
  if (filters.search) {
    query.search = filters.search
  }
  if (filters.sort !== DEFAULTS.sort) {
    query.sort = filters.sort
  }
  if (filters.direction !== DEFAULTS.direction) {
    query.direction = filters.direction
  }
  if (filters.page !== DEFAULTS.page) {
    query.page = String(filters.page)
  }
  if (filters.perPage !== DEFAULTS.perPage) {
    query.per_page = String(filters.perPage)
  }
  return query
}
