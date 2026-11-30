<script setup lang="ts">
defineProps<{
  name: string
  updatedAt: string
}>()
</script>

<template>
  <span class="block">{{ name }}</span>
  <!-- Phones hide the Last Updated column, so the date shows under the name instead. -->
  <span class="block text-xs text-muted-foreground sm:hidden">{{ updatedAt }}</span>
</template>
