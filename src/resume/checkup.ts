import { fields, type Entry, type Resume } from './model'
import { issue } from './validation'
import { parseDates, type Point } from './dates'
import type { Job } from './jobs'
import { matchSkills } from './evidence'

export type Finding = {
  key: string
  id: string
  field: string
  line?: number
  title: string
  detail: string
  action: 'edit' | 'coach' | 'period' | 'match'
  blocking: boolean
}

const plain = (text: string) => text.replace(/^\s*[-*•]?\s*/, '').trim()
const periodEnd = /[.!?…]$/
export const vagueOpening =
  /^(worked on|helped with|responsible for|assisted with|involved in|participated in)\b/i
const result =
  /\b(reduc\w*|increas\w*|saved|improv\w*|enabled|result\w*|grew|cut|helped|so that|allow\w*)\b|\d/i
const stamp = (point: Point) => point.year * 12 + (point.month ?? 1)

export function checkResume(doc: Resume, job?: Job) {
  const findings: Finding[] = []
  const passed: string[] = []
  const entries = doc.items
  const profile = entries[0]
  const bullets: { item: Entry; field: string; line: number; text: string }[] = []
  const ranges: { item: Entry; start: number; end: number }[] = []
  const seen = new Set<string>()
  let empty = 0,
    duplicates = 0,
    dated = 0,
    invalidDates = false
  function add(
    item: Entry,
    field: string,
    title: string,
    detail: string,
    action: Finding['action'] = 'edit',
    line?: number,
    blocking = false,
  ) {
    const value = item.values[field] ?? ''
    const key = JSON.stringify([
      item.id,
      field,
      line,
      title,
      detail,
      line === undefined ? value : value.split('\n')[line],
    ])
    findings.push({ key, id: item.id, field, line, title, detail, action, blocking })
  }
  for (const item of entries) {
    if (item.kind === 'GitHub activity') {
      if (!item.activity) empty++
      continue
    }
    const v = item.values
    const name = v[fields[item.kind][0]]?.trim() || item.kind
    for (const field of fields[item.kind]) {
      const error = issue(field, v[field] ?? '')
      if (error) add(item, field, 'Check ' + field.toLowerCase(), error, 'edit', undefined, true)
      if (field === 'Dates' && v.Dates?.trim()) {
        dated++
        if (error) invalidDates = true
        const period = parseDates(v.Dates)
        if (!error && period?.end && item.kind === 'Experience') {
          const start = stamp(period.start)
          const end = period.end === 'Present' ? Infinity : stamp(period.end)
          const other = ranges.find((r) => start < r.end && r.start < end)
          if (other)
            add(
              item,
              'Dates',
              'Check overlapping roles',
              name +
                ' overlaps with ' +
                (other.item.values['Job title'] || 'another role') +
                '. Concurrent roles are fine if intentional.',
            )
          ranges.push({ item, start, end })
        }
      }
    }
    if (item.kind === 'Profile') {
      if (!v['Full name']?.trim())
        add(item, 'Full name', 'Add your name', 'Help the reader identify this résumé.')
      if (!v.Email?.trim() && !v.Phone?.trim())
        add(
          item,
          'Email',
          'Add a contact method',
          'Include an email address or phone number so someone can reach you.',
        )
      else if (!issue('Email', v.Email ?? '')) passed.push('Contact method included')
      continue
    }
    if (!Object.values(v).some((value) => value.trim())) {
      empty++
      add(
        item,
        fields[item.kind][0],
        'Empty ' + item.kind.toLowerCase() + ' entry',
        'Fill in the entry or remove it. Empty entries stay out of the PDF.',
      )
      continue
    }
    const field =
      item.kind === 'Experience' ? 'Highlights' : item.kind === 'Summary' ? 'Summary' : 'Details'
    const body = v[field] ?? ''
    if (!body.trim() && ['Experience', 'Projects'].includes(item.kind)) {
      add(
        item,
        field,
        'Describe your work',
        name + ' has no description. What did you contribute?',
        'coach',
        0,
      )
    }
    const lines = body.split('\n')
    const hasImpact = lines.some((text) => result.test(text))
    const firstLine = lines.findIndex((l) => !!plain(l))
    lines.forEach((raw, line) => {
      const text = plain(raw)
      if (!text) return
      if (item.kind !== 'Summary') bullets.push({ item, field, line, text })
      const normalized = text.toLowerCase().replace(/[.!?]+$/, '')
      if (seen.has(normalized)) {
        duplicates++
        add(
          item,
          field,
          'Repeated wording',
          'This line also appears earlier. Keep the clearest example.',
          'edit',
          line,
        )
      }
      seen.add(normalized)
      const weak = text.match(vagueOpening)
      if (weak)
        add(
          item,
          field,
          'Make your contribution clear',
          '“' + weak[0] + '” leaves your role unclear. Start with what you did.',
          'coach',
          line,
        )
      else if (text.split(/[.!?]\s+/).some((s) => s.trim().split(/\s+/).length > 35))
        add(
          item,
          field,
          'Shorten a long sentence',
          'This sentence exceeds 35 words. Try separating the action from the result.',
          'coach',
          line,
        )
      else if (!hasImpact && ['Experience', 'Projects'].includes(item.kind) && line === firstLine) {
        add(
          item,
          field,
          'Show the outcome',
          'What changed as a result? Add an outcome or a number only if you can verify it.',
          'coach',
          line,
        )
      }
    })
  }
  const unfinished = bullets.filter((b) => !periodEnd.test(b.text))
  if (unfinished.length && unfinished.length < bullets.length) {
    for (const { item, field, line, text } of unfinished) {
      const safe = /[\p{L}\p{N})\]]$/u.test(text) && !/(?:https?:\/\/|www\.)/i.test(text)
      add(
        item,
        field,
        'Match the punctuation',
        'Other lines end with punctuation. Check this ending.',
        safe ? 'period' : 'edit',
        line,
      )
    }
  } else if (bullets.length > 1) passed.push('Consistent line endings')
  if (bullets.length > 1 && !duplicates) passed.push('No repeated lines')
  if (entries.length > 1 && !empty) passed.push('No empty entries')
  if (dated && !invalidDates) passed.push('Date ranges are valid')
  if (job) {
    const required = matchSkills(doc, job).filter((m) => m.requirements.includes('Requirements'))
    const gaps = required.filter((m) => m.level !== 'example')
    if (gaps.length)
      add(
        profile,
        '',
        'Review job requirements',
        gaps.map((m) => m.skill).join(', ') + '. Check for supporting examples in this version.',
        'match',
      )
    else if (required.length) passed.push('Examples found for required skills')
  }
  findings.sort((a, b) => Number(b.blocking) - Number(a.blocking))
  return { findings, passed }
}

export function addPeriod(doc: Resume, f: Finding): Resume {
  if (f.action !== 'period' || f.line === undefined) return doc
  return {
    ...doc,
    items: doc.items.map((row) => {
      if (row.id !== f.id) return row
      const lines = row.values[f.field].split('\n')
      const line = f.line!
      lines[line] = lines[line].replace(/([^\s])([ \t\r]*)$/, '$1.$2')
      return { ...row, values: { ...row.values, [f.field]: lines.join('\n') } }
    }),
  }
}
