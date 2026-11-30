import type { PaginatedResponse, ResourceResponse } from '@/lib/http'
import { http } from '@/lib/http'

import type { StockFileTimes, StockFilters, StockRefreshResult, StockRow } from './types'

export async function fetchStockRows(
  filters: StockFilters,
  signal?: AbortSignal,
): Promise<PaginatedResponse<StockRow>> {
  const response = await http.get<PaginatedResponse<StockRow>>('/stock', {
    params: {
      outlet: filters.outlet,
      search: filters.search || undefined,
      sort: filters.sort,
      direction: filters.direction,
      page: filters.page,
      per_page: filters.perPage,
    },
    signal,
  })
  return response.data
}

export async function fetchStockFileTimes(signal?: AbortSignal): Promise<StockFileTimes> {
  const response = await http.get<ResourceResponse<StockFileTimes>>('/stock/file-times', {
    signal,
  })
  return response.data.data
}

export async function refreshStock(): Promise<StockRefreshResult> {
  const response = await http.post<ResourceResponse<StockRefreshResult>>('/stock/refresh')
  return response.data.data
}
