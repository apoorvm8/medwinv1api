<script setup lang="ts">
import { CloudOff } from '@lucide/vue'
import { onScopeDispose, ref } from 'vue'
import { RouterView, useRouter } from 'vue-router'

import AppEmptyState from '@/components/AppEmptyState.vue'
import { Button } from '@/components/ui/button'

// A page that can't open (the customer or the page's code failed to load) would leave a blank
// screen, so say what happened instead.
const failed = ref(false)
onScopeDispose(
  useRouter().onError(() => {
    failed.value = true
  }),
)

function reload() {
  window.location.reload()
}
</script>

<template>
  <main v-if="failed" class="grid min-h-svh place-items-center p-4">
    <AppEmptyState
      :icon="CloudOff"
      title="The portal could not open"
      description="Check your internet connection, then reload the page."
    >
      <Button @click="reload">Reload</Button>
    </AppEmptyState>
  </main>
  <RouterView v-else />
</template>
