import { expect, test, vi } from 'vitest'
import { activityRequest, calendar } from '../../src/server/worker'
import { dayMs, defaults, iso, range, statistics, validSnapshot } from '../../src/resume/activity'
import { blank, entry, moveSection, valid, type Draft } from '../../src/resume/model'
import { insertEntries } from '../../src/resume/discovery'

test('calendar joins GitHub tooltips by ID and preserves counts and intensity', () => {
  const data = calendar(
    `<td data-date="2024-01-02" id="b" data-level="4"></td><td id="a" data-date="2024-01-01" data-level="0"></td><tool-tip for="a">No contributions on January 1st.</tool-tip><tool-tip for="b">1,200 contributions on January 2nd.</tool-tip>`,
  )
  expect(data.get('2024-01-02')).toEqual({ count: 1200, level: 4 })
  expect(data.get('2024-01-01')).toEqual({ count: 0, level: 0 })
  expect(statistics([0, 1, 5, 0, 2, 1, 1])).toEqual({ total: 10, days: 5, streak: 3 })
})
test('rolling dates span leap days, current year ends today and invalid periods fail', () => {
  const t = Date.UTC(2024, 1, 29)
  expect(iso(range('rolling', t)!.start)).toBe('2023-03-01')
  expect(range('2024', t)?.end).toBe(t)
  expect(range('2025', t)).toBeUndefined()
  expect(range('2023&to=', t)).toBeUndefined()
})
test('server restricts lookups and fails closed on incomplete or unavailable calendars', async () => {
  const fetcher = vi.fn()
  vi.stubGlobal('fetch', fetcher)
  try {
    const read = (login: string) =>
      activityRequest(
        new Request('https://example.com/api/github-activity', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ login, period: '2024' }),
        }),
      )
    expect((await read('fake/other')).status).toBe(400)
    expect(fetcher).not.toHaveBeenCalled()
    fetcher
      .mockResolvedValueOnce(new Response('', { status: 429 }))
      .mockResolvedValueOnce(new Response('<html></html>'))
    expect((await read('test-demo')).status).toBe(429)
    expect((await read('test-demo')).status).toBe(502)
    const html = Array.from(
      { length: 366 },
      (_, i) =>
        `<td id="d${i}" data-date="${iso(Date.UTC(2024, 0, 1) + i * dayMs)}" data-level="1"></td><tool-tip for="d${i}">1 contribution on day.</tool-tip>`,
    ).join('')
    fetcher.mockResolvedValueOnce(new Response(html))
    const result = await (await read('test-demo')).json()
    expect(validSnapshot(result)).toBe(true)
    expect(result.counts).toHaveLength(366)
    const row = entry('GitHub activity')
    row.activity = { ...defaults, ...result, palette: 'GitHub' }
    const draft: Draft = {
      id: 'x',
      updated: 0,
      schema: 2,
      revision: 1,
      doc: insertEntries(blank(), [entry('Projects'), entry('Skills'), row]),
    }
    expect(valid(draft)).toBe(true)
    expect(draft.doc.items[2]).toBe(row)
    expect(moveSection(draft.doc, row.id, -1).items[1]).toBe(row)
    row.activity!.levels.pop()
    expect(valid(draft)).toBe(false)
  } finally {
    vi.unstubAllGlobals()
  }
})
