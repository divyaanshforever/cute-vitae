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
