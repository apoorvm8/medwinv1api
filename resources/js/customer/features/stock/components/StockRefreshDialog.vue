<script setup lang="ts">
import { computed } from 'vue'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'

import type { StockImportStatus, StockRefreshResult } from '../types'

const open = defineModel<boolean>('open', { required: true })

const props = defineProps<{
  running: boolean
  result?: StockRefreshResult
  errorMessage?: string
}>()

const title = computed(() => {
  if (props.running) {
    return 'Refreshing stock…'
  }
  if (props.errorMessage) {
    return 'Refresh failed'
  }
  return props.result?.success ? 'Refresh complete' : 'Refresh finished with issues'
})

const statusBadges: Record<StockImportStatus, { label: string; class: string }> = {
  imported: { label: 'Imported', class: 'bg-emerald-600 text-white' },
  skipped: { label: 'Skipped', class: 'bg-sky-600 text-white' },
  failed: { label: 'Failed', class: 'bg-destructive text-white' },
}

/** As in the old portal, the dialog can't be closed while the refresh runs. */
function stayOpenWhileRunning(event: Event) {
  if (props.running) {
    event.preventDefault()
  }
}
</script>

<template>
  <AlertDialog v-model:open="open">
    <AlertDialogContent class="sm:max-w-2xl" @escape-key-down="stayOpenWhileRunning">
      <AlertDialogHeader>
        <AlertDialogTitle>{{ title }}</AlertDialogTitle>
        <AlertDialogDescription v-if="running">
          Contacting storage and updating outlets. This may take a while.
        </AlertDialogDescription>
        <AlertDialogDescription v-else-if="errorMessage" class="text-destructive">
          {{ errorMessage }}
        </AlertDialogDescription>
        <AlertDialogDescription v-else-if="result">{{ result.message }}</AlertDialogDescription>
      </AlertDialogHeader>

      <Spinner v-if="running" class="mx-auto size-8 text-primary" />

      <div v-else-if="result && !errorMessage" class="grid gap-4 text-sm">
        <dl class="grid grid-cols-3 gap-2 text-muted-foreground">
          <div>
            <dt class="font-medium text-foreground">Imported</dt>
            <dd>{{ result.imported_count }}</dd>
          </div>
          <div>
            <dt class="font-medium text-foreground">Already latest</dt>
            <dd>{{ result.skipped_count }}</dd>
          </div>
          <div>
            <dt class="font-medium text-foreground">Failed</dt>
            <dd>{{ result.failed_count }}</dd>
          </div>
        </dl>

        <section v-if="result.outlets.length" class="grid gap-2">
          <h3 class="border-b pb-2 font-medium text-muted-foreground">Per outlet</h3>
          <ul class="max-h-72 divide-y overflow-y-auto">
            <li
              v-for="outlet in result.outlets"
              :key="outlet.acctno"
              class="flex items-start justify-between gap-3 py-2"
            >
              <div>
                <p class="font-medium">
                  Outlet ID {{ outlet.acctno
                  }}<template v-if="outlet.outlet_name"> — {{ outlet.outlet_name }}</template>
                </p>
                <p class="text-xs text-muted-foreground">{{ outlet.message }}</p>
              </div>
              <Badge :class="statusBadges[outlet.status].class">
                {{ statusBadges[outlet.status].label }}
              </Badge>
            </li>
          </ul>
        </section>
      </div>

      <AlertDialogFooter v-if="!running">
        <AlertDialogAction>Close</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
