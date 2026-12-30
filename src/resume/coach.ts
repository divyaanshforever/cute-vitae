import type { Kind } from './model'

// Only shorten wording. Never infer an outcome, number, or larger role.
const phrases: [RegExp, string][] = [
  [/\bin order to\b/gi, 'to'],
  [/\bwas responsible for managing\b/gi, 'managed'],
  [/\bwas responsible for organizing\b/gi, 'organized'],
  [/\bwas responsible for designing\b/gi, 'designed'],
  [/\bwas responsible for developing\b/gi, 'developed'],
  [/\butilized\b/gi, 'used'],
  [/\bworked together with\b/gi, 'collaborated with'],
  [/\bhelped to\b/gi, 'helped'],
  [/\bon a daily basis\b/gi, 'daily'],
]
export function tighten(text: string) {
  return phrases.reduce(
    (value, [pattern, short]) =>
      value.replace(pattern, (match) =>
        /^[A-Z]/.test(match) ? short[0].toUpperCase() + short.slice(1) : short,
      ),
    text,
  )
}

export const targets = {
  'GitHub activity':'',
  Profile: 'Professional title',
  Experience: 'Highlights',
  Projects: 'Details',
  Education: 'Details',
  Summary: 'Summary',
  Skills: 'Skills',
  Certifications: 'Certificate',
  Languages: 'Language',
  Awards: 'Details',
  Custom: 'Details',
} as const satisfies Record<Kind, string>

export type Answer =
  'action' | 'personal' | 'tools' | 'audience' | 'result' | 'specialty' | 'example' | 'more'
export type Answers = Partial<Record<Answer, string>>
type Question = { key: Answer; title: string; hint: string; placeholder: string }
const opening: Record<Kind, string> = {
  'GitHub activity':'',
  Profile: 'What role are you targeting?',
  Experience: 'What did you work on?',
  Projects: 'What did you build or deliver?',
  Summary: 'How would you describe your work?',
  Education: 'What did you do during your studies?',
  Skills: 'Which skills do you use most?',
  Certifications: 'What is the official certificate name?',
  Languages: 'Which language do you speak?',
  Awards: 'What work earned this award?',
  Custom: 'What did you contribute?',
}
const groupWork = /\b(we|our team|my team|helped|assisted|contributed|part of a team)\b/i
const digital = /\b(app|website|web site|platform|api|software|bot|dashboard|tool|application|site)\b/i

export function questions(kind: Kind, a: Answers): Question[] {
  const action = a.action?.trim() ?? ''
  const first: Question = {
    key: 'action',
    title: opening[kind],
    hint: 'Start with one thing you did, in your own words.',
    placeholder: 'I organized a workshop for new students',
  }
  if (kind === 'Certifications' || kind === 'Languages')
    return [
      {
        ...first,
        hint: 'Keep the exact name. Add the other details in Edit.',
        placeholder: kind === 'Languages' ? 'French' : 'Professional Cloud Architect',
      },
    ]
  if (kind === 'Profile')
    return [
      {
        ...first,
        hint: 'Use a job title you would be comfortable explaining.',
        placeholder: 'Product designer',
      },
      {
        key: 'specialty',
        title: 'What’s your specialty?',
        hint: 'Use a short phrase that will help someone understand your focus.',
        placeholder: 'Accessible mobile interfaces',
      },
    ]
  if (kind === 'Skills')
    return [
      {
        ...first,
        hint: 'Separate skills with commas or line breaks.',
        placeholder: 'TypeScript, React, CSS',
      },
      {
        key: 'more',
        title: 'What else have you used hands-on?',
        hint: 'Include methods or tools you can demonstrate. I’ll remove repeated items.',
        placeholder: 'Playwright, accessibility testing',
      },
    ]
  if (kind === 'Summary')
    return [
      {
        ...first,
        hint: 'Start with your role and the work you want to be known for.',
        placeholder: 'I am a designer working on mobile apps',
      },
      {
        key: 'specialty',
        title: 'What do you specialize in?',
        hint: 'Name a specific area of expertise.',
        placeholder: 'Accessible checkout flows',
      },
      {
        key: 'example',
        title: 'What’s one example that shows it?',
        hint: 'Describe an accomplishment you can back up.',
        placeholder: 'I redesigned checkout for screen reader users',
      },
    ]
  const tech = digital.test(action)
  if (tech || kind === 'Projects') first.placeholder = 'I made a website for my college coding club'
  const list = [first]
  if (groupWork.test(action))
    list.push({
      key: 'personal',
      title: 'Which part was yours?',
      hint: 'Describe your own task. The team contribution will stay in the draft.',
      placeholder: 'I designed the registration form',
    })
  if (!/\b(using|utilizing|with the help of|built with|written in)\b/i.test(action))
    list.push({
      key: 'tools',
      title: tech ? 'Which technologies did you use?' : 'How did you do it?',
      hint: 'Name the tools or methods you actually used.',
      placeholder: tech ? 'React, TypeScript' : 'Peer mentoring, weekly demos',
    })
  if (tech && !/\b\d[\d,+]*\s+(users|people|students|members|customers)\b/i.test(action))
    list.push({
      key: 'audience',
      title: 'Who used it?',
      hint: 'Name the users. Include a count only if you know it.',
      placeholder: '200+ club members',
    })
  list.push({
    key: 'result',
    title:
      kind === 'Education'
        ? 'What did you learn or produce?'
        : tech
          ? 'What changed for those users?'
          : 'What changed as a result?',
    hint: 'Describe the outcome in a sentence. A clear change is enough without numbers.',
    placeholder: tech
      ? 'Members could register for events online'
      : 'New students could run their first workshop',
  })
  return list
}

const clean = (s = '') => s.trim().replace(/\s+/g, ' ').replace(/[.]+$/, '')
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
function sentence(value: string) {
  return value && (/[.!?]$/.test(value) ? value : value + '.')
}
function contribution(value: string) {
  let text = tighten(clean(value))
    .replace(/^i\s+(?!(?:am|was|have|did|do|can|will|would|could|had)\b)/i, '')
    .replace(/^i (was responsible for|am responsible for) /i, 'Responsible for ')
    .replace(/^i have (built|managed|created|designed|developed)\b/i, '$1')
    .replace(
      /^made (a |an |the )?(website|web site|app|dashboard|platform|bot|tool|application)\b/i,
      'Built $1$2',
    )
    .replace(/^made (a |an |the )?(presentation|guide|report|poster|video)\b/i, 'Created $1$2')
    .replace(/^did (?:the )?research on\b/i, 'Researched')
    .replace(/^took care of\b/i, 'Handled')
    .replace(/^was part of (?:a |the )team that /i, 'Contributed to a team that ')
  if (/^we /i.test(text)) text = text.replace(/^we /i, 'Our team ')
  return cap(text)
}

function joinTools(raw: string) {
  const parts = raw
    .split(/[,;\n]+/)
    .map((x) => x.trim())
    .filter(Boolean)
  if (parts.length < 2) return parts.join('')
  return parts.slice(0, -1).join(', ') + (parts.length > 2 ? ', and ' : ' and ') + parts.at(-1)
}
export function suggest(kind: Kind, answers: Answers): string[] {
  // Ignore stale answers when an edit changes which questions are relevant.
  const a: Answers = {}
  for (const { key } of questions(kind, answers)) {
    const value = answers[key]?.trim()
    if (value) a[key] = value
  }
  if (!a.action) return []
  if (kind === 'Languages' || kind === 'Certifications') return [a.action]
  if (kind === 'Skills') {
    const list = [a.action, a.more ?? '']
      .join(',')
      .split(/[,;\n·]+/)
      .map((x) => x.trim())
      .filter(Boolean)
    const unique = list.filter(
      (x, i) => list.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i,
    )
    return [unique.join(' · '), unique.join(', ')]
  }
  const focus = clean(a.specialty).replace(
    /^(?:i (?:specialize|specialise) in|specializing in|focused on) /i,
    '',
  )
  const role = clean(a.action).replace(/^i(?: am|['’]m) (?:an? )?/i, '')
  if (kind === 'Profile') return [cap(role) + (focus ? ' · ' + cap(focus) : '')]
  if (kind === 'Summary') {
    const intro = role === clean(a.action) ? contribution(role) : cap(role)
    return [
      [
        sentence(intro),
        focus && sentence('Specialty: ' + focus),
        a.example && sentence(contribution(a.example)),
      ]
        .filter(Boolean)
        .join(' '),
    ]
  }
  const work = contribution(a.action)
    .replace(/^Built a website for my (.+?) club$/i, 'Built the $1 club’s website')
    .replace(/^Made (a|an) /i, 'Created $1 ')
  const personal = a.personal ? contribution(a.personal) : ''
  const tools = joinTools(
    (a.tools ?? '').replace(/^(?:i (?:used|utilized)|using|with)\s+/i, '').replace(/\.$/, ''),
  )
  const method = tools ? (/^i |^we /i.test(tools) ? '. ' + contribution(tools) : ' using ' + tools) : ''
  const user = clean(a.audience).replace(/^(?:used by|by) /i, '')
  const audience = /^\d[\d,+]*$/.test(user) ? user + (user === '1' ? ' user' : ' users') : user
  const fullSentence = /\b(used|use|uses|accessed|visited|signed|were|was|could|can|are|is)\b/i.test(
    audience,
  )
  const reach = audience && !fullSentence ? ', reaching ' + audience : ''
  const result = a.result ? sentence(contribution(a.result)) : ''
  const combine = (items: string[]) => items.filter(Boolean).join(' ')
  const detail = personal
    ? [sentence(work + reach), sentence(personal + method)]
    : [sentence(work + method + reach)]
  if (fullSentence) detail.push(sentence(cap(audience)))
  const options = [combine([...detail, result])]
  if (result) options.push(combine([result, ...detail]))
  else if (audience)
    options.push(
      combine([
        fullSentence ? sentence(cap(audience)) : sentence(cap(audience) + ' used it'),
        sentence(work + (personal ? '' : method)),
        personal ? sentence(personal + method) : '',
      ]),
    )
  return [...new Set(options)]
}
