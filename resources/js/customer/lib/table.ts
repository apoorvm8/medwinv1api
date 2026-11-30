import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  createTableHook,
  filterFn_includesString,
  globalFilteringFeature,
  metaHelper,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  tableFeatures,
} from '@tanstack/vue-table'

/** Extra settings a column definition can carry. */
export interface AppColumnMeta {
  /** Classes for the column's header and cells, such as `hidden sm:table-cell` to hide it on phones. */
  class?: string
}

/**
 * What the portal's tables can do: sort, search, page and hide columns. A table that holds all
 * its rows does this in the browser; one that Laravel pages (stock) turns on the `manual*`
 * options instead.
 */
const features = tableFeatures({
  columnMeta: metaHelper<AppColumnMeta>(),
  columnVisibilityFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric },
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: { includesString: filterFn_includesString },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
})

export type AppTableFeatures = typeof features

const tableHook = createTableHook({ features })

export const useAppTable = tableHook.useAppTable
export const createAppColumnHelper = tableHook.createAppColumnHelper
