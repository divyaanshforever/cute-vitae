import { test, expect } from '@playwright/test'

test('tailor reviews, undoes and saves only selected changes to a version', async ({
  page: p,
  browserName,
}) => {
  const btn = (name: string) => p.getByRole('button', { name, exact: true })
  const field = (name: string) => p.getByRole('textbox', { name, exact: true })
  await p.goto('/builder')
  await p.getByRole('button', { name: /Start fresh/ }).click()
  await field('Full name').fill('Robin Test')
  await p.getByLabel('Add section', { exact: true }).selectOption({ label: 'Projects' })
  await field('Project name').fill('Campus map')
  const before = 'Interviewed students.\nBuilt a map with React.'
  await field('Details').fill(before)
  await btn('Versions').click()
  await btn('New version').click()
  await btn('Add job description').click()
  await field('Job description').fill(
    'Developer at Orbit\nPreferred: Docker\nRequired: React and TypeScript',
  )
  await btn('Analyze listing').click()
  await btn('Create & edit').click()
  await btn('Versions').click()
  await btn('Tailor').click()
  await expect(p.locator('.listingQuote')).toContainText('React and TypeScript')
  await expect(field('Proposed description')).toHaveValue(
    'Built a map with React.\nInterviewed students.',
  )
  await btn('Keep change').click()
  await btn('Undo').click()
  await expect(btn('Review changes (0)')).toBeDisabled()
  await btn('Keep change').click()
  await p.setViewportSize({ width: 320, height: 760 })
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  const after = 'Built a map with React and TypeScript.\nInterviewed students.'
  await field('Proposed description').fill(after)
  await btn('Keep change').click()
  await btn('Skip').click()
  await btn('Review changes (1)').click()
  await expect(p.locator('.vDiff')).toContainText('Interviewed students.')
  await expect(p.locator('.vDiff')).not.toContainText('Docker')
  await btn('Save version').click()
  await expect(p.getByRole('status')).toContainText('master is unchanged')
  await p.reload()
  await p.setViewportSize({ width: 1100, height: 800 })
  await p.getByRole('link', { name: 'Edit version' }).click()
  await p.getByRole('button', { name: /Edit Projects/ }).click()
  await expect(field('Details')).toHaveValue(after)
  for (const t of ['Modern', 'Classic']) {
    await p.getByLabel('Template', { exact: true }).selectOption(t)
    await expect(p.getByRole('status')).toHaveText('Saved on this device')
    if (browserName === 'chromium') {
      const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs')
      const task = getDocument({ data: new Uint8Array(await p.pdf()) })
      const pdf = await task.promise
      const text = (await (await pdf.getPage(1)).getTextContent()).items
        .map((i) => ('str' in i ? i.str : ''))
        .join('')
        .replace(/\s/g, '')
      expect(text).toContain('ReactandTypeScript')
      expect(text).not.toMatch(/Orbit|Docker|Keepchange/)
      await task.destroy()
    }
  }
  await btn('Versions').click()
  await p.getByText('Edit master').click()
  await p.getByRole('button', { name: /Edit Projects/ }).click()
  await expect(field('Details')).toHaveValue(before)
})
