import { test, expect, type Page } from '@playwright/test'
import { PDFDocument } from 'pdf-lib'
const start = async (p: Page) => {
  await p.goto('/builder')
  await p.getByRole('button', { name: /Start fresh/ }).click()
  if ((p.viewportSize()?.width ?? 1024) <= 780)
    await p.getByRole('button', { name: /Edit Profile/ }).click()
  await p.getByLabel('Full name', { exact: true }).fill('Robin Test')
}
const saved = async (p: Page) => expect(p.getByRole('status')).toHaveText('Saved on this device')
const add = async (p: Page, label: string) =>
  p.getByLabel('Add section', { exact: true }).selectOption({ label })
test('landing, gallery and empty template', async ({ page: p }) => {
  await p.goto('/')
  await p.getByText('Templates', { exact: true }).click()
  await p.getByRole('button', { name: /Use Modern/ }).click()
  await expect(p.getByLabel('Template', { exact: true })).toHaveValue('Modern')
  await expect(p.locator('.desk')).not.toContainText('Maya Chen')
})
test('undo, redo, move, remove, recover and switch designs', async ({ page: p }) => {
  await start(p)
  await add(p, 'Experience')
  const role = p.getByLabel('Job title')
  await role.fill('Designer')
  await role.blur()
  await role.fill('Lead Designer')
  await p.getByLabel('Undo').click()
  await expect(role).toHaveValue('Designer')
  await p.getByLabel('Redo').click()
  await expect(role).toHaveValue('Lead Designer')
  await add(p, 'Experience')
  await role.fill('Illustrator')
  await p.getByLabel('Move up').click()
  await expect(p.locator('.desk .job b')).toHaveText(['Robin Test', 'Illustrator', 'Lead Designer'])
  await p.getByText('Remove').click()
  await p.getByLabel('Undo').click()
  await p.getByLabel('Template', { exact: true }).selectOption('Modern')
  await saved(p)
  await p.reload()
  await expect(p.locator('.desk .job b')).toHaveText(['Robin Test', 'Illustrator', 'Lead Designer'])
  await expect(p.locator('.desk .paper.Modern')).toHaveCount(1)
  await expect(p.locator('body')).not.toContainText('Alex Morgan')
})
for (const width of [320, 390])
  test('mobile canvas ' + width, async ({ page: p }) => {
    await p.setViewportSize({ width, height: 810 })
    await start(p)

    await p.getByLabel('Professional title').fill('Engineer')
    await p.getByRole('button', { name: 'Done' }).click()
    await add(p, 'Education')
    await p.getByLabel('Degree').fill('BSc')
    await p.getByLabel('Start year').selectOption('2023')
    await p.getByLabel('Start month').selectOption('1')
    await p.getByLabel('End year').selectOption('2025')
    await p.getByLabel('End month').selectOption('3')
    await expect(p.locator('.desk')).toContainText('2 years 2 months')
    await p.getByRole('button', { name: 'Done' }).click()
    await expect(p.getByText('Export PDF')).toBeInViewport()
    await expect(p.locator('.desk')).toContainText('Engineer')
    expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  })
test('local TXT, DOCX, PDF, mixed pages and scan recovery', async ({ page: p }) => {
  const outside: string[] = []
  p.on('request', (r) => {
    if (!r.url().startsWith('http://127.0.0.1:4183/') && !r.url().startsWith('blob:'))
      outside.push(r.url())
  })
  await p.goto('/builder?view=import')
  const file = p.locator('input[type=file]'),
    text = p.getByLabel('Extracted text')
  await file.setInputFiles({
    name: 'test.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Robin Test\nSkills\nTypography'),
  })
  await expect(text).toHaveValue(/Typography/)
  await file.setInputFiles('tests/fixtures/sample.docx')
  await expect(text).toHaveValue(/Illustrator/)
  const doc = await PDFDocument.create()
  doc.addPage()
  const pdf = async () =>
    file.setInputFiles({
      name: 'sample.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(await doc.save()),
    })
  await pdf()
  await expect(p.getByRole('alert')).toContainText('pages 1')
  await expect(p.getByText('Create new draft')).toBeDisabled()
  doc.addPage().drawText('Casey Test')
  await pdf()
  await expect(text).toHaveValue(/Casey Test/)
  await expect(p.getByRole('alert')).toContainText('pages 1')
  doc.removePage(0)
  await pdf()
  await expect(p.getByRole('alert')).toHaveCount(0)
  await text.fill('Casey Test\nExperience\nDeveloper')
  await p.getByText('Create new draft').click()
  await expect(p.locator('.desk')).toContainText('Developer')
  expect(outside).toEqual([])
})
test('two tabs keep the newer record intact', async ({ page: p, context }) => {
  await start(p)
  await saved(p)
  const other = await context.newPage()
  await other.goto(p.url())
  await expect(other.getByLabel('Full name', { exact: true })).toHaveValue('Robin Test')
  await p.getByLabel('Full name', { exact: true }).fill('Newer')
  await saved(p)
  await other.getByLabel('Full name', { exact: true }).fill('Older')
  await other.getByText('Save a copy').click()
  await saved(other)
  await p.reload()
  await expect(p.getByLabel('Full name', { exact: true })).toHaveValue('Newer')
})
test('print after reload includes each field exactly once', async ({ page: p, browserName }) => {
  test.skip(browserName !== 'chromium', 'Browser PDF automation uses Chromium')
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs')
  await start(p)
  await p.getByRole('button', { name: 'Switch to dark mode' }).click()
  await p.getByLabel('Website').fill('folio.example')
  await p.getByLabel('GitHub', { exact: true }).fill('@robin-test')
  await p.getByLabel('LinkedIn', { exact: true }).fill('linkedin.com/in/robin-test')
  await p.getByLabel('Professional title').fill('Art Director')
  await add(p, 'Experience')
  await p.getByLabel('Job title').fill('Design Lead')
  await p.getByLabel('Company').fill('Studio One')
  await p.getByLabel('Start year').selectOption('2023')
  await p.getByLabel('End year').selectOption('2025')
  await add(p, 'Education')
  await p.getByLabel('Degree').fill('BFA')
  await p.getByRole('button', { name: 'Reorder sections' }).click()
  await p.getByRole('button', { name: 'Move Education up' }).click()
  await p.getByRole('dialog').getByText('Done').click()
  await saved(p)
  await p.reload()
  await expect(p.locator('.desk')).toContainText('Design Lead')
  for (const layout of ['Modern', 'Classic']) {
    await p.getByLabel('Template', { exact: true }).selectOption(layout)
    await saved(p)
    await p.reload()
    await expect(p.locator('.desk .' + layout)).toBeVisible()
    await p.evaluate(() => document.fonts.ready)
    const task = getDocument({ data: new Uint8Array(await p.pdf({ preferCSSPageSize: true })) })
    const doc = await task.promise
    expect(doc.numPages).toBe(1)
    const urls = (await (await doc.getPage(1)).getAnnotations()).map((a) => a.url)
    expect(urls).toEqual(
      expect.arrayContaining(['https://github.com/robin-test', 'https://linkedin.com/in/robin-test']),
    )
    const text = (await (await doc.getPage(1)).getTextContent()).items
      .map((t) => ('str' in t ? t.str : ''))
      .join('')
      .replace(/\s/g, '')
    expect(text).toMatch(/BFA.*DesignLead/)
    for (const field of [
      'RobinTest',
      'folio.example',
      'ArtDirector',
      'DesignLead',
      'StudioOne',
      '2years',
    ])
      expect(text.split(field)).toHaveLength(2)
    expect(text).not.toMatch(/MayaChen|AlexMorgan|ExportPDF|Savedonthisdevice/)
    await task.destroy()
  }
})
test('storage failure keeps the draft editable', async ({ page: p }) => {
  await p.addInitScript(() =>
    Object.defineProperty(window, 'indexedDB', {
      get() {
        throw Error('Unavailable')
      },
    }),
  )
  await start(p)
  await expect(p.getByRole('status')).toContainText('Save failed')
  await expect(p.getByText('Export PDF')).toBeEnabled()
  await expect(p.locator('.desk')).toContainText('Robin Test')
})
test('removing a draft requires confirmation', async ({ page: p }) => {
  await start(p)
  await saved(p)
  await p.getByText('Drafts', { exact: true }).click()
  const remove = p.getByRole('button', { name: /Delete Untitled/ })
  p.once('dialog', (dialog) => dialog.dismiss())
  await remove.click()
  await expect(remove).toBeVisible()
  p.once('dialog', (dialog) => dialog.accept())
  await remove.click()
  await expect(remove).toHaveCount(0)
})

test('canceling a broken import leaves the previous draft intact', async ({ page: p }) => {
  await start(p)
  await saved(p)
  await p.goto('/builder?view=import')
  const upload = p.locator('input[type=file]')
  await upload.setInputFiles({
    name: 'broken.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('not a pdf'),
  })
  await expect(p.getByRole('alert')).toContainText('Could not read')
  const doc = await PDFDocument.create()
  const pg = doc.addPage()
  pg.drawText('First column', { x: 52, y: 650 })
  pg.drawText('Second column', { x: 360, y: 650 })
  await upload.setInputFiles({
    name: 'columns.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from(await doc.save()),
  })
  const text = p.getByLabel('Extracted text')
  await expect(text).toHaveValue(/First column/)
  await expect(text).toHaveValue(/Second column/)
  await p.getByRole('link', { name: 'All drafts' }).click()
  await expect(p.locator('.drafts a')).toHaveCount(1)
  await p.locator('.drafts a').click()
  await expect(p.getByLabel('Full name', { exact: true })).toHaveValue('Robin Test')
})
test('validates options and date ranges and keeps social links clickable', async ({ page: p }) => {
  await start(p)
  const github = p.getByLabel('GitHub', { exact: true })
  await github.fill('example.org/robin')
  await expect(p.getByText('Export PDF')).toBeDisabled()
  await expect(p.locator('.desk a')).toHaveCount(0)
  await add(p, 'Experience')
  await p.getByText('Fix Profile', { exact: false }).click()
  await expect(github).toBeFocused()
  await github.fill('robin-test')
  const link = p.locator('.desk').getByRole('link', { name: 'GitHub profile' })
  await expect(link).toHaveAttribute('href', 'https://github.com/robin-test')
  await link.click({ trial: true })
  await p.getByRole('button', { name: /Edit Experience/ }).click()
  const type = p.getByRole('combobox', { name: 'Employment type' })
  await expect(type.locator('option', { hasText: 'no-time' })).toHaveCount(0)
  await type.selectOption('Full-time')
  await p.getByLabel('Start year').selectOption('2023')
  await p.getByLabel('End year').selectOption('2022')
  await expect(p.getByText('The end date must be on or after the start date.')).toBeVisible()
  await expect(p.getByText('Export PDF')).toBeDisabled()
  await p.getByLabel('End year').selectOption('2025')
  await expect(p.locator('.desk')).toContainText('2 years')
  await expect(p.getByText('Export PDF')).toBeEnabled()
  await p.getByLabel('Ongoing').check()
  await expect(p.locator('.desk')).toContainText('Present')
  await saved(p)
  await p.reload()
  await expect(p.locator('.desk')).toContainText('Full-time')
})
test('mobile section order supports undo, redo and reload', async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 740 })
  await start(p)
  await p.getByRole('button', { name: 'Done' }).click()
  for (const kind of ['Experience', 'Experience', 'Education']) {
    await add(p, kind)
    await p.getByRole('button', { name: 'Done' }).click()
  }
  await p.getByRole('button', { name: 'Reorder sections' }).click()
  const dialog = p.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Move Experience down' }).click()
  await expect(dialog.locator('li')).toHaveText(['Profile', 'Education', 'Experience (2)'])
  await dialog.getByText('Done').click()
  const headings = p.locator('.desk .category')
  await p.getByLabel('Undo').click()
  await expect(headings).toHaveText(['Experience', 'Education'])
  await p.getByLabel('Redo').click()
  await expect(headings).toHaveText(['Education', 'Experience'])
  await saved(p)
  await p.reload()
  await expect(headings).toHaveText(['Education', 'Experience'])
})
test('Coach previews edits locally, accepts the chosen wording and supports undo', async ({
  page: p,
}) => {
  await start(p)
  await add(p, 'Experience')
  const field = p.getByLabel('Highlights', { exact: true })
  const original = 'Was responsible for managing 3 workshops.'
  await field.fill(original)
  await expect(field).toHaveValue(original)
  await p.getByRole('button', { name: 'Coach', exact: true }).click()
  await p.getByRole('button', { name: 'Next', exact: true }).click()
  await p.getByRole('button', { name: 'Skip', exact: true }).click()
  await p.getByText('Suggest wording', { exact: true }).click()
  const wording = p.getByLabel('Suggested wording')
  await expect(wording).toHaveValue('Managed 3 workshops.')
  await wording.fill('Managed 3 design workshops.')
  await expect(p.locator('.desk .paper')).toContainText(original)
  await p.getByRole('button', { name: 'Fit', exact: true }).click()
  await p.getByRole('button', { name: 'Coach', exact: true }).click()
  await expect(wording).toHaveValue('Managed 3 design workshops.')
  await p.getByText('Use suggestion').click()
  await expect(field).toHaveValue('Managed 3 design workshops.')
  await p.getByLabel('Undo').click()
  await expect(field).toHaveValue(original)
  await p.getByLabel('Redo').click()
  await saved(p)
  await p.reload()
  await expect(p.locator('.desk .paper')).toContainText('Managed 3 design workshops.')
})
test('mobile Studio opens Coach and saves compact layout with undo', async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 700 })
  await start(p)
  await p.getByRole('button', { name: 'Coach', exact: true }).click()
  await p.getByRole('textbox', { name: 'What role are you targeting?' }).fill('Designer')
  await p.getByText('Next', { exact: true }).click()
  await p.getByRole('textbox', { name: 'What’s your specialty?' }).fill('Accessible interfaces')
  await p.getByText('Suggest wording').click()
  await expect(p.getByLabel('Suggested wording')).toHaveValue('Designer · Accessible interfaces')
  await p.getByText('Use suggestion').click()
  await p.getByRole('button', { name: 'Done' }).click()
  await p.getByRole('button', { name: 'Fit to page' }).click()
  await expect(p.getByText('Fits on one page.')).toBeVisible()
  await p.getByText('Use compact spacing').click()
  await p.getByLabel('Undo').click()
  await expect(p.getByText('Use compact spacing')).toBeVisible()
  await p.getByLabel('Redo').click()
  await expect(p.getByText('Restore spacing')).toBeVisible()
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await saved(p)
  await p.reload()
  await expect(p.locator('.desk .paper.compact')).toContainText('Designer')
})
test('Fit measures a real A4 overflow and preserves every line in both PDF designs', async ({
  page: p,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'PDF automation uses Chromium')
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs')
  await start(p)
  await add(p, 'Skills')
  const skills = Array.from({ length: 46 }, (_, i) => 'Skill' + (100 + i))
  await p.locator('[data-field="Skills"] textarea').fill(skills.join('\n'))
  await p.getByRole('button', { name: 'Fit', exact: true }).click()
  await p.evaluate(() => document.fonts.ready)
  for (const layout of ['Classic', 'Modern']) {
    await p.getByLabel('Template', { exact: true }).selectOption(layout)
    await expect(p.getByText('Fit to one page')).toBeVisible()
    const pdf = async () =>
      getDocument({ data: new Uint8Array(await p.pdf({ preferCSSPageSize: true })) })
    const before = await pdf()
    expect((await before.promise).numPages).toBeGreaterThan(1)
    await before.destroy()
    await p.getByText('Fit to one page').click()
    await expect(p.getByText('Fits on one page.')).toBeVisible()
    const after = await pdf()
    const doc = await after.promise
    expect(doc.numPages).toBe(1)
    const text = (await (await doc.getPage(1)).getTextContent()).items
      .map((t) => ('str' in t ? t.str : ''))
      .join('')
      .replace(/\s/g, '')
    for (const skill of skills) expect(text.split(skill)).toHaveLength(2)
    await after.destroy()
    await p.getByText('Restore spacing').click()
  }
})
test('Coach turns website answers into an editable bullet and preserves surrounding lines', async ({
  page: p,
  browserName,
}) => {
  await start(p)
  await add(p, 'Projects')
  const details = p.getByLabel('Details', { exact: true })
  const original = 'First line\n• I made a website for my college coding club.\nLast line'
  await details.fill(original)
  const button = (name: string) => p.getByRole('button', { name, exact: true })
  await button('Coach').click()
  await p.getByLabel('Line to improve').selectOption('1')
  await button('Next').click()
  await p.getByLabel('Which technologies did you use?').fill('React, TypeScript')
  await button('Next').click()
  await p.getByLabel('Who used it?').fill('200+ club members')
  await button('Next').click()
  await p.getByLabel('What changed for those users?').fill('Members could register online')
  await button('Suggest wording').click()
  const draft = p.getByLabel('Suggested wording')
  const action = 'Built the college coding club’s website using React and TypeScript'
  await expect(draft).toHaveValue(
    action + ', reaching 200+ club members. Members could register online.',
  )
  await expect(p.locator('.desk .paper')).not.toContainText('200+')
  await button('Result first').click()
  await expect(draft).toHaveValue(
    'Members could register online. ' + action + ', reaching 200+ club members.',
  )
  await button('Edit answers').click()
  await button('Next').click()
  await expect(p.getByLabel('Which technologies did you use?')).toHaveValue('React, TypeScript')
  await button('Next').click()
  await p.getByLabel('Who used it?').fill('150 members')
  await button('Next').click()
  await button('Suggest wording').click()
  await button('Use suggestion').click()
  await expect(details).toHaveValue(
    'First line\n• ' + action + ', reaching 150 members. Members could register online.\nLast line',
  )
  await saved(p)
  await p.reload()
  for (const layout of ['Classic', 'Modern']) {
    await p.getByLabel('Template', { exact: true }).selectOption(layout)
    await expect(p.locator('.desk .paper')).toContainText('150 members')
    if (browserName === 'chromium') {
      const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs')
      const task = getDocument({ data: new Uint8Array(await p.pdf()) })
      const doc = await task.promise
      const text = (await (await doc.getPage(1)).getTextContent()).items
        .map((t) => ('str' in t ? t.str : ''))
        .join('')
        .replace(/\s/g, '')
      expect(text).toContain('150members')
      expect(text).not.toMatch(/200\+|Writingcoach|Whousedit/)
      await task.destroy()
    }
  }
})
test('the smiley switches themes across the static home, drafts and Studio without editing the résumé', async ({
  page: p,
}) => {
  await p.goto('/')
  const header = p.locator('header')
  const toggle = (theme: string) => header.getByRole('button', { name: 'Switch to ' + theme + ' mode' })
  await toggle('dark').press('Enter')
  await expect(toggle('light')).toBeVisible()
  await expect(p.locator('footer .moonLogo').first()).toBeVisible()
  await p.getByText('Templates', { exact: true }).click()
  await expect(toggle('light')).toBeVisible()
  await p.getByRole('button', { name: /Use Modern/ }).click()
  await p.getByLabel('Full name', { exact: true }).fill('Robin Test')
  await saved(p)
  await p.reload()
  await expect(toggle('light')).toBeVisible()
  await expect(p.locator('.desk .paper')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await expect(p.locator('.panel')).toHaveCSS('background-color', 'rgb(37, 37, 34)')
  await p.setViewportSize({ width: 320, height: 740 })
  await toggle('light').click()
  await expect(toggle('dark')).toBeVisible()
  await expect(p.locator('.desk .paper')).toContainText('Robin Test')
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await p.goto('/')
  await expect(toggle('dark')).toBeVisible()
})
