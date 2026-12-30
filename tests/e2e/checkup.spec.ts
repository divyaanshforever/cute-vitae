import { test, expect } from '@playwright/test'

test('Checkup targets fields and Coach lines, with undoable punctuation', async ({ page: p }) => {
  const button = (name: string) => p.getByRole('button', { name, exact: true })
  await p.goto('/builder')
  await p.getByRole('button', { name: /Start fresh/ }).click()
  await p.getByLabel('Full name', { exact: true }).fill('Robin Test')
  const email = p.getByLabel('Email', { exact: true })
  await email.fill('robin@example')
  await p.getByLabel('Add section', { exact: true }).selectOption({ label: 'Projects' })
  await p.getByLabel('Project name', { exact: true }).fill('Map')
  await p
    .getByLabel('Details', { exact: true })
    .fill('Built 3 maps.\n• Worked on a website.\nTested 4 routes')
  await button('Checkup').click()
  await expect(button('Export PDF')).toBeDisabled()
  await p.locator('.checkPin.invalidPin').click()
  await expect(email).toBeFocused()
  await email.fill('robin@example.com')
  await button('Back to Checkup').click()
  await button('Add period').click()
  const paper = p.locator('.desk .paper')
  await expect(paper).toContainText('Tested 4 routes.')
  await button('Undo').click()
  await expect(button('Add period')).toBeVisible()
  await button('Redo').click()
  await button('Open Coach').click()
  await expect(p.getByLabel('Line to improve')).toHaveValue('1')
  await button('Built').click()
  await expect(p.getByLabel('What did you build or deliver?')).toHaveValue('Built a website.')
  await p
    .getByLabel('What did you build or deliver?')
    .fill('I made a website for my college coding club.')
  await button('Next').click()
  await p.getByLabel('Which technologies did you use?').fill('React')
  await button('Next').click()
  await p.getByLabel('Who used it?').fill('150 members')
  await button('Next').click()
  await button('Suggest wording').click()
  await button('Use suggestion').click()
  await expect(button('Review PDF')).toBeVisible()
  for (const line of ['Built 3 maps.', 'React', 'Tested 4 routes.'])
    await expect(paper).toContainText(line)
  await expect(p.locator('.checkPin')).toHaveCount(0)
})

test('mobile Checkup allows optional suggestions through PDF review', async ({
  page: p,
  browserName,
}) => {
  const button = (name: string) => p.getByRole('button', { name, exact: true })
  await p.setViewportSize({ width: 320, height: 740 })
  await p.goto('/builder')
  await p.getByRole('button', { name: /Start fresh/ }).click()
  await p.getByRole('button', { name: /Edit Profile/ }).click()
  await p.getByLabel('Full name', { exact: true }).fill('Robin Test')
  await button('Done').click()
  await button('Checkup').click()
  await button('Dismiss').click()
  await button('Restore dismissed (1)').click()
  await expect(button('Dismiss')).toBeVisible()
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await button('Review PDF').click()
  await expect(p.locator('.checkPin')).toHaveCount(0)
  await expect(p.locator('.desk .paper')).toBeVisible()
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await p.evaluate(() => {
    window.print = () => {
      document.body.dataset.printed = 'yes'
    }
  })
  await button('Print / Save PDF').click()
  await expect(p.locator('body')).toHaveAttribute('data-printed', 'yes')
  if (browserName === 'chromium') {
    const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs')
    const task = getDocument({ data: new Uint8Array(await p.pdf()) })
    const pdf = await task.promise
    const content = await (await pdf.getPage(1)).getTextContent()
    expect(
      content.items
        .map((i) => ('str' in i ? i.str : ''))
        .join('')
        .trim(),
    ).toBe('Robin Test')
    await task.destroy()
  }
})

test('a requirement without evidence opens matches for the application version', async ({ page: p }) => {
  const button = (name: string) => p.getByRole('button', { name, exact: true })
  await p.goto('/builder')
  await p.getByRole('button', { name: /Start fresh/ }).click()
  await p.getByLabel('Full name', { exact: true }).fill('Robin Test')
  await button('Versions').click()
  await button('New version').click()
  await button('Add job description').click()
  await p
    .getByRole('textbox', { name: 'Job description', exact: true })
    .fill('Engineer at Orbit\nRequired: TypeScript')
  await button('Analyze listing').click()
  await button('Create & edit').click()
  await button('Checkup').click()
  await expect(p.locator('.checkup')).toContainText('TypeScript')
  await button('Skill matches').click()
  await expect(p.locator('.matchRow').first()).toContainText('TypeScript')
})
