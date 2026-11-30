import { formatShortDate } from '@/lib/format'
import { createAppColumnHelper } from '@/lib/table'

import type { StockRow } from './types'

const column = createAppColumnHelper<StockRow>()

const notSortable = { enableSorting: false }

/**
 * The old stock table's columns. Only item, company, MRP and stock sort, as before; the outlet
 * columns show only for "All" (the page sets their visibility).
 */
export const stockColumns = column.columns([
  column.display({
    id: 'number',
    header: 'S NO',
    cell: ({ row, table }) => {
      const { pageIndex, pageSize } = table.atoms.pagination.get()
      return pageIndex * pageSize + row.index + 1
    },
  }),
  column.accessor('outlet_id', { header: 'OUTLET ID', ...notSortable }),
  column.accessor('outlet_name', { header: 'OUTLET NAME', ...notSortable }),
  column.accessor('item_name', { header: 'ITEM NAME' }),
  column.accessor('company_name', { header: 'COMPANY NAME' }),
  column.accessor('packing', { header: 'PACKING', ...notSortable }),
  column.accessor('pack_size', { header: 'PACKSIZE', ...notSortable }),
  column.accessor('mrp', { header: 'MRP' }),
  column.accessor('stock', { header: 'STOCK' }),
  column.accessor((row) => formatShortDate(row.last_date), {
    id: 'last_date',
    header: 'LAST DATE',
    ...notSortable,
  }),
  column.accessor('last_time', { header: 'LAST TIME', ...notSortable }),
])
