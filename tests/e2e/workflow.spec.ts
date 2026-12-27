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
    await p.getByText('Done').click()
    await add(p, 'Education')
    await p.getByLabel('Degree').fill('BSc')
    await p.getByText('Done').click()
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
  await p.getByLabel('Website').fill('folio.example')
  await p.getByLabel('Professional title').fill('Art Director')
  await add(p, 'Experience')
  await p.getByLabel('Job title').fill('Design Lead')
  await p.getByLabel('Company').fill('Studio One')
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
    const text = (await (await doc.getPage(1)).getTextContent()).items
      .map((t) => ('str' in t ? t.str : ''))
      .join('')
      .replace(/\s/g, '')
    for (const field of ['RobinTest', 'folio.example', 'ArtDirector', 'DesignLead', 'StudioOne'])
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
