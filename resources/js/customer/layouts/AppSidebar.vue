<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import AppBrandMark from '@/components/AppBrandMark.vue'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import { useSessionStore } from '@/features/session/store'

import { navigation } from './navigation'

const route = useRoute()
const { setOpenMobile } = useSidebar()
const session = useSessionStore()

const initials = computed(() =>
  (session.customer?.name ?? '')
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join(''),
)
</script>

<template>
  <Sidebar collapsible="icon">
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" as-child>
            <RouterLink :to="{ name: 'dashboard' }" @click="setOpenMobile(false)">
              <AppBrandMark />
              <span class="grid flex-1 leading-tight">
                <span class="truncate text-base font-bold tracking-tight">Medwin</span>
                <span
                  class="truncate text-[0.625rem] font-semibold tracking-[0.17em] uppercase opacity-70"
                >
                  Customer PANEL
                </span>
              </span>
            </RouterLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>

    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem v-for="item in navigation" :key="item.routeName">
              <SidebarMenuButton
                as-child
                :is-active="route.name === item.routeName"
                :tooltip="item.label"
              >
                <RouterLink :to="{ name: item.routeName }" @click="setOpenMobile(false)">
                  <component :is="item.icon" />
                  <span>{{ item.label }}</span>
                </RouterLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>

    <SidebarFooter v-if="session.customer">
      <div class="flex items-center gap-2 p-2 group-data-[collapsible=icon]:p-0">
        <Avatar class="rounded-lg after:rounded-lg after:border-sidebar-border">
          <AvatarFallback
            class="rounded-lg bg-sidebar-accent font-semibold text-sidebar-foreground"
          >
            {{ initials }}
          </AvatarFallback>
        </Avatar>
        <p class="grid min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
          <span class="text-xs opacity-70">Welcome,</span>
          <span class="truncate text-sm font-semibold">{{ session.customer.name }}</span>
        </p>
      </div>
    </SidebarFooter>

    <SidebarRail />
  </Sidebar>
</template>
