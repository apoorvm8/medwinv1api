<script setup lang="ts" generic="TData extends RowData">
import { ArrowDown, ArrowUp, ArrowUpDown } from '@lucide/vue'
import type { Column, RowData, VueTable } from '@tanstack/vue-table'
import { FlexRender } from '@tanstack/vue-table'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { AppTableFeatures } from '@/lib/table'

defineProps<{
  table: VueTable<AppTableFeatures, TData>
  /** The first load: placeholder rows instead of data. */
  loading?: boolean
  /** A later load (another page, sort or search): the current rows stay, dimmed. */
  fetching?: boolean
  emptyText: string
}>()

const LOADING_ROWS = 5

/** Tells screen readers how a sortable column is sorted. */
function ariaSort(column: Column<AppTableFeatures, TData, unknown>) {
  if (!column.getCanSort()) {
    return undefined
  }
  const sorted = column.getIsSorted()
  if (sorted === 'asc') {
    return 'ascending'
  }
  if (sorted === 'desc') {
    return 'descending'
  }
  return 'none'
}
</script>

<template>
  <div class="overflow-hidden rounded-xl border bg-card">
    <Table :aria-busy="loading || fetching">
      <TableHeader class="bg-brand-soft">
        <TableRow
          v-for="headerGroup in table.getHeaderGroups()"
          :key="headerGroup.id"
          class="hover:bg-transparent"
        >
          <TableHead
            v-for="header in headerGroup.headers"
            :key="header.id"
            :aria-sort="ariaSort(header.column)"
            :class="header.column.columnDef.meta?.class"
          >
            <Button
              v-if="header.column.getCanSort()"
              variant="ghost"
              size="sm"
              class="-ml-2.5"
              @click="header.column.toggleSorting()"
            >
              <FlexRender :header="header" />
              <ArrowUp v-if="header.column.getIsSorted() === 'asc'" />
              <ArrowDown v-else-if="header.column.getIsSorted() === 'desc'" />
              <ArrowUpDown v-else class="opacity-40" />
            </Button>
            <FlexRender v-else :header="header" />
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody :class="{ 'opacity-60 transition-opacity': fetching }">
        <template v-if="loading">
          <TableRow v-for="row in LOADING_ROWS" :key="row">
            <TableCell :colspan="table.getVisibleLeafColumns().length">
              <Skeleton class="h-5 w-full" />
            </TableCell>
          </TableRow>
        </template>
        <template v-else-if="table.getRowModel().rows.length">
          <TableRow v-for="row in table.getRowModel().rows" :key="row.id">
            <TableCell
              v-for="cell in row.getVisibleCells()"
              :key="cell.id"
              :class="cell.column.columnDef.meta?.class"
            >
              <FlexRender :cell="cell" />
            </TableCell>
          </TableRow>
        </template>
        <TableEmpty v-else :colspan="table.getVisibleLeafColumns().length">
          {{ emptyText }}
        </TableEmpty>
      </TableBody>
    </Table>
  </div>
</template>
