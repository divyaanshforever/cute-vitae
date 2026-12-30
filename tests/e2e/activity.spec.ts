import { test, expect } from '@playwright/test'

test('public calendar is opt-in, reorderable, saved offline and optional in the PDF', async ({
  page: p,
  browserName,
  context,
}) => {
  const btn = (name: string) => p.getByRole('button', { name, exact: true })
  const field = (name: string) => p.getByLabel(name, { exact: true })
  const calls: unknown[] = []
  await p.route('**/api/github-activity', async (route) => {
    const request = route.request()
    calls.push(request.postDataJSON())
    if (calls.length > 1) return route.fulfill({ status: 429 })
    const counts = Array.from({ length: 366 }, (_, i) => i % 4)
    return route.fulfill({
      json: {
        login: 'robin-demo',
        period: '2024',
        updated: Date.UTC(2025, 2, 1),
        start: '2024-01-01',
        counts,
        levels: counts,
      },
    })
  })
  await p.goto('/builder')
  await p.getByRole('button', { name: /Start fresh/ }).click()
  await field('Full name').fill('Robin Test')
  await field('GitHub').fill('https://github.com/robin-demo/')
  await field('Add section').selectOption({ label: 'Projects' })
  await field('Project name').fill('Map')
  await btn('Add GitHub activity').click()
  await expect(field('GitHub username')).toHaveValue('robin-demo')
  await field('GitHub username').fill('github.com/robin-demo/example')
  await expect(btn('Load activity')).toBeDisabled()
  await field('GitHub username').fill('@robin-demo')
  await field('Contribution period').selectOption('2024')
  expect(calls).toHaveLength(0)
  await btn('Load activity').click()
  const block = p.locator('.desk .ghBlock')
  await expect(block.locator('rect')).toHaveCount(366)
  expect(calls).toEqual([{ login: 'robin-demo', period: '2024' }])
  await expect(block).toContainText('547 contributions')
  await expect(block.locator('a')).toHaveAttribute('href', 'https://github.com/robin-demo')
  await btn('Mono').click()
  await p.getByRole('switch', { name: 'Longest streak' }).click()
  await expect(block).not.toContainText('Longest streak')
  await btn('Refresh activity').click()
  await expect(p.getByRole('alert')).toContainText('limiting')
  await expect(block.locator('rect')).toHaveCount(366)
  await btn('Move up').click()
  await field('Add section').selectOption({ label: 'GitHub activity' })
  await expect(block).toHaveCount(1)
  await expect(p.getByRole('status')).toHaveText('Saved on this device')
  await p.reload()
  await expect(p.locator('.desk .block').nth(1)).toHaveClass(/ghBlock/)
  await p.getByRole('button', { name: /Edit GitHub activity/ }).click()
  await context.setOffline(true)
  await expect(btn('Mono')).toHaveAttribute('aria-pressed', 'true')
  await expect(block).not.toContainText('Longest streak')
  for (const t of ['Classic', 'Modern', 'Editorial', 'Studio']) {
    await field('Template').selectOption(t)
    await expect(block.locator('svg.ghGrid')).toBeVisible()
  }
  async function printed() {
    const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs')
    const task = getDocument({ data: new Uint8Array(await p.pdf({ preferCSSPageSize: true })) })
    const page = await (await task.promise).getPage(1)
    const content = await page.getTextContent()
    const text = content.items.map((i) => ('str' in i ? i.str : '')).join(' ')
    await task.destroy()
    return text
  }
  if (browserName === 'chromium') expect(await printed()).toContain('547')
  await p.getByRole('switch', { name: 'Include in PDF' }).click()
  await expect(block).toContainText('Studio only')
  if (browserName === 'chromium') expect(await printed()).not.toContain('547')
  await btn('Export PDF').click()
  await expect(block).toHaveCount(0)
  await btn('Edit').click()
  await p.setViewportSize({ width: 320, height: 760 })
  await p.getByRole('button', { name: /Edit GitHub activity/ }).click()
  await btn('Accent').click()
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await btn('Done').click()
  await expect(block).toBeVisible()
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  expect(calls).toHaveLength(2)
})
