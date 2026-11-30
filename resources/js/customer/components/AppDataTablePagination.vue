<script setup lang="ts" generic="TData extends RowData">
import type { RowData, VueTable } from '@tanstack/vue-table'
import { computed } from 'vue'

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationFirst,
  PaginationItem,
  PaginationLast,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatCount } from '@/lib/format'
import type { AppTableFeatures } from '@/lib/table'

const props = defineProps<{
  table: VueTable<AppTableFeatures, TData>
  pageSizes: number[]
}>()

const pagination = computed(() => props.table.atoms.pagination.get())

/** "Showing 11 to 20 of 57 entries", as the old tables said it. */
const range = computed(() => {
  const { pageIndex, pageSize } = pagination.value
  const total = props.table.getRowCount()
  return {
    from: total === 0 ? 0 : pageIndex * pageSize + 1,
    to: Math.min((pageIndex + 1) * pageSize, total),
    total,
  }
})

function setPageSize(size: unknown) {
  props.table.setPageSize(Number(size))
}

function setPage(page: number) {
  props.table.setPageIndex(page - 1)
}
</script>

<template>
  <div
    class="flex flex-col gap-3 text-sm text-muted-foreground lg:flex-row lg:items-center lg:justify-between"
  >
    <div class="flex items-center justify-between gap-4">
      <p>
        Showing {{ formatCount(range.from) }} to {{ formatCount(range.to) }} of
        {{ formatCount(range.total) }} entries
      </p>
      <div class="flex items-center gap-2">
        <span class="hidden sm:inline">Rows per page</span>
        <Select :model-value="pagination.pageSize" @update:model-value="setPageSize">
          <SelectTrigger size="sm" aria-label="Rows per page">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="size in pageSizes" :key="size" :value="size">
              {{ size }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>

    <Pagination
      v-slot="{ page }"
      :page="pagination.pageIndex + 1"
      :items-per-page="pagination.pageSize"
      :total="range.total"
      :sibling-count="1"
      show-edges
      class="mx-0 w-auto justify-center lg:justify-end"
      @update:page="setPage"
    >
      <PaginationContent v-slot="{ items }">
        <PaginationFirst />
        <PaginationPrevious />
        <template v-for="(item, index) in items" :key="index">
          <PaginationItem
            v-if="item.type === 'page'"
            :value="item.value"
            :is-active="item.value === page"
            class="hidden sm:inline-flex"
          >
            {{ item.value }}
          </PaginationItem>
          <PaginationEllipsis v-else :index="index" class="hidden sm:flex" />
        </template>
        <span class="px-2 whitespace-nowrap sm:hidden">
          Page {{ page }} of {{ Math.max(table.getPageCount(), 1) }}
        </span>
        <PaginationNext />
        <PaginationLast />
      </PaginationContent>
    </Pagination>
  </div>
</template>
