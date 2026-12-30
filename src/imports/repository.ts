import { destination } from '../resume/validation'
import { formatDates, parseDates } from '../resume/dates'
import type { fields } from '../resume/model'

export type ProjectField = (typeof fields.Projects)[number]
export type ProjectSuggestion = Partial<Record<ProjectField, string>>

// Only pass the owner and repository name to the fixed public API origin.
export function repositoryPath(raw: string) {
  const match = raw
    .trim()
    .match(
      /^(?:https?:\/\/)?(?:www\.)?github\.com\/([a-z\d](?:[a-z\d-]{0,37}[a-z\d])?)\/([a-z\d._-]{1,104})\/?(?:[?#].*)?$/i,
    )
  if (!match) return
  const name = match[2].replace(/\.git$/i, '')
  if (!name || name.length > 100 || /^\.+$/.test(name)) return
  return match[1] + '/' + name
}

function readmeSummary(text: string) {
  const lines = text
    .slice(0, 10000)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/```[\s\S]*?```/g, '')
    .split(/\r?\n/)
  const paragraph: string[] = []
  for (const line of lines) {
    const clean = line.trim()
    if (/^#{1,6}\s+(installation|getting started|usage|setup|development|license)\b/i.test(clean)) break
    if (!clean || /^(?:#|!|<|\||>|[-*+] |\[!|\$ |https?:)/.test(clean)) {
      if (paragraph.length) break
      continue
    }
    const plain = clean
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/<[^>]+>|\*\*|__|`/g, '')
      .trim()
    if (!paragraph.length && plain.length < 20) continue
    paragraph.push(plain)
  }
  const summary = paragraph.join(' ').replace(/\s+/g, ' ').trim()
  return summary.length > 320 ? summary.slice(0, 317).replace(/\s+\S*$/, '') + '…' : summary
}

export async function loadRepository(raw: string, signal: AbortSignal): Promise<ProjectSuggestion> {
  const path = repositoryPath(raw)
  if (!path) throw Error('Paste the main GitHub repository URL.')
  const api = 'https://api.github.com/repos/' + path
  const options: RequestInit = { credentials: 'omit', referrerPolicy: 'no-referrer', signal }
  const response = await fetch(api, options)
  if (response.status === 404)
    throw Error('Repository unavailable. Check the link and make sure the repository is public.')
  if ([403, 429].includes(response.status))
    throw Error('GitHub is limiting requests. Try again later or enter the project manually.')
  if (!response.ok) throw Error('GitHub could not load that repository. Try again later.')
  const repo = await response.json()
  const canonical = repositoryPath('https://github.com/' + repo.full_name)
  if (!canonical || canonical !== repo.full_name || repo.private !== false)
    throw Error('Only public GitHub repositories are supported.')
  const project: ProjectSuggestion = { Link: 'https://github.com/' + canonical }
  const homepage =
    typeof repo.homepage === 'string' ? destination('Live site', repo.homepage) : undefined
  if (homepage && repositoryPath(homepage)?.toLowerCase() !== canonical.toLowerCase())
    project['Live site'] = homepage
  const name = canonical.split('/')[1].replace(/[-_]+/g, ' ').trim()
  project['Project name'] = name
    ? name.replace(/(^|\s)[a-z]/g, (s) => s.toUpperCase())
    : canonical.split('/')[1]
  const start = parseDates(String(repo.created_at).slice(0, 7))?.start
  const end = parseDates(String(repo.pushed_at).slice(0, 7))?.start
  if (start && end && repo.created_at <= repo.pushed_at) {
    project.Dates = formatDates({
      start,
      end: start.year === end.year && start.month === end.month ? undefined : end,
    })
  }
  // Optional enrichment may fail independently (empty repositories, missing README, rate limits).
  let description = typeof repo.description === 'string' ? repo.description.trim() : ''
  const [languages, summary] = await Promise.all([
    fetch(api + '/languages', options)
      .then(async (r) =>
        r.ok
          ? Object.entries(await r.json())
              .filter(([, bytes]) => typeof bytes === 'number' && bytes > 0)
              .sort((a, b) => Number(b[1]) - Number(a[1]))
              .slice(0, 4)
              .map(([lang]) => lang)
          : [],
      )
      .catch(() => []),
    description
      ? ''
      : fetch(api + '/readme', { ...options, headers: { Accept: 'application/vnd.github.raw+json' } })
          .then(async (r) => (r.ok ? readmeSummary(await r.text()) : ''))
          .catch(() => ''),
  ])
  signal.throwIfAborted()
  description ||= summary
  const tech = languages.length ? languages.join(', ') : repo.language
  const details = [description, tech ? 'Languages: ' + tech : ''].filter(Boolean).join('\n')
  if (details) project.Details = details
  return project
}
