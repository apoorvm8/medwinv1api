export type BackupType = 'currentyear' | 'lastyear' | 'other'

/** One file in a backup folder, as app/Http/Resources/Customer/BackupFileResource.php sends it. */
export interface BackupFile {
  name: string
  /** In bytes; null when storage did not report a size. */
  size: number | null
  last_updated_at: string
  download_url: string
}
