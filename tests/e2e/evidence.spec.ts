import { test, expect } from '@playwright/test'

test('skill evidence follows the selected version, supports offline review and mobile filters', async ({
  page: p,
  context,
}) => {
  const btn = (name: string) => p.getByRole('button', { name, exact: true })
  const add = (label: string) => p.getByLabel('Add section', { exact: true }).selectOption({ label })
  const field = (name: string) => p.getByRole('textbox', { name, exact: true })
  await p.goto('/builder')
  await p.getByRole('button', { name: /Start fresh/ }).click()
  await field('Full name').fill('Robin Test')
  await add('Projects')
  await field('Project name').fill('Campus map')
  await field('Details').fill('Built a map with React.js and PostgreSQL.')
  await add('Skills')
  await field('Skills').fill('TypeScript, React')
  await btn('Versions').click()
  await btn('New version').click()
  await btn('Add job description').click()
  await field('Job description').fill(
    'Engineer at Orbit\nRequired: React and TypeScript\nPreferred: SQL and Docker',
  )
  await btn('Analyze listing').click()
  await p.getByText('Check skill matches', { exact: true }).click()
  await expect(p.locator('.matchRow')).toHaveCount(4)
  await field('Skills mentioned').fill('React, SQL')
  await expect(p.locator('.matchRow')).toHaveCount(2)
  await field('Skills mentioned').fill('React, TypeScript, SQL, Docker')
  await btn('Create & edit').click()
  await btn('Versions').click()
  await expect(btn('Skill matches')).toBeVisible()
  await context.setOffline(true)
  await btn('Skill matches').click()
  await expect(p.locator('.matchRow').first().locator('mark').first()).toHaveText('React.js')
  await p.getByText('More sources (1)').click()
  await expect(p.locator('.matchRow').first()).toContainText('TypeScript, React')
  await p.setViewportSize({ width: 320, height: 760 })
  for (const [filter, skill] of [
    ['Example found 1', 'React'],
    ['Mention only 1', 'TypeScript'],
    ['Related only 1', 'SQL'],
    ['Not found 1', 'Docker'],
  ]) {
    await btn(filter).click()
    await expect(p.locator('.matchRow')).toHaveCount(1)
    await expect(p.locator('.matchTerm strong')).toHaveText(skill)
    expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  }
  await context.setOffline(false)
  await p.setViewportSize({ width: 1100, height: 800 })
  await p.getByRole('link', { name: 'Edit version' }).click()
  await p.getByRole('button', { name: /Edit Projects/ }).click()
  await field('Details').fill('Deployed a campus map using Docker.')
  await btn('Versions').click()
  await btn('Skill matches').click()
  await btn('Example found 1').click()
  await expect(p.locator('.matchTerm strong')).toHaveText('Docker')
  await btn('Your versions').click()
  await p.getByText('Edit master').click()
  await expect(p.locator('.desk .paper')).toContainText('React.js')
  await expect(p.locator('.desk .paper')).not.toContainText('Docker')
})
