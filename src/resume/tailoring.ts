import { matchSkills, type Match } from './evidence'
import { groups, type Job } from './jobs'
import { entry, type Entry, type Resume } from './model'
import { insertEntries } from './discovery'

export function destinations(doc: Resume) {
  return doc.items.filter((row) =>
    ['Experience', 'Projects', 'Education', 'Custom', 'Awards'].includes(row.kind),
  )
}
export function heading(row: Entry) {
  return (
    row.values['Job title'] ||
    row.values['Project name'] ||
    row.values.Degree ||
    row.values.Heading ||
    row.values.Award ||
    row.kind
  )
}
export function description(row: Entry) {
  return row.values[row.kind === 'Experience' ? 'Highlights' : 'Details'] ?? ''
}
export function revise(doc: Resume, id: string, body: string, project: string): Resume {
  if (!body.trim()) return doc
  if (id === 'new') {
    if (!project.trim()) return doc
    return insertEntries(doc, [
      entry('Projects', { 'Project name': project.trim(), Details: body.trim() }),
    ])
  }
  const target = destinations(doc).find((item) => item.id === id)
  if (!target || body === description(target)) return doc
  const field = target.kind === 'Experience' ? 'Highlights' : 'Details'
  return {
    ...doc,
    items: doc.items.map((row) =>
      row.id === id ? { ...row, values: { ...row.values, [field]: body } } : row,
    ),
  }
}

export function priority(match: Match) {
  if (match.requirements.includes(groups.required)) return 0
  if (match.requirements.includes(groups.responsibilities)) return 1
  if (match.requirements.includes(groups.preferred)) return 3
  return 2
}
// Only promote a whole existing line. Never generate claims from a job posting.
export function suggestions(doc: Resume, job: Job) {
  const rows = destinations(doc)
  const matches = matchSkills(doc, job).sort((a, b) => priority(a) - priority(b))
  const promoted = new Set<string>()
  return matches.map((match) => {
    const source = match.sources.find((s) => rows.some((row) => row.id === s.entryId))
    const target = rows.find((row) => row.id === source?.entryId)
    let proposal = ''
    if (target && source?.level === 'example' && !promoted.has(target.id)) {
      promoted.add(target.id)
      const lines = description(target).split('\n')
      const index = lines.findIndex((line) => line.includes(source.text))
      if (index > 0 && lines[0].trim()) {
        const [first] = lines.splice(index, 1)
        proposal = [first, ...lines].join('\n')
      }
    }
    const action = proposal
      ? 'Lead with this example'
      : match.level === 'example'
        ? 'Review this example'
        : match.level === 'related'
          ? 'Check the connection'
          : match.level === 'mention'
            ? 'Show how you used it'
            : 'Check for experience'
    return {
      match,
      action,
      proposal,
      targetId: target?.id ?? rows[0]?.id ?? 'new',
      source: source ?? match.sources[0],
    }
  })
}
