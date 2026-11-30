import { useQuery } from '@tanstack/vue-query'
import type { MaybeRefOrGetter } from 'vue'
import { toValue } from 'vue'

import { fetchBackupFiles } from './api'
import type { BackupType } from './types'

/** The files in one backup folder; each folder is cached separately. */
export function useBackupFiles(type: MaybeRefOrGetter<BackupType>) {
  return useQuery(() => ({
    queryKey: ['backups', toValue(type)],
    queryFn: ({ signal }) => fetchBackupFiles(toValue(type), signal),
  }))
}
