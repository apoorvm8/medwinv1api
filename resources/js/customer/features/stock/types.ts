export type StockSortColumn = 'item_name' | 'company_name' | 'mrp' | 'stock'

/** What the stock table shows; it lives in the page address (see filters.ts). */
export interface StockFilters {
  /** One of the customer's outlets (its account number), or "all". */
  outlet: string
  search: string
  sort: StockSortColumn
  direction: 'asc' | 'desc'
  page: number
  perPage: number
}

/** One item in stock, as app/Http/Resources/Customer/StockRowResource.php sends it. */
export interface StockRow {
  outlet_id: number
  outlet_name: string
  item_name: string
  company_name: string
  packing: string | null
  pack_size: string | null
  mrp: string | null
  stock: number
  last_date: string | null
  last_time: string | null
}

/** When each outlet's stock file was last imported, by account number; null if never. */
export type StockFileTimes = Record<string, string | null>

export type StockImportStatus = 'imported' | 'skipped' | 'failed'

/** The answer to Refresh (CustomerStockAccessService::refreshStockForAllOutlets). */
export interface StockRefreshResult {
  success: boolean
  message: string
  imported_count: number
  skipped_count: number
  failed_count: number
  outlets: {
    acctno: number
    status: StockImportStatus
    message: string
    outlet_name: string | null
  }[]
}
