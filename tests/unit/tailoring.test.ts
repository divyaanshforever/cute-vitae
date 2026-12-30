import { expect, test } from 'vitest'
import { entry, blank } from '../../src/resume/model'
import { parseJob } from '../../src/resume/jobs'
import { suggestions, revise, description } from '../../src/resume/tailoring'
test('required examples take precedence and only whole existing lines are moved', () => {
  const doc = blank()
  const text = 'Built a landing page.\n• Deployed a service on AWS.\n• Built a React map.\nOther work.'
  const project = entry('Projects', { 'Project name': 'Map', Details: text })
  doc.items.push(project)
  const job = parseJob('Preferred: AWS\nRequired: React and Docker').job
  const list = suggestions(doc, job)
  expect(list.map((i) => i.match.skill)).toEqual(['React', 'Docker', 'AWS'])
  expect(list[0].proposal).toBe(
    '• Built a React map.\nBuilt a landing page.\n• Deployed a service on AWS.\nOther work.',
  )
  expect(list[1].proposal).toBe('')
  expect(list[2].proposal).toBe('')
  const changed = revise(doc, project.id, list[0].proposal, '')
  expect(description(doc.items[1])).toBe(text)
  expect(description(changed.items[1]).split('\n').sort()).toEqual(text.split('\n').sort())
  expect(suggestions(changed, job)[0].proposal).toBe('')
})
test('new evidence requires a named project or valid description field and never writes to the profile', () => {
  const doc = blank()
  const job = parseJob('Skills: SQL').job
  expect(suggestions(doc, job)[0].targetId).toBe('new')
  expect(revise(doc, 'new', 'text', '  ')).toBe(doc)
  expect(revise(doc, doc.items[0].id, 'text', '')).toBe(doc)
  const updated = revise(doc, 'new', 'Used SQL to audit records.', 'Audit')
  expect(doc.items).toHaveLength(1)
  expect(suggestions(updated, job)[0].match.level).toBe('example')
  expect(revise(updated, updated.items[1].id, ' ', '')).toBe(updated)
})
