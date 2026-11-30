import { h } from 'vue'

import { formatDateTime, formatFileSize } from '@/lib/format'
import { createAppColumnHelper } from '@/lib/table'

import BackupDownloadLink from './components/BackupDownloadLink.vue'
import BackupFileName from './components/BackupFileName.vue'
import type { BackupFile } from './types'

const column = createAppColumnHelper<BackupFile>()

/** Columns phones leave out, to keep the table within the screen. */
const hiddenOnPhones = { class: 'hidden sm:table-cell' }

/**
 * The old portal's backup table. Dates and sizes are searched as they are shown, and sorted by
 * their real values.
 */
export const backupColumns = column.columns([
  column.accessor((_file, index) => index + 1, { id: 'number', header: '#', meta: hiddenOnPhones }),
  column.accessor('name', {
    header: 'Name',
    cell: ({ row }) =>
      h(BackupFileName, {
        name: row.original.name,
        updatedAt: formatDateTime(row.original.last_updated_at),
      }),
  }),
  column.accessor((file) => formatDateTime(file.last_updated_at), {
    id: 'last_updated_at',
    header: 'Last Updated',
    meta: hiddenOnPhones,
    sortFn: (a, b) => a.original.last_updated_at.localeCompare(b.original.last_updated_at),
  }),
  column.accessor((file) => (file.size === null ? '—' : formatFileSize(file.size)), {
    id: 'size',
    header: 'Size',
    sortFn: (a, b) => (a.original.size ?? 0) - (b.original.size ?? 0),
  }),
  column.display({
    id: 'download',
    header: 'Action',
    cell: ({ row }) => h(BackupDownloadLink, { href: row.original.download_url }),
  }),
])
