<script setup lang="ts">
import { CloudOff, Search } from '@lucide/vue'
import { computed, ref } from 'vue'

import AppDataTable from '@/components/AppDataTable.vue'
import AppDataTablePagination from '@/components/AppDataTablePagination.vue'
import AppEmptyState from '@/components/AppEmptyState.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAppTable } from '@/lib/table'

import { backupColumns } from '../columns'
import { useBackupFiles } from '../queries'
import type { BackupFile, BackupType } from '../types'

const backupTypes: { value: BackupType; label: string }[] = [
  { value: 'currentyear', label: 'Current' },
  { value: 'lastyear', label: 'Previous' },
  { value: 'other', label: 'Other' },
]

const backupType = ref<BackupType>('currentyear')
const { data: files, isPending, isError, refetch } = useBackupFiles(backupType)

const noFiles: BackupFile[] = []

const table = useAppTable({
  columns: backupColumns,
  data: computed(() => files.value ?? noFiles),
  initialState: {
    sorting: [{ id: 'number', desc: false }],
    pagination: { pageIndex: 0, pageSize: 10 },
  },
  globalFilterFn: 'includesString',
  // As in the old tables: a first click sorts A to Z, and one column always stays sorted.
  sortDescFirst: false,
  enableSortingRemoval: false,
})

const search = computed({
  get: () => String(table.atoms.globalFilter.get() ?? ''),
  set: (value: string) => table.setGlobalFilter(value),
})
</script>

<template>
  <Tabs v-model="backupType" class="gap-4">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <TabsList>
        <TabsTrigger v-for="type in backupTypes" :key="type.value" :value="type.value">
          {{ type.label }}
        </TabsTrigger>
      </TabsList>
      <div class="relative sm:w-64">
        <Search
          class="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          v-model="search"
          type="search"
          placeholder="Search files"
          aria-label="Search files"
          class="pl-8"
        />
      </div>
    </div>

    <TabsContent
      v-for="type in backupTypes"
      :key="type.value"
      :value="type.value"
      class="space-y-4"
    >
      <AppEmptyState
        v-if="isError"
        :icon="CloudOff"
        title="Backups could not load"
        description="Error In fetching your backup. Please contact admin."
      >
        <Button variant="outline" @click="refetch()">Try again</Button>
      </AppEmptyState>
      <template v-else>
        <AppDataTable
          :table="table"
          :loading="isPending"
          :empty-text="search ? 'No files match your search.' : 'No backup files in this folder.'"
        />
        <AppDataTablePagination :table="table" :page-sizes="[10, 25, 50, 100]" />
      </template>
    </TabsContent>
  </Tabs>
</template>
