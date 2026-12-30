import { expect, test } from 'vitest'
import { entry, blank } from '../../src/resume/model'
import { matchSkills } from '../../src/resume/evidence'
import { parseJob } from '../../src/resume/jobs'

test('ranks action excerpts above mentions, preserves exact text and uses reviewed skills', () => {
  const doc = blank()
  doc.items.push(
    entry('Skills', { Skills: 'React, TypeScript' }),
    entry('Projects', {
      'Project name': 'Map',
      Details: 'Built a map in React.js. Used Postgres to store locations.',
    }),
  )
  const job = parseJob('Required: React and TypeScript\nPreferred: SQL and Docker').job
  job.skills += ', reactjs'
  const matches = matchSkills(doc, job)
  expect(matches.map((m) => [m.skill, m.level])).toEqual([
    ['React', 'example'],
    ['TypeScript', 'mention'],
    ['SQL', 'related'],
    ['Docker', 'missing'],
  ])
  const [first, second] = matches[0].sources
  expect(first.section).toBe('Projects · Map')
  expect(first.text.slice(first.start, first.end)).toBe('React.js')
  expect(second.section).toBe('Skills')
  expect(matches[2].requirements).toEqual(['Nice to have'])
  expect(matches[3].sources).toEqual([])
  expect(matchSkills(doc, { ...job, skills: '' })).toEqual([])
})
test('does not treat contact links, employer names, partial words or job notes as proof', () => {
  const doc = blank()
  doc.name = 'Docker'
  doc.items[0].values = { GitHub: 'github.com/example', Location: 'Java' }
  doc.items.push(
    entry('Experience', { Company: 'AWS', Highlights: 'Used JavaScript without TypeScript.' }),
    entry('Skills', { Skills: 'React Native, C++, C#, .NET, A/B testing' }),
  )
  const skills = 'Docker, GitHub, Java, AWS, TypeScript, React, C++, C#, .NET, A/B testing, A+B'
  const matches = matchSkills(doc, { ...parseJob('Required: ' + skills).job, skills })
  expect(matches.map((m) => m.level)).toEqual([
    'missing',
    'missing',
    'missing',
    'missing',
    'mention',
    'related',
    'mention',
    'mention',
    'mention',
    'mention',
    'missing',
  ])
})
test('an action in a different sentence does not upgrade an isolated mention', () => {
  const doc = blank()
  doc.items.push(entry('Experience', { Highlights: 'Built a checkout. Figma.' }))
  const job = parseJob('Required: Figma').job
  expect(matchSkills(doc, job)[0].level).toBe('mention')
  doc.items[1].values.Highlights = 'Designed the checkout in Figma.'
  expect(matchSkills(doc, job)[0].level).toBe('example')
})
test('machine learning can have an example and a bare design skill stays a mention', () => {
  const doc = blank()
  doc.items.push(entry('Projects', { Details: 'Developed machine learning models. Design systems.' }))
  const job = parseJob('Skills: Machine learning, Design systems').job
  expect(matchSkills(doc, job).map((m) => m.level)).toEqual(['example', 'mention'])
})
