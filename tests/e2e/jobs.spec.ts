import { test, expect } from '@playwright/test'
test('review job details offline, retain corrections, remove them and keep both PDFs clean', async ({
  page: p,
  browserName,
  context,
}) => {
  const btn = (name: string) => p.getByRole('button', { name, exact: true })
  const field = (name: string) => p.getByRole('textbox', { name, exact: true })
  await p.goto('/builder')
  await p.getByRole('button', { name: /Start fresh/ }).click()
  await field('Full name').fill('Robin Test')
  await btn('Versions').click()
  await btn('New version').click()
  await btn('Add job description').click()
  await expect(btn('Analyze listing')).toBeDisabled()
  await context.setOffline(true)
  const listing =
    'Product Designer at Orbit\nLocation: Remote\nResponsibilities: Create prototypes.\nRequirements: Figma\nBonus: ZephyrSkill'
  await field('Job description').fill(listing)
  await expect(btn('Create & edit')).toBeDisabled()
  await btn('Analyze listing').click()
  await expect(field('Role')).toHaveValue('Product Designer')
  await expect(field('Company')).toHaveValue('Orbit')
  await expect(field('Skills mentioned')).toHaveValue('Prototyping, Figma')
  await expect(field('Nice to have')).toHaveValue('ZephyrSkill')
  await field('Requirements').fill('Figma and design reviews')
  await context.setOffline(false)
  await btn('Create & edit').click()
  for (const template of ['Modern', 'Classic']) {
    await p.getByRole('combobox', { name: 'Template', exact: true }).selectOption(template)
    await expect(p.getByRole('status')).toHaveText('Saved on this device')
    await expect(p.locator('.desk .paper')).not.toContainText('ZephyrSkill')
    if (browserName === 'chromium') {
      const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs')
      const task = getDocument({ data: new Uint8Array(await p.pdf()) })
      const pdf = await task.promise
      const text = (await (await pdf.getPage(1)).getTextContent()).items
        .map((i) => ('str' in i ? i.str : ''))
        .join('')
        .replace(/\s/g, '')
      expect(text).toContain('RobinTest')
      expect(text).not.toMatch(/Figma|ZephyrSkill|Orbit/)
      await task.destroy()
    }
  }
  await btn('Versions').click()
  await btn('View job description').click()
  await expect(field('Job description')).toHaveValue(listing)
  await expect(field('Requirements')).toHaveValue('Figma and design reviews')
  await field('Job description').fill('Required: SQL')
  await expect(btn('Save changes')).toBeDisabled()
  await btn('Update breakdown').click()
  await expect(field('Requirements')).toHaveValue('SQL')
  await btn('Cancel').click()
  await btn('View job description').click()
  await expect(field('Job description')).toHaveValue(listing)
  p.once('dialog', (d) => d.accept())
  await btn('Remove listing').click()
  await btn('Save changes').click()
  // Wait for the database transaction to finish and the dashboard to replace the form.
  await expect(p.getByRole('article').getByRole('button', { name: 'Add job description' })).toBeVisible()
  await p.reload()
  await expect(btn('Add job description')).toBeVisible()
})
test('attach a listing to an existing version on mobile without replacing manual fields', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 320, height: 740 })
  const btn = (name: string) => p.getByRole('button', { name, exact: true })
  await p.goto('/builder')
  await p.getByRole('button', { name: /Start fresh/ }).click()
  await btn('Versions').click()
  await btn('New version').click()
  await p.getByLabel('Company').fill('Manual')
  await btn('Create & edit').click()
  await btn('Versions').click()
  await btn('Add job description').click()
  await p.getByLabel('Job description', { exact: true }).fill('Designer at Orbit\nSkills: Figma')
  await btn('Analyze listing').click()
  await expect(p.getByLabel('Company')).toHaveValue('Manual')
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await btn('Save changes').click()
  await expect(btn('View job description')).toBeVisible()
  await p.reload()
  await btn('View job description').click()
  await expect(p.getByLabel('Role')).toHaveValue('Designer')
})
