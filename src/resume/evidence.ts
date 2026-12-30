import { isKnownSkill, groups, mentions, skillName, type Job } from './jobs'
import type { Resume, Kind } from './model'

export type Level = 'example' | 'mention' | 'related' | 'missing'
export type Source = {
  entryId: string
  section: string
  text: string
  start: number
  end: number
  level: Exclude<Level, 'missing'>
}
export type Match = {
  listing?: { label: string; text: string }
  skill: string
  level: Level
  sources: Source[]
  requirements: string[]
}

// A nearby technology can prompt a review, but cannot establish the requested skill.
const related: Record<string, string[]> = {
  React: ['React Native', 'Next.js'],
  JavaScript: ['TypeScript', 'Node.js', 'React'],
  SQL: ['PostgreSQL', 'MySQL'],
  CSS: ['Tailwind CSS'],
  Git: ['GitHub'],
  'Project management': ['Event planning'],
  'User research': ['Usability testing'],
}
const searchFields: Record<Kind, string[]> = {
  'GitHub activity':[],
  Profile: ['Professional title'],
  Summary: ['Summary'],
  Experience: ['Job title', 'Highlights'],
  Projects: ['Project name', 'Details'],
  Skills: ['Skills'],
  Education: ['Degree', 'Details'],
  Certifications: ['Certificate'],
  Languages: ['Language'],
  Awards: ['Award', 'Details'],
  Custom: ['Heading', 'Details'],
}
const action =
  /\b(?:built|created|developed|implemented|designed|prototyped|integrated|used|deployed|managed|maintained|led|delivered|organized|coordinated|improved|reduced|increased|wrote|automated|tested|facilitated|taught|migrated|launched|conducted|analyzed|collaborated|shipped|optimized|configured|maintaining|building|developing|using|designing|deploying|build|design(?! systems?\b)|develop|manage|maintain|use|run|ran)\b/i
const uncertain =
  /\b(?:no|not|never|without|lack|lacking|(?<!machine )learning|hoping|seeking|aspiring|plan to|want to|interested in|unfamiliar|haven['’]t|didn['’]t)\b/i
const rank = { example: 0, mention: 1, related: 2, missing: 3 }

function literal(term: string) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')
  return new RegExp('(?<![\\p{L}\\p{N}_])' + escaped + '(?![\\p{L}\\p{N}_])', 'iu')
}
export function matchSkills(doc: Resume, job: Job): Match[] {
  const targets = new Map<string, Match>()
  for (const name of job.skills.split(',')) {
    const skill = skillName(name.trim())
    const key = skill.toLowerCase()
    if (skill && !targets.has(key))
      targets.set(key, { skill, level: 'missing', sources: [], requirements: [] })
  }
  if (!targets.size) return []
  const custom = [...targets.keys()]
    .filter((key) => !isKnownSkill(key))
    .map((key) => ({ key, re: literal(key) }))
  function scan(text: string) {
    const hits = new Map<string, RegExpMatchArray>()
    for (const hit of text.matchAll(mentions)) {
      const key = skillName(hit[0]).toLowerCase()
      if (!hits.has(key)) hits.set(key, hit)
    }
    for (const { key, re } of custom) {
      const hit = text.match(re)
      if (hit) hits.set(key, hit)
    }
    return hits
  }
  for (const group of ['required', 'responsibilities', 'preferred'] as const) {
    const label = groups[group]
    for (const text of job[group].split(/\r?\n/)) {
      for (const key of scan(text).keys()) {
        const target = targets.get(key)
        if (!target) continue
        if (!target.requirements.includes(label)) target.requirements.push(label)
        target.listing ??= { label, text }
      }
    }
  }
  for (const row of doc.items) {
    for (const field of searchFields[row.kind]) {
      const value = row.values[field]
      if (!value) continue
      const title = row.values['Project name'] || row.values['Job title'] || row.values.Degree
      const section = [row.kind, title && title !== value ? title : ''].filter(Boolean).join(' · ')
      for (const part of value.split(/\r?\n|[•▪]|(?<=[.!?])\s+/)) {
        const text = part.trim()
        if (!text) continue
        const hits = scan(text)
        if (!hits.size) continue
        const example =
          (field === 'Highlights' || field === 'Details') && action.test(text) && !uncertain.test(text)
        for (const [key, target] of targets) {
          const direct = hits.get(key)
          const nearby = Object.hasOwn(related, target.skill)
            ? related[target.skill].map((name) => hits.get(name.toLowerCase())).find(Boolean)
            : undefined
          const hit = direct ?? nearby
          if (!hit || hit.index === undefined) continue
          const level = direct ? (example ? 'example' : 'mention') : 'related'
          target.sources.push({
            entryId: row.id,
            section,
            text,
            start: hit.index,
            end: hit.index + hit[0].length,
            level,
          })
          if (rank[level] < rank[target.level]) target.level = level
        }
      }
    }
  }
  for (const target of targets.values()) target.sources.sort((a, b) => rank[a.level] - rank[b.level])
  return [...targets.values()]
}
