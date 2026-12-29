import { expect, test } from 'vitest'
import { tighten } from '../../src/resume/coach'
test('shortens phrases while preserving numbers, line breaks and shared contributions', () => {
  const copy =
    'Was responsible for managing 2 projects.\nHelped to test 14 releases in order to reduce errors.'
  const shorter = 'Managed 2 projects.\nHelped test 14 releases to reduce errors.'
  expect(tighten(copy)).toBe(shorter)
  expect(tighten(shorter)).toBe(shorter)
  expect(tighten('Helped improve onboarding.')).toBe('Helped improve onboarding.')
})

import { questions, suggest } from '../../src/resume/coach'
test('website coaching asks about users without inferring results', () => {
  const a = {
    action: 'I made a website for my college coding club.',
    tools: 'React, TypeScript',
    audience: '200+ students',
  }
  expect(questions('Projects', a).map((q) => q.key)).toEqual(['action', 'tools', 'audience', 'result'])
  expect(suggest('Projects', a)[0]).toBe(
    'Built the college coding club’s website using React and TypeScript, reaching 200+ students.',
  )
  expect(
    suggest('Projects', { action: 'I helped to plan a workshop.', audience: '300 people' }),
  ).toEqual(['Helped plan a workshop.'])
})
test('team projects preserve ownership and support qualitative results', () => {
  const a = {
    action: 'We built a dashboard using Python',
    personal: 'I designed the charts',
    result: 'Staff could compare orders',
  }
  expect(questions('Experience', a).map((q) => q.key)).toEqual([
    'action',
    'personal',
    'audience',
    'result',
  ])
  expect(suggest('Experience', a)[1]).toBe(
    'Staff could compare orders. Our team built a dashboard using Python. Designed the charts.',
  )
})
test('short fields, skills and summaries use section-specific answers', () => {
  expect(suggest('Skills', { action: 'React, CSS', more: 'react, HTML' })[0]).toBe('React · CSS · HTML')
  expect(suggest('Profile', { action: 'I am a designer', specialty: 'print' })).toEqual([
    'Designer · Print',
  ])
  expect(suggest('Summary', { action: 'I am a developer', example: 'I built a CLI' })[0]).toBe(
    'Developer. Built a CLI.',
  )
  expect(suggest('Languages', { action: 'French', tools: 'React' })).toEqual(['French'])
  expect(suggest('Education', { action: '   ' })).toEqual([])
})
