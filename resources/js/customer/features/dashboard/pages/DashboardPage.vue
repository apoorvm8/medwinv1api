<script setup lang="ts">
import { ArrowRight, Boxes, DatabaseBackup } from '@lucide/vue'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

import { useSessionStore } from '@/features/session/store'

const session = useSessionStore()

// "line 1, line 2 - line 3", as the old portal showed it, leaving out empty lines.
const address = computed(() => {
  const [line1, line2, line3] = session.customer?.address ?? []
  const street = [line1, line2].filter(Boolean).join(', ')
  return [street, line3].filter(Boolean).join(' - ')
})

const services = [
  { label: 'Backup', routeName: 'backups', icon: DatabaseBackup },
  { label: 'Stock Data', routeName: 'stock', icon: Boxes },
]
</script>

<template>
  <div v-if="session.customer" class="space-y-6">
    <div>
      <h2 class="text-xl font-semibold">Welcome, {{ session.customer.name }},</h2>
      <p v-if="address" class="text-muted-foreground">{{ address }}</p>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 lg:max-w-2xl">
      <RouterLink
        v-for="service in services"
        :key="service.routeName"
        :to="{ name: service.routeName }"
        class="flex items-center gap-4 rounded-xl border bg-brand-soft p-5 transition hover:border-primary hover:shadow-sm"
      >
        <component :is="service.icon" class="size-8 text-primary" />
        <span class="flex-1 text-lg font-semibold">{{ service.label }}</span>
        <span class="flex items-center gap-1 text-sm text-muted-foreground">
          Go
          <ArrowRight class="size-4" />
        </span>
      </RouterLink>
    </div>
  </div>
</template>
