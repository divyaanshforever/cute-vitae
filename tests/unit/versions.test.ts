import { expect, test } from 'vitest'
import { blank, entry, valid, type Draft } from '../../src/resume/model'
import { copyVersion, differences } from '../../src/resume/versions'
function master(): Draft {
  return { id: 'base', doc: blank(), revision: 1, updated: 0, schema: 2 }
}
test('versions preserve section identities without sharing values or nesting masters', () => {
  const d = master()
  const a = copyVersion(d, '', ' Orbit ', 'Designer')
  expect(valid(d)).toBe(true)
  expect(valid(a)).toBe(true)
  expect(a.doc.name).toBe('Designer · Orbit')
  expect(differences(d.doc, a.doc)).toEqual([])
  a.doc.items[0].values.Location = 'Paris'
  const b = copyVersion(a, 'Second', '', '')
  expect(b.version?.masterId).toBe(d.id)
  expect(b.id).not.toBe(a.id)
  expect(d.doc.items[0].values.Location).toBeUndefined()
  expect(differences(d.doc, b.doc)).toEqual([
    { label: 'Profile · Location', before: '', after: 'Paris' },
  ])
  expect(valid({ ...a, version: { ...a.version!, masterId: a.id } })).toBe(false)
})
test('comparison includes new, removed and reordered entries and styling', () => {
  const d = master()
  d.doc.items.push(entry('Skills'), entry('Experience'), entry('Awards'))
  const a = copyVersion(d, '', '', '').doc
  a.items = [a.items[0], a.items[2], a.items[1], entry('Education')]
  a.compact = true
  a.template = 'Modern'
  expect(differences(d.doc, a).map((c) => c.label)).toEqual([
    'Template',
    'Spacing',
    'Skills · Order',
    'Experience · Order',
    'Awards removed',
    'Education added',
  ])
})
test('design survives copying and letters stay with their application', async () => {
  const { newLetter, examples } = await import('../../src/resume/letter')
  const d = master()
  d.doc.template = 'Editorial'
  d.doc.font = 'Serif'
  d.doc.size = 'Large'
  d.doc.letter = { ...newLetter(), company: 'Orchid', body: 'Prior application' }
  d.doc.items.push(entry('Projects', { Details: '• Built a map.\n\nTested 4 routes.' }))
  expect(examples(d.doc)).toEqual(['Built a map.', 'Tested 4 routes.'])
  expect(valid(d)).toBe(true)
  expect(
    valid({ ...d, doc: { ...d.doc, letter: { ...d.doc.letter, body: 1 } } } as unknown as Draft),
  ).toBe(false)
  const next = copyVersion(d, '', 'Orbit', 'Designer')
  expect(next.doc.letter).toBeUndefined()
  expect(newLetter(next.version)).toMatchObject({ role: 'Designer', company: 'Orbit', body: '' })
  expect(next.doc.font).toBe('Serif')
  expect(d.doc.letter.company).toBe('Orchid')
})
test('photo preferences copy independently and external URLs are rejected', () => {
  const d = master()
  d.doc.photo = 'blank'
  expect(valid(d)).toBe(true)
  const next = copyVersion(d, '', '', '')
  expect(next.doc.photo).toBe('blank')
  delete next.doc.photo
  expect(differences(d.doc, next.doc)).toEqual([
    { label: 'Passport photo', before: 'Blank space', after: 'Off' },
  ])
  expect(
    valid({ ...d, doc: { ...d.doc, photo: 'https://example.org/photo.jpg' } } as unknown as Draft),
  ).toBe(false)
})
