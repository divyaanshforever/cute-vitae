import { expect, test } from 'vitest'
import { blank, entry } from '../../src/resume/model'
import { checkResume, addPeriod } from '../../src/resume/checkup'
import { parseJob } from '../../src/resume/jobs'
test('only invalid fields block export, even with incomplete contact details', () => {
  const doc = blank()
  expect(checkResume(doc).findings.filter((f) => f.blocking)).toHaveLength(0)
  doc.items[0].values = { Email: 'bad', GitHub: 'example.org/x' }
  doc.items.push(entry('Experience', { Dates: '2025 – 2020' }))
  expect(
    checkResume(doc)
      .findings.filter((f) => f.blocking)
      .map((f) => f.field),
  ).toEqual(['Email', 'GitHub', 'Dates'])
})
test('line checks target the correct bullet and punctuation changes only that line', () => {
  const doc = blank()
  const Details = 'Built 4 maps.\n• Worked on a guide  \nBuilt 4 maps.'
  doc.items.push(entry('Projects', { Details }))
  const { findings } = checkResume(doc)
  expect(findings.find((f) => f.action === 'coach')?.line).toBe(1)
  expect(findings.find((f) => f.title === 'Repeated wording')?.line).toBe(2)
  const fix = findings.find((f) => f.action === 'period')!
  const next = addPeriod(doc, fix)
  expect(next.items[1].values.Details).toBe(Details.replace('guide', 'guide.'))
  expect(doc.items[1].values.Details).toBe(Details)
  expect(checkResume(next).findings.some((f) => f.action === 'period')).toBe(false)
})
test('overlaps and job gaps remain advisory and equal endpoints are not overlaps', () => {
  const doc = blank()
  doc.items.push(
    entry('Experience', { Dates: '2020 – 2022' }),
    entry('Experience', { Dates: '2022 – 2024' }),
    entry('Experience', { Dates: '2023 – Present' }),
  )
  const { findings } = checkResume(doc, parseJob('Required: Docker').job)
  expect(findings.filter((f) => f.title.includes('overlapping'))).toHaveLength(1)
  expect(findings.find((f) => f.action === 'match')?.detail).toContain('Docker')
  expect(findings.every((f) => !f.blocking)).toBe(true)
})
