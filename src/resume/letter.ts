import type { Resume, Version } from './model'
export function newLetter(version?: Version) {
  return {
    company: version?.company ?? '',
    role: version?.role ?? '',
    date: '',
    greeting: 'Dear Hiring Team,',
    opening: '',
    body: '',
    closing: '',
    signoff: 'Sincerely,',
  }
}
export type Letter = ReturnType<typeof newLetter>
export function validLetter(value: unknown): value is Letter {
  return (
    !!value &&
    typeof value === 'object' &&
    Object.keys(newLetter()).every((k) => typeof (value as Record<string, unknown>)[k] === 'string')
  )
}
export function examples(doc: Resume) {
  return doc.items.flatMap(({ kind, values }) => {
    if (kind !== 'Experience' && kind !== 'Projects') return []
    const text = values[kind === 'Experience' ? 'Highlights' : 'Details'] ?? ''
    return text
      .split('\n')
      .map((line) => line.replace(/^\s*([-*•]\s+)?/, '').trim())
      .filter(Boolean)
  })
}
