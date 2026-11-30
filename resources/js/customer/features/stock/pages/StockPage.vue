<script setup lang="ts">
import { CloudOff, RefreshCw, Search } from '@lucide/vue'
import { functionalUpdate } from '@tanstack/vue-table'
import { watchDebounced } from '@vueuse/core'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import AppDataTable from '@/components/AppDataTable.vue'
import AppDataTablePagination from '@/components/AppDataTablePagination.vue'
import AppEmptyState from '@/components/AppEmptyState.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { useSessionStore } from '@/features/session/store'
import { formatDateTime24 } from '@/lib/format'
import { ApiError } from '@/lib/http'
import { useAppTable } from '@/lib/table'

import { stockColumns } from '../columns'
import StockRefreshDialog from '../components/StockRefreshDialog.vue'
import { isStockSortColumn, STOCK_PAGE_SIZES, useStockFilters } from '../filters'
import { useRefreshStock, useStockFileTimes, useStockRows } from '../queries'
import type { StockRow } from '../types'

const session = useSessionStore()
const router = useRouter()

const outlets = computed(() => session.customer?.outlets ?? [])
const { filters, setFilters } = useStockFilters(() =>
  outlets.value.map((outlet) => String(outlet.acctno)),
)

const { data: stockPage, isPending, isFetching, isError, error, refetch } = useStockRows(filters)
const { data: fileTimes } = useStockFileTimes()
const {
  mutate: refreshStock,
  isPending: refreshing,
  data: refreshResult,
  error: refreshError,
} = useRefreshStock()

const selectedOutlet = computed(() =>
  outlets.value.find((outlet) => String(outlet.acctno) === filters.value.outlet),
)

const fileTimeText = computed(() => {
  if (!selectedOutlet.value || !fileTimes.value) {
    return ''
  }
  const time = fileTimes.value[String(selectedOutlet.value.acctno)]
  return time
    ? `File last updated: ${formatDateTime24(time)}`
    : 'File last updated: not yet imported from cloud.'
})

// The search box sends its text once typing stops, and follows the address when that changes
// (the Stock data link reopens the page without a search).
const search = ref(filters.value.search)
watchDebounced(
  search,
  (text) => {
    if (text.trim() !== filters.value.search) {
      setFilters({ search: text.trim(), page: 1 })
    }
  },
  { debounce: 300 },
)
watch(
  () => filters.value.search,
  (searched) => {
    if (searched !== search.value.trim()) {
      search.value = searched
    }
  },
)

function selectOutlet(outlet: unknown) {
  setFilters({ outlet: String(outlet), page: 1 })
}

const noRows: StockRow[] = []
const showOutletColumns = computed(() => filters.value.outlet === 'all')
const tableState = computed(() => ({
  sorting: [{ id: filters.value.sort, desc: filters.value.direction === 'desc' }],
  pagination: { pageIndex: filters.value.page - 1, pageSize: filters.value.perPage },
  columnVisibility: {
    outlet_id: showOutletColumns.value,
    outlet_name: showOutletColumns.value,
  },
}))

// Laravel sorts and pages the rows; the table shows them and turns clicks into new filters.
const table = useAppTable({
  columns: stockColumns,
  data: computed(() => stockPage.value?.data ?? noRows),
  rowCount: computed(() => stockPage.value?.meta.total ?? 0),
  state: tableState,
  onSortingChange: (updater) => {
    const [sorted] = functionalUpdate(updater, tableState.value.sorting)
    if (sorted && isStockSortColumn(sorted.id)) {
      setFilters({ sort: sorted.id, direction: sorted.desc ? 'desc' : 'asc', page: 1 })
    }
  },
  onPaginationChange: (updater) => {
    const { pageIndex, pageSize } = functionalUpdate(updater, tableState.value.pagination)
    setFilters({ page: pageIndex + 1, perPage: pageSize })
  },
  manualSorting: true,
  manualPagination: true,
  manualFiltering: true,
  // As in the old table: a first click sorts A to Z, and one column always stays sorted.
  sortDescFirst: false,
  enableSortingRemoval: false,
})

const refreshDialogOpen = ref(false)

function startRefresh() {
  refreshDialogOpen.value = true
  refreshStock(undefined, {
    onError: (failure) => {
      // As in the old portal: a customer whose stock access was switched off leaves the page.
      if (failure instanceof ApiError && failure.status === 403) {
        void router.replace({ name: 'dashboard' })
      }
    },
  })
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div class="grid gap-1.5">
          <Label for="outlet">Outlet</Label>
          <Select :model-value="filters.outlet" @update:model-value="selectOutlet">
            <SelectTrigger id="outlet" class="w-full sm:w-72">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                v-for="outlet in outlets"
                :key="outlet.acctno"
                :value="String(outlet.acctno)"
              >
                {{ outlet.name }} ({{ outlet.acctno }})
              </SelectItem>
              <SelectItem value="all">All</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="relative sm:w-72">
          <Search
            class="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            v-model="search"
            type="search"
            placeholder="Search item or company"
            aria-label="Search item or company"
            class="pl-8"
          />
        </div>
      </div>
      <Button class="w-full sm:w-auto" :disabled="refreshing" @click="startRefresh">
        <Spinner v-if="refreshing" />
        <RefreshCw v-else />
        {{ refreshing ? 'Refreshing...' : 'Refresh' }}
      </Button>
    </div>

    <div v-if="selectedOutlet" class="text-center">
      <h2 class="text-xl font-bold sm:text-2xl">
        {{ selectedOutlet.name }} ({{ selectedOutlet.acctno }})
      </h2>
      <p class="text-sm text-muted-foreground">{{ fileTimeText }}</p>
    </div>

    <AppEmptyState
      v-if="isError"
      :icon="CloudOff"
      title="Stock data could not load"
      :description="error?.message ?? ''"
    >
      <Button variant="outline" @click="refetch()">Try again</Button>
    </AppEmptyState>
    <template v-else>
      <AppDataTable
        :table="table"
        :loading="isPending"
        :fetching="isFetching && !isPending"
        :empty-text="filters.search ? 'No items match your search.' : 'No stock data available.'"
      />
      <AppDataTablePagination :table="table" :page-sizes="STOCK_PAGE_SIZES" />
    </template>

    <StockRefreshDialog
      v-model:open="refreshDialogOpen"
      :running="refreshing"
      :result="refreshResult"
      :error-message="refreshError?.message"
    />
  </div>
</template>
