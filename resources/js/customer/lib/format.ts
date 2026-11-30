/** Laravel's timezone (config/app.php); the old portal showed every time in it. */
const TIME_ZONE = 'Asia/Kolkata'

const twelveHourFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

const twentyFourHourFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** Reads one part (day, hour, …) of a date as `format` writes it. */
function partsOf(format: Intl.DateTimeFormat, iso: string) {
  const parts = format.formatToParts(new Date(iso))
  return (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((candidate) => candidate.type === type)?.value ?? ''
}

/** "01/10/2026, 3:45 PM", the old portal's `d/m/Y, g:i A`. */
export function formatDateTime(iso: string): string {
  const part = partsOf(twelveHourFormat, iso)
  return `${part('day')}/${part('month')}/${part('year')}, ${part('hour')}:${part('minute')} ${part('dayPeriod').toUpperCase()}`
}

/** "20/10/2026 18:45", the old portal's `d/m/Y H:i`. */
export function formatDateTime24(iso: string): string {
  const part = partsOf(twentyFourHourFormat, iso)
  return `${part('day')}/${part('month')}/${part('year')} ${part('hour')}:${part('minute')}`
}

/** "20/10/26", the old stock table's `d/m/y`, from a date-only value such as "2026-10-20". */
export function formatShortDate(date: string | null): string {
  const [, year, month, day] = /^(\d{4})-(\d{2})-(\d{2})/.exec(date ?? '') ?? []
  if (!year || !month || !day) {
    return ''
  }
  return `${day}/${month}/${year.slice(2)}`
}

const SIZE_UNITS = [
  ['GB', 1024 ** 3],
  ['MB', 1024 ** 2],
  ['KB', 1024],
] as const

const twoDecimals = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const wholeNumber = new Intl.NumberFormat('en-US')

/** "48.00 KB", "1.23 MB": the old portal's sizes, where 1 KB is 1024 bytes. */
export function formatFileSize(bytes: number): string {
  for (const [unit, unitBytes] of SIZE_UNITS) {
    if (bytes >= unitBytes) {
      return `${twoDecimals.format(bytes / unitBytes)} ${unit}`
    }
  }
  return `${wholeNumber.format(bytes)} bytes`
}

/** "2,345": counts in the old tables' "Showing … entries" lines. */
export function formatCount(count: number): string {
  return wholeNumber.format(count)
}
