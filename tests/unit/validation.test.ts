import { test, expect } from 'vitest'
import { timing } from '../../src/resume/dates'
import { destination, issue } from '../../src/resume/validation'
import { parse } from '../../src/imports/read'

test('durations use elapsed years or months and retain single dates', () => {
  const now = new Date(2025, 9, 1)
  for (const [raw, duration] of Object.entries({
    '2023-2025': '2 years',
    'Jan 2023 – Feb 2025': '2 years 1 month',
    '2023-04 – 2024-06': '1 year 2 months',
    'Sep 2023 – Present': '2 years 1 month',
    '2025 to 2025': 'Less than a year',
    '10/2024 - 11/2024': '1 month',
  }))
    expect(timing(raw, now)).toEqual({ duration })
  expect(timing('2023')).toEqual({})
  for (const raw of [
    'bad',
    '2025–2023',
    'Jan 2023 – 2025',
    'Feb 2025 - Jan 2025',
    '2023-13',
    'Dec 2025 – Present',
  ])
    expect(timing(raw, now).error).toBeTruthy()
})
test('choices and links validate saved and imported values', () => {
  expect(issue('Employment type', 'no-time')).toBeTruthy()
  expect(issue('Employment type', 'Full time')).toBeUndefined()
  expect(issue('Proficiency', 'arbitrary')).toBeTruthy()
  expect(destination('LinkedIn', '@robin-test')).toBe('https://linkedin.com/in/robin-test')
  expect(destination('GitHub', 'github.com/robin-test')).toBe('https://github.com/robin-test')
  expect(destination('Link', 'example.org/path?a=2')).toBe('https://example.org/path?a=2')
  for (const url of [
    'javascript:alert(1)',
    'data:text/html,test',
    'https://github.com.evil.example/a',
    'github.com/a/b',
    'https://github.com@evil.example/a',
  ])
    expect(destination('GitHub', url)).toBeUndefined()
  expect(destination('Website', 'javascript:alert(1)')).toBeUndefined()
})
test('imports classify dates, work types and social links without treating project details as a URL', () => {
  const doc = parse(
    [
      'Robin Test',
      'github.com/robin-test',
      'Experience',
      'Designer',
      'Studio',
      'Part-time',
      '2023-2025',
      'Projects',
      'Example',
      'Designed a portfolio',
    ].join('\n'),
  )
  expect(doc.items[0].values.GitHub).toBe('github.com/robin-test')
  expect(doc.items[1].values).toMatchObject({ 'Employment type': 'Part-time', Dates: '2023-2025' })
  expect(doc.items[2].values.Details).toBe('Designed a portfolio')
})
