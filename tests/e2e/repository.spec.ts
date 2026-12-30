import { test, expect } from '@playwright/test'
test('pasted project URL previews fields, preserves edits, and imports in one undo step', async ({
  page: p,
  browserName,
}) => {
  const field = (name: string) => p.getByLabel(name, { exact: true })
  const btn = (name: string) => p.getByRole('button', { name, exact: true })
  const requests: string[] = []
  await p.route('https://api.github.com/**', async (route) => {
    const req = route.request()
    requests.push(req.url())
    expect(req.headers().referer).toBeUndefined()
    if (req.url().endsWith('/missing')) return route.fulfill({ status: 404 })
    if (req.url().endsWith('/languages')) return route.fulfill({ json: { TypeScript: 120, CSS: 44 } })
    return route.fulfill({
      json: {
        private: false,
        full_name: 'robin/trail-map',
        homepage: 'https://trail.example.com/demo',
        description: 'Accessible routes on campus.',
        created_at: '2023-02-01T00:00:00Z',
        pushed_at: '2024-06-01T00:00:00Z',
      },
    })
  })
  await p.goto('/builder')
  await p.getByRole('button', { name: /Start fresh/ }).click()
  await field('Full name').fill('Robin Test')
  await field('Add section').selectOption({ label: 'Projects' })
  await field('Project name').fill('My own title')
  await btn('Import from GitHub').click()
  await field('Repository URL').fill('https://example.org/test')
  await btn('Review project').click()
  await expect(p.getByRole('alert')).toContainText('repository link')
  expect(requests).toHaveLength(0)
  await field('Repository URL').fill('github.com/robin/missing')
  await btn('Review project').click()
  await expect(p.getByRole('alert')).toContainText('unavailable')
  await field('Repository URL').evaluate((input) => {
    const data = new DataTransfer()
    data.setData('text/plain', 'https://github.com/robin/trail-map.git?tab=readme')
    const paste = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(paste, 'clipboardData', { value: data })
    input.dispatchEvent(paste)
  })
  await expect(btn('Fill project')).toBeVisible()
  await expect(field('Import Project name')).not.toBeChecked()
  await expect(field('Details')).toHaveValue('')
  await expect(p.locator('.desk .paper')).not.toContainText('Accessible routes')
  await btn('Fill project').click()
  await expect(field('Project name')).toHaveValue('My own title')
  await expect(field('Link')).toHaveValue('https://github.com/robin/trail-map')
  await expect(field('Live site')).toHaveValue('https://trail.example.com/demo')
  await expect(field('Details')).toHaveValue('Accessible routes on campus.\nLanguages: TypeScript, CSS')
  await expect(field('Start year')).toHaveValue('2023')
  await expect(field('End month')).toHaveValue('6')
  await btn('Undo').click()
  await expect(field('Details')).toHaveValue('')
  await expect(field('Link')).toHaveValue('')
  await expect(field('Live site')).toHaveValue('')
  await btn('Redo').click()
  await expect(p.getByRole('status')).toHaveText('Saved on this device')
  await p.reload()
  await expect(p.locator('.desk .paper')).toContainText('Accessible routes')
  const site = 'https://trail.example.com/demo'
  const source = 'https://github.com/robin/trail-map'
  for (const design of ['Classic', 'Modern', 'Studio', 'Editorial']) {
    await field('Template').selectOption(design)
    const entry = p.locator('.desk .block').filter({ hasText: 'My own title' })
    await expect(entry.locator('.job + .subtitle')).toHaveText(site)
    await expect(entry.locator('.subtitle a')).toHaveAttribute('href', site)
    await expect(entry.locator('.prose + .projectSource a')).toHaveAttribute('href', source)
    if (browserName === 'chromium') {
      const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs')
      const task = getDocument({ data: new Uint8Array(await p.pdf({ preferCSSPageSize: true })) })
      const sheet = await (await task.promise).getPage(1)
      const text = (await sheet.getTextContent()).items.map((i) => ('str' in i ? i.str : '')).join('')
      const urls = (await sheet.getAnnotations()).map((a) => a.url)
      for (const url of [site, source]) {
        expect(text.split(url)).toHaveLength(2)
        expect(urls).toContain(url)
      }
      await task.destroy()
    }
  }
  expect(requests).toHaveLength(3)
  await p.setViewportSize({ width: 320, height: 780 })
  await p.getByRole('button', { name: /Edit Projects/ }).click({ position: { x: 8, y: 8 } })
  await btn('Import from GitHub').click()
  await expect(btn('Fill project')).toBeDisabled()
  await field('Import Project name').check()
  await btn('Fill project').click()
  await expect(field('Project name')).toHaveValue('Trail Map')
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})
