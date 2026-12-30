import { test, expect } from '@playwright/test'

test('reserve a photo space, upload a crop, persist, undo and print', async ({
  page: p,
  browserName,
}) => {
  const button = (name: string) => p.getByRole('button', { name, exact: true })
  await p.goto('/builder')
  await p.getByRole('button', { name: /Start fresh/ }).click()
  await p.getByLabel('Full name', { exact: true }).fill('Robin Test')
  const toggle = p.getByRole('switch', { name: 'Passport photo' })
  const slot = p.locator('.desk .passportSlot')
  await expect(toggle).not.toBeChecked()
  await toggle.click()
  await expect(slot).toHaveAccessibleName('Blank photo space')
  for (const template of ['Modern', 'Editorial', 'Studio', 'Classic']) {
    await p.getByLabel('Template', { exact: true }).selectOption(template)
    const size = await p.locator('.printOnly .passportSlot').evaluate((el) => {
      const sheet = el.closest<HTMLElement>('.printOnly')!
      sheet.style.display = 'block'
      const { width, height } = el.getBoundingClientRect()
      sheet.style.display = ''
      return [width, height].map((px) => (px * 25.4) / 96)
    })
    expect(size[0]).toBeCloseTo(35, 1)
    expect(size[1]).toBeCloseTo(45, 1)
  }
  await expect(p.getByRole('status')).toHaveText('Saved on this device')
  await p.reload()
  await expect(toggle).toBeChecked()
  const input = p.getByLabel('Choose photo')
  await input.setInputFiles({ name: 'bad.png', mimeType: 'image/png', buffer: Buffer.from('bad') })
  await expect(p.locator('.photoControl [role=alert]')).toBeVisible()
  await expect(slot).toHaveAccessibleName('Blank photo space')
  const png = await p.evaluate(() => {
    const c = document.createElement('canvas')
    c.width = 600
    c.height = 600
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#41419b'
    ctx.fillRect(0, 0, 600, 600)
    ctx.fillStyle = '#ffd743'
    ctx.fillRect(0, 0, 200, 600)
    return c.toDataURL().split(',')[1]
  })
  const file = { name: 'sample.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') }
  await input.setInputFiles(file)
  await p.getByLabel(/Zoom/).press('ArrowRight')
  await button('Use photo').click()
  await expect(slot).toHaveAccessibleName('Profile photograph')
  await expect(p.getByRole('status')).toHaveText('Saved on this device')
  await p.reload()
  await expect(slot).toHaveAccessibleName('Profile photograph')
  await input.setInputFiles(file)
  await button('Cancel').click()
  await expect(slot).toHaveAccessibleName('Profile photograph')
  if (browserName === 'chromium') {
    const { getDocument, OPS } = await import('pdfjs-dist/legacy/build/pdf.mjs')
    const countImages = async () => {
      const pdf = getDocument({ data: new Uint8Array(await p.pdf({ preferCSSPageSize: true })) })
      const ops = await (await (await pdf.promise).getPage(1)).getOperatorList()
      await pdf.destroy()
      return ops.fnArray.filter((op) => op === OPS.paintImageXObject).length
    }
    await button('Export PDF').click()
    await expect(slot).toHaveAccessibleName('Profile photograph')
    expect(await countImages()).toBe(1)
    await button('Edit').click()
    await button('Cover letter').click()
    await p.getByLabel('Opening', { exact: true }).fill('Hello team.')
    expect(await countImages()).toBe(0)
    await button('Back to résumé').click()
  }
  await button('Use blank space').click()
  await expect(slot).toHaveAccessibleName('Blank photo space')
  await toggle.click()
  await expect(slot).toHaveCount(0)
  await button('Undo').click()
  await button('Undo').click()
  await expect(slot).toHaveAccessibleName('Profile photograph')
  await p.setViewportSize({ width: 320, height: 760 })
  if (await button('Done').isVisible()) await button('Done').click()
  await expect(slot).toBeVisible()
  await p.getByRole('button', { name: /Edit Profile/ }).click()
  await input.setInputFiles(file)
  await expect(button('Use photo')).toBeVisible()
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await button('Use photo').click()
})
