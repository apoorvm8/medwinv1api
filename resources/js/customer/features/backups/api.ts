import type { ResourceResponse } from '@/lib/http'
import { http } from '@/lib/http'

import type { BackupFile, BackupType } from './types'

export async function fetchBackupFiles(
  type: BackupType,
  signal?: AbortSignal,
): Promise<BackupFile[]> {
  const response = await http.get<ResourceResponse<BackupFile[]>>(`/backups/${type}`, { signal })
  return response.data.data
}
