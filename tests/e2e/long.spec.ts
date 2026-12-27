import { test, expect } from '@playwright/test'
test('long résumé paginates without losing text or adding empty pages', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Print to PDF uses Chromium')
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs')
  await page.goto('/builder?view=import')
  const lines = [
    'Jo Rivera',
    'jo@example.com',
    'Summary',
    'Built accessible experiences for teams worldwide.',
  ]
  for (let i = 0; i < 18; i++)
    lines.push(
      'Experience',
      'Position ' + i,
      'Company ' + i,
      'Coordinated design reviews for the online catalog and developed multilingual training resources in close collaboration with local libraries. Marker' +
        i +
        'End',
    )
  lines.push('Skills', 'TypeScript, Figma')
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'long.txt', mimeType: 'text/plain', buffer: Buffer.from(lines.join('\n')) })
  await page.getByText('Create new draft').click()
  for (const template of ['Classic', 'Modern']) {
    await page.getByLabel('Template', { exact: true }).selectOption(template)
    await page.evaluate(() => document.fonts.ready)
    const pdf = getDocument({ data: new Uint8Array(await page.pdf({ preferCSSPageSize: true })) })
    const doc = await pdf.promise
    expect(doc.numPages).toBeGreaterThanOrEqual(3)
    let all = ''
    for (let i = 1; i <= doc.numPages; i++) {
      const pg = await doc.getPage(i)
      const text = (await pg.getTextContent()).items
        .map((it) => ('str' in it ? it.str : ''))
        .join('')
        .trim()
      expect(text.length).toBeGreaterThan(0)
      all += text
    }
    for (let i = 0; i < 18; i++)
      expect(all.replace(/\s/g, '').split('Marker' + i + 'End')).toHaveLength(2)
    await pdf.destroy()
  }
})
