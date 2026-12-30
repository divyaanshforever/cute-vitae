import { timing } from './dates'
import { fields, type Resume } from './model'

export const choices: Record<string, string[]> = {
  'Employment type': [
    'Full-time',
    'Part-time',
    'Contract',
    'Freelance',
    'Internship',
    'Apprenticeship',
    'Self-employed',
    'Temporary',
    'Seasonal',
    'Volunteer',
  ],
  Proficiency: [
    'Beginner',
    'Elementary',
    'Conversational',
    'Intermediate',
    'Upper intermediate',
    'Advanced',
    'Professional working proficiency',
    'Full professional proficiency',
    'Fluent',
    'Native or bilingual',
    'A1',
    'A2',
    'B1',
    'B2',
    'C1',
    'C2',
  ],
}
export const hints: Record<string, string> = {
  LinkedIn: 'linkedin.com/in/your-name',
  GitHub: 'github.com/username',
  Website: 'yourname.com',
  'Live site': 'https://project.example.com',
  Link: 'https://example.com/project',
}
export function choice(field: string, raw: string) {
  return choices[field]?.find(
    (v) =>
      v.toLowerCase() === raw.trim().toLowerCase().replace(/\s+/g, '-') ||
      v.toLowerCase() === raw.trim().toLowerCase(),
  )
}
export function destination(field: string, raw: string): string | undefined {
  const input = raw.trim()
  if (!input || /[\s\\]/.test(input)) return
  if (field === 'Email')
    return /^[^@?#:]+@[^@?#:]+\.[^@?#:]+$/.test(input) ? 'mailto:' + input : undefined
  if (!Object.hasOwn(hints, field)) return
  let value = input
  if (/^@?[a-z\d][a-z\d-]*$/i.test(input)) {
    const handle = input.replace(/^@/, '')
    if (field === 'LinkedIn') value = 'linkedin.com/in/' + handle
    if (field === 'GitHub') value = 'github.com/' + handle
  }
  if (!/^https?:\/\//i.test(value)) {
    if (/[:/]/.test(value[0]) || /^[^/]*:/.test(value)) return
    value = 'https://' + value
  }
  try {
    const url = new URL(value)
    if (
      url.username ||
      url.password ||
      !url.hostname.includes('.') ||
      url.hostname.split('.').some((s) => !s || !/^([\da-z-]+)$/i.test(s))
    )
      return
    const host = url.hostname.replace(/^www\./, '')
    if (field === 'GitHub' || field === 'LinkedIn') {
      if (url.port) return
      if (
        field === 'GitHub' &&
        (host !== 'github.com' || !/^\/[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?\/?$/i.test(url.pathname))
      )
        return
      if (
        field === 'LinkedIn' &&
        (!/^(?:[a-z]{2}\.)?linkedin\.com$/.test(host) ||
          !/^\/(in|company|school)\/[\w%.-]+\/?$/i.test(url.pathname))
      )
        return
      url.protocol = 'https:'
    }
    return url.href
  } catch {
    return
  }
}
export function issue(field: string, raw: string) {
  if (!raw.trim()) return
  if (field === 'Dates') return timing(raw).error
  if (choices[field] && !choice(field, raw)) return 'Choose a listed option or leave this blank.'
  if (field === 'Email' && !destination(field, raw)) return 'Enter a valid email address.'
  if (hints[field] && !destination(field, raw)) return 'Use a link like ' + hints[field] + '.'
}
export function firstIssue(doc: Resume) {
  for (const item of doc.items)
    for (const field of fields[item.kind]) {
      if (issue(field, item.values[field] ?? '')) return { item, field }
    }
}
