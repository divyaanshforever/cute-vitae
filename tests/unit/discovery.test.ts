import { expect, test } from 'vitest'
import {
  activities,
  composeStory,
  discoveredEntries,
  insertEntries,
  startStory,
  type Activity,
} from '../../src/resume/discovery'
import { blank, entry } from '../../src/resume/model'

test('starting points leave example facts and skills out of the draft', () => {
  for (const activity of Object.keys(activities) as Activity[]) {
    const s = startStory(activity)
    expect(composeStory(s)).toBe('')
    const filled = { ...s, verb: activities[activity].verbs[0], topic: 'drawing', title: 'Contributor' }
    expect(composeStory(filled)).not.toMatch(/42|students|club members/)
    expect(discoveredEntries(filled, 'Edited')).toHaveLength(1)
  }
})
test('unknown metrics are optional, singular activities and shared credit survive', () => {
  const s = {
    ...startStory('club'),
    verb: 'Helped organize',
    topic: 'design',
    count: '1',
    audience: '12 students',
  }
  expect(composeStory(s)).toBe('Helped organize 1 design workshop for 12 students.')
  expect(composeStory({ ...s, count: '', audience: '' })).toBe('Helped organize design workshops.')
})
test('discovery inserts related entries together without changing the original résumé', () => {
  const doc = blank()
  doc.items.push(entry('Experience'), entry('Education'), entry('Skills'))
  const rows = discoveredEntries(
    {
      ...startStory('club'),
      title: 'Volunteer',
      organization: 'Campus',
      skills: ['Teamwork'],
      dates: '2024',
    },
    'My edit',
  )
  const updated = insertEntries(doc, rows)
  expect(updated.items.map((i) => i.kind)).toEqual([
    'Profile',
    'Experience',
    'Experience',
    'Education',
    'Skills',
    'Skills',
  ])
  expect(updated.items[2].values).toEqual({
    'Job title': 'Volunteer',
    Company: 'Campus',
    Highlights: 'My edit',
    Dates: '2024',
  })
  expect(updated.items[5].values.Skills).toBe('Teamwork')
  expect(doc.items).toHaveLength(4)
})
