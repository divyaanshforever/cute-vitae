// Keep the original listing with the user's reviewed breakdown, outside the printable document.
export const groups = {
  required: 'Requirements',
  preferred: 'Nice to have',
  responsibilities: 'Responsibilities',
} as const
type Group = keyof typeof groups
export type Job = Record<Group, string> & { description: string; skills: string; location: string }
export const jobLimit = 30000
export function validJob(value: unknown): value is Job {
  if (!value || typeof value !== 'object') return false
  return ['description', 'location', 'skills', ...Object.keys(groups)].every(
    (key) => typeof (value as Record<string, unknown>)[key] === 'string',
  )
}

const sections: [Group, RegExp][] = [
  [
    'preferred',
    /^(?:preferred(?: qualifications| skills| requirements)?|nice[- ]to[- ]haves?|good to have|bonus(?: points)?|desirable(?: skills)?|optional)(?=\s*[:–—-]|$)/i,
  ],
  [
    'required',
    /^(?:(?:minimum |basic |required |key )?(?:requirements|qualifications|skills|experience|technical skills)|must[- ]haves?|required|what you(?:’|')ll need|what we(?:’re| are|'re) looking for|who you are)(?=\s*[:–—-]|$)/i,
  ],
  [
    'responsibilities',
    /^(?:(?:your |key |main )?responsibilities|duties|what you(?:’ll| will|'ll) do|day to day|the role)(?=\s*[:–—-]|$)/i,
  ],
]
// Terms are mentions, never proof of a qualification or a candidate's experience.
const terms = [
  'React',
  'React Native',
  'TypeScript',
  'JavaScript',
  'Next.js',
  'Node.js',
  'Vue.js',
  'Angular',
  'HTML',
  'CSS',
  'Tailwind CSS',
  'REST APIs',
  'GraphQL',
  'Git',
  'GitHub',
  'SQL',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'Python',
  'Java',
  'C++',
  'C#',
  '.NET',
  'Swift',
  'Kotlin',
  'Rust',
  'Docker',
  'Kubernetes',
  'AWS',
  'Azure',
  'Google Cloud',
  'CI/CD',
  'Linux',
  'Figma',
  'Sketch',
  'Adobe Illustrator',
  'Photoshop',
  'Prototyping',
  'User research',
  'Usability testing',
  'Design systems',
  'Accessibility',
  'UX',
  'UI',
  'Excel',
  'Tableau',
  'Power BI',
  'Data analysis',
  'Machine learning',
  'Salesforce',
  'SEO',
  'Content writing',
  'Social media',
  'Project management',
  'Event planning',
  'Communication',
  'Leadership',
  'Teamwork',
  'Collaboration',
  'Customer service',
  'Public speaking',
  'Budgeting',
]
const aliases: Record<string, string> = {
  'react.js': 'React',
  reactjs: 'React',
  nodejs: 'Node.js',
  nextjs: 'Next.js',
  vuejs: 'Vue.js',
  'rest api': 'REST APIs',
  'design system': 'Design systems',
  'react native': 'React Native',
  'communication skills': 'Communication',
  'restful apis': 'REST APIs',
  'restful api': 'REST APIs',
  'amazon web services': 'AWS',
  'google cloud platform': 'Google Cloud',
  'user experience': 'UX',
  'user interface': 'UI',
  'continuous integration/continuous delivery': 'CI/CD',
  'usability tests': 'Usability testing',
  'usability test': 'Usability testing',
  prototype: 'Prototyping',
  prototypes: 'Prototyping',
  prototyped: 'Prototyping',
  k8s: 'Kubernetes',
  postgres: 'PostgreSQL',
  js: 'JavaScript',
  ts: 'TypeScript',
}
const names = new Map(terms.map((term) => [term.toLowerCase(), term]))
for (const [key, value] of Object.entries(aliases)) names.set(key, value)
const pattern = Array.from(names.keys())
  .sort((a, b) => b.length - a.length)
  .map((t) => t.replace(/[.+]/g, '\\$&'))
  .join('|')
export const mentions = new RegExp('(?<![a-z0-9_])(' + pattern + ')(?![a-z0-9_])', 'gi')

export function isKnownSkill(term: string) {
  return names.has(term.toLowerCase())
}

export function skillName(term: string) {
  return names.get(term.toLowerCase()) ?? term
}

export function parseJob(description: string) {
  const lines = description
    .split(/\r\n?|\n|[•▪●]/)
    .map((s) =>
      s
        .trim()
        .replace(/^(?:[-*–—]+|\d+[.)])\s+/, '')
        .replaceAll('**', '')
        .trim(),
    )
    .filter(Boolean)
  const result = { company: '', role: '', location: '' }
  const rows: Record<Group, Set<string>> = {
    required: new Set(),
    preferred: new Set(),
    responsibilities: new Set(),
  }
  let section: Group | undefined
  let skip = false
  const content: string[] = []
  for (const [i, line] of lines.entries()) {
    const meta = line.match(
      /^(company|employer|organization|role|position|job title|title|location)\s*[:–—-]\s*(.+)$/i,
    )
    if (meta) {
      const key = /company|employer|organization/i.test(meta[1])
        ? 'company'
        : /location/i.test(meta[1])
          ? 'location'
          : 'role'
      result[key] ||= meta[2].trim()
      section = undefined
      continue
    }
    if (i === 0 && line.length <= 110 && !/[.!?]$/.test(line)) {
      const header = line.match(/^([^:]+?)\s+(?:at|@)\s+(?!least\b)(.+)$/i)
      if (header) {
        result.role = header[1]
        result.company = header[2]
        continue
      }
      if (
        /\b(?:engineer|developer|manager|designer|analyst|scientist|coordinator|specialist|intern|assistant|lead|writer|consultant|accountant|researcher|associate|architect|director|teacher|nurse|recruiter)(?:\s*\([^)]*\))?$/i.test(
          line,
        ) &&
        !line.includes(':')
      ) {
        result.role = line
        continue
      }
    }
    if (
      /^(?:about (?:us|the company)|benefits|what we offer|perks|how to apply|equal opportunity|our benefits)(?:\s*[:–—-]|$)/i.test(
        line,
      )
    ) {
      skip = true
      section = undefined
      continue
    }
    if (/^(?:salary|compensation|pay range)\s*:/i.test(line)) continue
    let body = line
    const heading = sections.find(([, re]) => re.test(line))
    if (heading) {
      skip = false
      section = heading[0]
      body = line.replace(heading[1], '').replace(/^\s*[:–—-]\s*/, '')
    } else if (line.endsWith(':')) {
      section = undefined
      skip = false
      continue
    }
    if (skip || !body) continue
    content.push(body)
    for (const sentence of body.split(/(?<=[.!?])\s+|;\s*/)) {
      const item = sentence.trim()
      if (!item) continue
      const target = /\b(preferred|optional|a plus|nice[- ]to[- ]have|bonus|not required)\b/i.test(item)
        ? 'preferred'
        : /\b(must|required|minimum|need to|at least)\b/i.test(item)
          ? 'required'
          : (section ??
            (/^(?:you will|you'll|you’ll|build|develop|design|manage|lead|create|maintain|collaborate|support|work with|organize|run)\b/i.test(
              item,
            )
              ? 'responsibilities'
              : undefined))
      if (target) rows[target].add(item)
    }
  }
  const skills = new Set<string>()
  for (const match of [result.role, ...content].join(' ').matchAll(mentions))
    skills.add(skillName(match[0]))
  const job: Job = {
    description,
    location: result.location,
    skills: [...skills].join(', '),
    required: [...rows.required].join('\n'),
    preferred: [...rows.preferred].join('\n'),
    responsibilities: [...rows.responsibilities].join('\n'),
  }
  return { role: result.role, company: result.company, job }
}
