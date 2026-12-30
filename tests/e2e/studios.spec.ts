import { test, expect, type Page } from '@playwright/test'
async function printed(p: Page) {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs')
  const task = getDocument({ data: new Uint8Array(await p.pdf({ preferCSSPageSize: true })) })
  const pdf = await task.promise
  expect(pdf.numPages).toBe(1)
  const content = await (await pdf.getPage(1)).getTextContent()
  const text = content.items.map((i) => ('str' in i ? i.str : '')).join(' ')
  await task.destroy()
  return text
}
test('template and letter persist independently and print only the selected document', async ({
  page: p,
  browserName,
}) => {
  const btn = (name: string) => p.getByRole('button', { name, exact: true })
  const field = (name: string) => p.getByLabel(name, { exact: true })
  await p.goto('/builder?view=templates')
  await p.getByRole('button', { name: /Use Editorial/ }).click()
  await field('Full name').fill('Robin Test')
  await field('Add section').selectOption({ label: 'Projects' })
  await field('Project name').fill('Project Atlas')
  await field('Details').fill('Built a campus map.')
  await btn('Design').click()
  await field('Typeface').selectOption('Serif')
  await field('Text size').selectOption('Large')
  await field('Line spacing').selectOption('Compact')
  await btn('Studio').click()
  await btn('Undo').click()
  await expect(field('Template')).toHaveValue('Editorial')
  await btn('Redo').click()
  await btn('Cover letter').click()
  await expect(btn('Export PDF')).toBeDisabled()
  await field('Company').fill('Orbit')
  await field('Opening').fill('Letter only.')
  await p.getByLabel(/Use a résumé example/).selectOption('0')
  await expect(field('Your story')).toHaveValue('Built a campus map.')
  await expect(p.getByRole('status')).toHaveText('Saved on this device')
  await p.reload()
  await expect(p.locator('.desk .paper.Studio.compact')).toHaveAttribute('data-font', 'Serif')
  await expect(p.locator('.desk .paper')).toHaveAttribute('data-size', 'Large')
  for (const t of ['Studio', 'Editorial']) {
    await field('Template').selectOption(t)
    await expect(p.locator('.desk .paper')).not.toContainText('Letter only.')
    if (browserName === 'chromium') {
      const resume = await printed(p)
      expect(resume).toContain('Project Atlas')
      expect(resume).not.toContain('Letter only.')
    }
    await btn('Cover letter').click()
    await expect(field('Company')).toHaveValue('Orbit')
    await expect(field('Opening')).toHaveValue('Letter only.')
    await btn('Preview letter').click()
    await expect(p.locator('.desk .paper.' + t)).toContainText('Built a campus map.')
    await expect(p.locator('.desk .paper')).not.toContainText('Project Atlas')
    if (browserName === 'chromium') {
      const letter = await printed(p)
      expect(letter).toContain('Letter only.')
      expect(letter).not.toContain('Project Atlas')
    }
    await btn('Edit').click()
    await btn('Back to résumé').click()
  }
})
test('mobile design and cover letter editing at 320px', async ({ page: p }) => {
  const btn = (name: string) => p.getByRole('button', { name, exact: true })
  const fits = async () => expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await p.setViewportSize({ width: 320, height: 760 })
  await p.goto('/builder')
  await p.getByRole('button', { name: /Start fresh/ }).click()
  await btn('Design').click()
  await btn('Editorial').click()
  await fits()
  await btn('Done').click()
  await btn('Cover letter').click()
  await p.getByLabel('Your story', { exact: true }).fill('I organized a workshop.')
  await fits()
  await btn('Preview letter').click()
  await expect(p.locator('.desk .paper.Editorial')).toContainText('I organized a workshop.')
  await fits()
  await btn('Edit').click()
  await expect(p.getByLabel('Your story', { exact: true })).toBeVisible()
})
