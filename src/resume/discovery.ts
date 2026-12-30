import { entry, type Entry, type Resume } from './model'

export const activities = {
  club: {
    name: 'Clubs & events',
    cue: 'Planned a meetup or ran a campus workshop?',
    verbs: ['Organized', 'Facilitated', 'Designed materials for', 'Helped organize'],
    title: 'Design club coordinator',
    topic: 'design',
    audience: 'students',
    skills: ['Event planning', 'Facilitation', 'Teamwork'],
  },
  project: {
    name: 'Personal projects',
    cue: 'Built a website, an app or something for a friend?',
    verbs: ['Built', 'Designed', 'Tested', 'Contributed to'],
    title: 'Community garden map',
    topic: 'an interactive map of local gardens',
    audience: 'neighbors',
    skills: ['Prototyping', 'User research', 'Problem solving'],
  },
  teaching: {
    name: 'Teaching & tutoring',
    cue: 'Helped a classmate or taught a new skill?',
    verbs: ['Taught', 'Co-taught', 'Prepared materials for', 'Assisted with'],
    title: 'Peer tutor',
    topic: 'algebra',
    audience: 'classmates',
    skills: ['Mentoring', 'Communication', 'Lesson planning'],
  },
  community: {
    name: 'Online communities',
    cue: 'Welcomed members or moderated a group?',
    verbs: ['Moderated', 'Managed', 'Supported', 'Helped launch'],
    title: 'Community moderator',
    topic: 'a coding community on Discord',
    audience: 'members',
    skills: ['Moderation', 'Conflict resolution', 'Community building'],
  },
  volunteer: {
    name: 'Volunteering',
    cue: 'Helped a charity, school or neighborhood group?',
    verbs: ['Coordinated', 'Supported', 'Organized', 'Helped deliver'],
    title: 'Volunteer',
    topic: 'a winter clothing drive',
    audience: 'families',
    skills: ['Logistics', 'Outreach', 'Teamwork'],
  },
  other: {
    name: 'Something else',
    cue: 'Took on a responsibility outside a formal job?',
    verbs: ['Created', 'Improved', 'Supported', 'Coordinated'],
    title: 'Family business assistant',
    topic: 'an inventory system',
    audience: 'staff',
    skills: ['Organization', 'Collaboration', 'Problem solving'],
  },
} as const
export type Activity = keyof typeof activities
export type Story = {
  activity: Activity
  verb: string
  title: string
  organization: string
  topic: string
  dates: string
  unit: string
  count: string
  audience: string
  result: string
  skills: string[]
  destination: 'Experience' | 'Projects'
}
export function startStory(activity: Activity): Story {
  return {
    activity,
    verb: '',
    title: '',
    organization: '',
    topic: '',
    dates: '',
    unit: activity === 'club' ? 'workshop' : activity === 'teaching' ? 'lesson' : '',
    count: '',
    audience: '',
    result: '',
    skills: [],
    destination: activity === 'project' ? 'Projects' : 'Experience',
  }
}
const trim = (value: string) => value.trim().replace(/[.]+$/, '')
export function composeStory(s: Story) {
  const subject = trim(s.topic)
  if (!s.verb || !subject) return ''
  const noun = s.unit
  const count = noun ? s.count : ''
  const object = noun ? noun + (count === '1' ? '' : 's') : ''
  const raw = trim(s.audience).replace(/^(?:for|with) +/i, '')
  const audience = /^[1-9][0-9]*$/.test(raw) ? raw + (raw === '1' ? ' person' : ' people') : raw
  const who = audience ? (s.activity === 'community' ? 'with ' : 'for ') + audience : ''
  const organization =
    s.destination === 'Projects' && s.organization.trim() ? 'at ' + s.organization.trim() : ''
  const line = [s.verb, count, subject, object, who, organization].filter(Boolean).join(' ')
  const result = s.result.trim()
  return (
    line +
    '.' +
    (result
      ? ' ' + result.charAt(0).toUpperCase() + result.slice(1) + (/[.!?]$/.test(result) ? '' : '.')
      : '')
  )
}
export function discoveredEntries(s: Story, description: string): Entry[] {
  const title = s.title.trim()
  const row =
    s.destination === 'Projects'
      ? entry('Projects', { 'Project name': title, Details: description.trim() })
      : entry('Experience', {
          'Job title': title,
          Company: s.organization.trim(),
          Highlights: description.trim(),
        })
  if (s.dates) row.values.Dates = s.dates
  return s.skills.length ? [row, entry('Skills', { Skills: s.skills.join(' · ') })] : [row]
}
export function insertEntries(doc: Resume, rows: Entry[]): Resume {
  const items = doc.items.slice()
  for (const row of rows) {
    const last = items.findLastIndex(
      (item) => item.kind === (row.kind === 'GitHub activity' ? 'Projects' : row.kind),
    )
    items.splice(last < 0 ? items.length : last + 1, 0, row)
  }
  return { ...doc, items }
}
