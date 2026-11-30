import type { VueWrapper } from '@vue/test-utils'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import { renderApp } from '@/test/render'
import { server } from '@/test/server'

import type { BackupFile, BackupType } from '../types'

/** File n was last updated on the nth of October and is n × 1.5 KB. */
function backupFile(n: number, changes: Partial<BackupFile> = {}): BackupFile {
  const day = String(n).padStart(2, '0')
  return {
    name: `backup-${day}.rar`,
    size: n * 1536,
    last_updated_at: `2026-10-${day}T10:00:00+05:30`,
    download_url: `/customer/file-download/token-${n}`,
    ...changes,
  }
}

const twelveFiles = Array.from({ length: 12 }, (_, index) => backupFile(index + 1))

function serveBackups(folders: Partial<Record<BackupType, BackupFile[]>>) {
  server.use(
    http.get('/customer/api/backups/:type', ({ params }) =>
      HttpResponse.json({ data: folders[params.type as BackupType] ?? [] }),
    ),
  )
}

async function openBackups() {
  const { wrapper } = await renderApp('/backup')
  await vi.waitFor(() => expect(wrapper.find('[data-slot="skeleton"]').exists()).toBe(false))
  return wrapper
}

function rows(wrapper: VueWrapper) {
  return wrapper.findAll('tbody tr').map((row) => row.findAll('td').map((cell) => cell.text()))
}

/** The name cell's first line; on phones a second line shows the date. */
function fileNames(wrapper: VueWrapper) {
  return wrapper.findAll('tbody tr').map((row) => row.get('td:nth-child(2) > span').text())
}

function findByText(wrapper: VueWrapper, selector: string, text: string) {
  const [match] = wrapper.findAll(selector).filter((element) => element.text() === text)
  if (!match) {
    throw new Error(`No ${selector} with the text "${text}"`)
  }
  return match
}

describe('BackupsPage', () => {
  it("lists the current year's files oldest first, with their date, size and download link", async () => {
    serveBackups({ currentyear: twelveFiles })
    const wrapper = await openBackups()

    expect(fileNames(wrapper)[0]).toBe('backup-01.rar')
    expect(rows(wrapper)[0]).toEqual([
      '1',
      expect.stringContaining('backup-01.rar'),
      '01/10/2026, 10:00 AM',
      '1.50 KB',
      'Download',
    ])
    expect(wrapper.get('tbody a').attributes('href')).toBe('/customer/file-download/token-1')
  })

  it('shows 10 files a page', async () => {
    serveBackups({ currentyear: twelveFiles })
    const wrapper = await openBackups()

    expect(fileNames(wrapper)).toHaveLength(10)
    expect(wrapper.text()).toContain('Showing 1 to 10 of 12 entries')

    await wrapper.get('button[aria-label="Next Page"]').trigger('click')

    expect(fileNames(wrapper)).toEqual(['backup-11.rar', 'backup-12.rar'])
    expect(wrapper.text()).toContain('Showing 11 to 12 of 12 entries')
  })

  it('switches between the Current, Previous and Other folders', async () => {
    serveBackups({ currentyear: twelveFiles, lastyear: [backupFile(1, { name: 'last-year.rar' })] })
    const wrapper = await openBackups()

    await findByText(wrapper, '[role="tab"]', 'Previous').trigger('mousedown')

    await vi.waitFor(() => expect(fileNames(wrapper)).toEqual(['last-year.rar']))
  })

  it('searches what is shown, names and dates alike', async () => {
    serveBackups({ currentyear: twelveFiles })
    const wrapper = await openBackups()
    const search = wrapper.get('input[type="search"]')

    await search.setValue('backup-03')
    expect(fileNames(wrapper)).toEqual(['backup-03.rar'])

    await search.setValue('05/10/2026')
    expect(fileNames(wrapper)).toEqual(['backup-05.rar'])

    await search.setValue('no such file')
    expect(wrapper.get('tbody').text()).toBe('No files match your search.')
  })

  it('sorts by the real size when the Size header is clicked', async () => {
    serveBackups({
      currentyear: [
        backupFile(1, { size: 900 }),
        backupFile(2, { size: 5_000_000 }),
        backupFile(3, { size: 2048 }),
      ],
    })
    const wrapper = await openBackups()
    const sizeHeader = findByText(wrapper, 'thead button', 'Size')

    await sizeHeader.trigger('click')
    expect(fileNames(wrapper)).toEqual(['backup-01.rar', 'backup-03.rar', 'backup-02.rar'])

    await sizeHeader.trigger('click')
    expect(fileNames(wrapper)).toEqual(['backup-02.rar', 'backup-03.rar', 'backup-01.rar'])
  })

  it('says when a folder has no files', async () => {
    serveBackups({ currentyear: [] })
    const wrapper = await openBackups()

    expect(wrapper.get('tbody').text()).toBe('No backup files in this folder.')
  })

  it("shows the old portal's message when the files can't be loaded, and tries again", async () => {
    server.use(
      http.get('/customer/api/backups/:type', () =>
        HttpResponse.json({ message: 'Server Error' }, { status: 500 }),
      ),
    )
    const { wrapper } = await renderApp('/backup')
    await vi.waitFor(() =>
      expect(wrapper.text()).toContain('Error In fetching your backup. Please contact admin.'),
    )

    serveBackups({ currentyear: twelveFiles })
    await findByText(wrapper, 'button', 'Try again').trigger('click')

    await vi.waitFor(() => expect(fileNames(wrapper)).toHaveLength(10))
  })
})
