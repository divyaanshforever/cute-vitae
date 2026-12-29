import { test, expect } from 'vitest'
import {
  blank,
  change,
  travel,
  entry,
  move,
  moveSection,
  valid,
  type History,
} from '../../src/resume/model'
import { parse } from '../../src/imports/read'
test('typing is one undo step, redo is discarded on branch', () => {
  const doc = blank(),
    h: History = { current: doc, past: [], future: [] }
  const a = change(h, { ...doc, name: 'A' }, 'name')
  const b = change(a, { ...doc, name: 'AB' }, 'name')
  expect(travel(b).current).toEqual(doc)
  expect(travel(travel(b), true).current.name).toBe('AB')
  expect(change(travel(b), { ...doc, name: 'C' }).future).toEqual([])
})
test('stable IDs and pinned profile', () => {
  const doc = blank()
  doc.items.push(entry('Skills'), entry('Projects'))
  const next = move(doc, doc.items[2].id, -1)
  expect(next.items[1].id).toBe(doc.items[2].id)
  expect(move(next, next.items[1].id, -1)).toBe(next)
})
test('malformed and legacy drafts are rejected', () => {
  const d = { id: 'test', schema: 2 as const, revision: 2, doc: blank(), updated: Date.now() }
  expect(valid(d)).toBe(true)
  expect(valid({ ...d, doc: { ...d.doc, items: [] } })).toBe(false)
  expect(valid({ ...d, doc: { ...d.doc, items: [...d.doc.items, ...d.doc.items] } })).toBe(false)
})
test('every line survives section mapping', () => {
  const doc = parse(
    'Robin Test\nSummary\nTeacher\nWork Experience\nDesigner\nStudio\nOne\nTwo\nSkills\nType\nColor',
  )
  expect(doc.items.map((i) => i.kind)).toEqual(['Profile', 'Summary', 'Experience', 'Skills'])
  expect(doc.items[2].values.Highlights).toBe('One\nTwo')
  expect(doc.items[3].values.Skills).toBe('Type\nColor')
})
test('all supported field values survive both template layouts', async () => {
  const { createElement } = await import('react')
  const { renderToStaticMarkup } = await import('react-dom/server')
  const { Paper } = await import('../../src/templates/Paper')
  const { kinds, fields } = await import('../../src/resume/model')
  const doc = blank()
  doc.items = kinds.map((kind) =>
    entry(kind, Object.fromEntries(fields[kind].map((key, i) => [key, kind + i + 'Value']))),
  )
  for (const template of ['Classic', 'Modern'] as const) {
    const html = renderToStaticMarkup(createElement(Paper, { doc: { ...doc, template } }))
    for (const item of doc.items)
      for (const value of Object.values(item.values)) expect(html.split(value)).toHaveLength(2)
  }
})
test('whole sections move with their entries and custom headings stay independent', () => {
  const doc = blank()
  const [profile] = doc.items
  const a = entry('Experience'),
    b = entry('Experience'),
    c = entry('Custom'),
    d = entry('Custom')
  doc.items.push(a, b, c, d)
  const next = moveSection(doc, a.id, 1)
  expect(next.items).toEqual([profile, c, a, b, d])
  expect(moveSection(doc, c.id, 1).items).toEqual([profile, a, b, d, c])
  expect(moveSection(doc, a.id, -1)).toBe(doc)
  expect(moveSection(doc, profile.id, 1)).toBe(doc)
  expect(doc.items).toEqual([profile, a, b, c, d])
})

test('older drafts and both page spacings validate without silently accepting bad values', () => {
  const draft = { schema: 2 as const, id: 'fictional', revision: 1, updated: 1, doc: blank() }
  expect(valid(draft)).toBe(true)
  for (const compact of [true, false])
    expect(valid({ ...draft, doc: { ...draft.doc, compact } })).toBe(true)
  expect(valid({ ...draft, doc: { ...draft.doc, compact: 'false' as unknown as boolean } })).toBe(false)
})
