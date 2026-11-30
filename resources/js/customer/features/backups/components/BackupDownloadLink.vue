<script setup lang="ts">
import { Download } from '@lucide/vue'

import { Button } from '@/components/ui/button'

defineProps<{
  href: string
}>()
</script>

<template>
  <Button variant="link" size="sm" as-child class="px-0">
    <a :href="href">
      <Download />
      <span class="sr-only sm:not-sr-only">Download</span>
    </a>
  </Button>
</template>
