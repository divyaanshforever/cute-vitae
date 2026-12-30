import { validActivity, type Activity } from './activity'
import { validLetter, type Letter } from './letter'
import { validJob, type Job } from './jobs'
export const fields = {
  Profile: [
    'Full name',
    'Professional title',
    'Email',
    'Phone',
    'Location',
    'Website',
    'LinkedIn',
    'GitHub',
  ],
  Summary: ['Summary'],
  Experience: ['Job title', 'Company', 'Location', 'Employment type', 'Dates', 'Highlights'],
  Education: ['Degree', 'School', 'Location', 'Dates', 'Details'],
  Projects: ['Project name', 'Live site', 'Link', 'Dates', 'Details'],
  Skills: ['Category', 'Skills'],
  Certifications: ['Certificate', 'Issuer', 'Dates', 'Link'],
  Languages: ['Language', 'Proficiency'],
  Awards: ['Award', 'Organization', 'Dates', 'Details'],
  'GitHub activity': [] as string[],
  Custom: ['Section name', 'Heading', 'Dates', 'Details'],
} as const
export type Kind = keyof typeof fields
export const kinds = Object.keys(fields) as Kind[]
export type Entry = { activity?: Activity; id: string; kind: Kind; values: Record<string, string> }
export const templates = ['Classic', 'Modern', 'Editorial', 'Studio'] as const
export type Template = (typeof templates)[number]
export const fonts = ['Default', 'Sans', 'Serif', 'Humanist'] as const
export const sizes = ['Small', 'Standard', 'Large'] as const
export const accents = { Classic: 'Ink', Modern: 'Pine', Editorial: 'Clay', Studio: 'Indigo' } as const
export const colors = { Ink: '#24242c', Pine: '#155e55', Indigo: '#484998', Clay: '#984836' }
export type Resume = {
  photo?: 'blank' | `data:image/jpeg;base64,${string}`
  letter?: Letter
  font?: (typeof fonts)[number]
  size?: (typeof sizes)[number]
  compact?: boolean
  name: string
  template: Template
  color: keyof typeof colors
  items: Entry[]
}
export type Version = { job?: Job; masterId: string; company: string; role: string }
export type Draft = {
  version?: Version
  schema: 2
  id: string
  revision: number
  updated: number
  doc: Resume
}
export function entry(kind: Kind, values: Record<string, string> = {}): Entry {
  return { kind, values, id: crypto.randomUUID() }
}
export function blank(template: Template = 'Classic'): Resume {
  return {
    name: 'Untitled résumé',
    template,
    color: accents[template],
    items: [entry('Profile')],
  }
}
export function valid(d: Draft): boolean {
  const doc = d?.doc
  return (
    d?.schema === 2 &&
    typeof d.id === 'string' &&
    (d.version === undefined ||
      (!!d.version &&
        typeof d.version.masterId === 'string' &&
        d.version.masterId !== d.id &&
        typeof d.version.company === 'string' &&
        typeof d.version.role === 'string' &&
        (d.version.job === undefined || validJob(d.version.job)))) &&
    Number.isSafeInteger(d.revision) &&
    Number.isFinite(d.updated) &&
    typeof doc?.name === 'string' &&
    (doc.photo === undefined ||
      doc.photo === 'blank' ||
      (typeof doc.photo === 'string' &&
        doc.photo.length < 1000000 &&
        /^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+={0,2}$/.test(doc.photo))) &&
    (doc.letter === undefined || validLetter(doc.letter)) &&
    templates.includes(doc.template) &&
    (doc.font === undefined || fonts.includes(doc.font)) &&
    (doc.size === undefined || sizes.includes(doc.size)) &&
    (doc.compact === undefined || typeof doc.compact === 'boolean') &&
    Object.hasOwn(colors, doc.color) &&
    Array.isArray(doc.items) &&
    doc.items[0]?.kind === 'Profile' &&
    doc.items.filter((i) => i?.kind === 'GitHub activity').length <= 1 &&
    doc.items.every(
      (i) =>
        i &&
        typeof i.id === 'string' &&
        kinds.includes(i.kind) &&
        (i.activity === undefined || (i.kind === 'GitHub activity' && validActivity(i.activity))) &&
        i.values &&
        typeof i.values === 'object' &&
        Object.entries(i.values).every(
          ([k, v]) => typeof v === 'string' && fields[i.kind].some((label) => label === k),
        ),
    ) &&
    new Set(doc.items.map((i) => i.id)).size === doc.items.length
  )
}
export function move(doc: Resume, id: string, step: number) {
  const items = doc.items.slice(),
    n = items.findIndex((i) => i.id === id)
  if (n <= 0 || n + step <= 0 || n + step >= items.length) return doc
  items.splice(n + step, 0, ...items.splice(n, 1))
  return { ...doc, items }
}
export type History = { past: Resume[]; current: Resume; future: Resume[]; group?: string }
export function change(h: History, current: Resume, group?: string): History {
  return {
    past: group && h.group === group ? h.past : [...h.past.slice(-79), h.current],
    current,
    future: [],
    group,
  }
}
export function travel(h: History, redo = false): History {
  const from = redo ? h.future : h.past
  if (!from.length) return h
  return {
    current: from.at(-1)!,
    past: redo ? [...h.past, h.current] : from.slice(0, -1),
    future: redo ? from.slice(0, -1) : [...h.future, h.current],
  }
}

// Group adjacent entries the same way the printed section headings do.
export function sections(doc: Resume) {
  const groups: Entry[][] = []
  for (const row of doc.items) {
    const last = groups.at(-1)
    if (last && row.kind !== 'Custom' && last[0].kind === row.kind) last.push(row)
    else groups.push([row])
  }
  return groups
}

export function moveSection(doc: Resume, id: string, step: -1 | 1): Resume {
  const groups = sections(doc)
  const from = groups.findIndex((group) => group[0].id === id)
  const to = from + step
  if (from <= 0 || to <= 0 || to >= groups.length) return doc
  groups.splice(to, 0, ...groups.splice(from, 1))
  return { ...doc, items: groups.flat() }
}
