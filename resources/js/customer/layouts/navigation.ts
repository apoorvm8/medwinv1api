import type { Component } from 'vue'
import { Boxes, DatabaseBackup, LayoutDashboard } from '@lucide/vue'

export interface NavigationItem {
  label: string
  routeName: string
  icon: Component
}

export const navigation: NavigationItem[] = [
  { label: 'Dashboard', routeName: 'dashboard', icon: LayoutDashboard },
  { label: 'Backup', routeName: 'backups', icon: DatabaseBackup },
  { label: 'Stock Data', routeName: 'stock', icon: Boxes },
]
