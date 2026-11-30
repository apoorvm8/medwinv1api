import { describe, expect, it } from 'vitest'

import {
  formatCount,
  formatDateTime,
  formatDateTime24,
  formatFileSize,
  formatShortDate,
} from '../format'

describe('formatDateTime', () => {
  it.each([
    ['2026-10-01T00:05:00+05:30', '01/10/2026, 12:05 AM'],
    ['2026-10-01T09:07:00+05:30', '01/10/2026, 9:07 AM'],
    ['2026-10-01T12:30:00+05:30', '01/10/2026, 12:30 PM'],
    ['2026-10-01T15:45:00+05:30', '01/10/2026, 3:45 PM'],
  ])('shows %s as "%s", like the old portal', (iso, shown) => {
    expect(formatDateTime(iso)).toBe(shown)
  })

  it('shows India time whatever timezone the server sends', () => {
    expect(formatDateTime('2026-10-01T10:00:00Z')).toBe('01/10/2026, 3:30 PM')
  })
})

describe('formatDateTime24', () => {
  it.each([
    ['2026-10-20T18:45:00+05:30', '20/10/2026 18:45'],
    ['2026-10-20T08:05:00+05:30', '20/10/2026 08:05'],
    ['2026-10-20T00:00:00+05:30', '20/10/2026 00:00'],
  ])('shows %s as "%s", like the old file time', (iso, shown) => {
    expect(formatDateTime24(iso)).toBe(shown)
  })
})

describe('formatShortDate', () => {
  it('shows a date as d/m/y, like the old stock table', () => {
    expect(formatShortDate('2026-10-20')).toBe('20/10/26')
    expect(formatShortDate('2026-10-20 00:00:00')).toBe('20/10/26')
  })

  it('shows nothing for a missing date', () => {
    expect(formatShortDate(null)).toBe('')
    expect(formatShortDate('')).toBe('')
  })
})

describe('formatCount', () => {
  it('groups thousands', () => {
    expect(formatCount(2345)).toBe('2,345')
  })
})

describe('formatFileSize', () => {
  it.each([
    [512, '512 bytes'],
    [1023, '1,023 bytes'],
    [1024, '1.00 KB'],
    [49_152, '48.00 KB'],
    [1_289_748, '1.23 MB'],
    [3 * 1024 ** 3, '3.00 GB'],
  ])('shows %i bytes as "%s", like the old portal', (bytes, shown) => {
    expect(formatFileSize(bytes)).toBe(shown)
  })
})
