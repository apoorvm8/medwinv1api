<script setup lang="ts">
import { RouterView } from 'vue-router'

import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import AccessDeniedDialog from '@/features/session/components/AccessDeniedDialog.vue'

import AppFooter from './AppFooter.vue'
import AppHeader from './AppHeader.vue'
import AppSidebar from './AppSidebar.vue'
</script>

<template>
  <SidebarProvider>
    <AppSidebar />
    <!-- min-w-0 lets the page shrink beside the sidebar, so a wide table scrolls inside its card. -->
    <SidebarInset class="min-w-0">
      <AppHeader />
      <div class="flex-1 p-4 md:p-6">
        <RouterView />
      </div>
      <AppFooter />
    </SidebarInset>
    <AccessDeniedDialog />
  </SidebarProvider>
</template>
