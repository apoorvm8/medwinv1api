<script setup lang="ts">
import { LockKeyhole } from '@lucide/vue'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

import { useSessionStore } from '../store'

const session = useSessionStore()
</script>

<template>
  <AlertDialog v-model:open="session.accessDialogOpen">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogMedia>
          <LockKeyhole />
        </AlertDialogMedia>
        <AlertDialogTitle>Access</AlertDialogTitle>
        <AlertDialogDescription>{{ session.accessMessage }}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogAction>OK</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
