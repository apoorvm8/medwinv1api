import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import type { MaybeRefOrGetter } from 'vue'
import { toValue } from 'vue'

import { fetchStockFileTimes, fetchStockRows, refreshStock } from './api'
import type { StockFilters } from './types'

const stockKeys = {
  all: ['stock'] as const,
  rows: (filters: StockFilters) => ['stock', 'rows', filters] as const,
  fileTimes: ['stock', 'file-times'] as const,
}

/** One page of the stock table. The page on screen stays while the next one loads. */
export function useStockRows(filters: MaybeRefOrGetter<StockFilters>) {
  return useQuery(() => ({
    queryKey: stockKeys.rows(toValue(filters)),
    queryFn: ({ signal }) => fetchStockRows(toValue(filters), signal),
    placeholderData: keepPreviousData,
  }))
}

export function useStockFileTimes() {
  return useQuery({
    queryKey: stockKeys.fileTimes,
    queryFn: ({ signal }) => fetchStockFileTimes(signal),
  })
}

/** Imports every outlet's latest stock file, then reloads the table and the file times. */
export function useRefreshStock() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: refreshStock,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: stockKeys.all })
    },
  })
}
