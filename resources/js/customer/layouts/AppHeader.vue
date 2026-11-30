<script setup lang="ts">
import { KeyRound, LogOut, Settings } from '@lucide/vue'
import { RouterLink, useRoute } from 'vue-router'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { logout } from '@/features/session/logout'

const route = useRoute()
</script>

<template>
  <header
    class="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur md:px-6"
  >
    <SidebarTrigger class="-ml-1" />
    <Separator
      orientation="vertical"
      class="mr-1 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center"
    />
    <h1 class="truncate text-base font-semibold">{{ route.meta.title }}</h1>

    <div class="ml-auto flex items-center gap-1">
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button variant="ghost" size="sm">
            <Settings />
            <span class="sr-only sm:not-sr-only">Setting(s)</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-48">
          <DropdownMenuItem as-child>
            <RouterLink :to="{ name: 'change-password' }">
              <KeyRound />
              Change Password
            </RouterLink>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Button
        variant="ghost"
        size="sm"
        class="font-bold text-destructive hover:text-destructive"
        @click="logout"
      >
        <LogOut />
        EXIT
      </Button>
    </div>
  </header>
</template>
