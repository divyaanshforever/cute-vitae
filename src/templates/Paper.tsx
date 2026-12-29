import { PenLine } from 'lucide-react'
import { destination } from '../resume/validation'
import { timing } from '../resume/dates'
import { Fragment, type CSSProperties } from 'react'
import { fields, colors, type Resume, type Entry } from '../resume/model'

export const example: Resume = {
  name: 'Maya Chen',
  template: 'Classic',
  color: 'Ink',
  items: [
    {
      id: 'a',
      kind: 'Profile',
      values: {
        'Full name': 'Maya Chen',
        'Professional title': 'Product designer',
        Location: 'Portland, OR',
        Email: 'maya@example.com',
        Website: 'maya.design',
      },
    },
    {
      id: 'b',
      kind: 'Summary',
      values: { Summary: 'I design thoughtful tools that help people do their best creative work.' },
    },
    {
      id: 'c',
      kind: 'Experience',
      values: {
        'Job title': 'Senior Product Designer',
        Company: 'Fieldwork',
        Dates: '2023 – Present',
        Highlights:
          'Simplified onboarding with a team of four engineers, helping 28% more customers finish setup.',
      },
    },
    {
      id: 'd',
      kind: 'Education',
      values: { Degree: 'BFA in Communication Design', School: 'Pacific College of Art', Dates: '2018' },
    },
    { id: 'e', kind: 'Skills', values: { Skills: 'Research  ·  Prototyping  ·  Design systems' } },
  ],
}
export function hasData(item: Entry) {
  return Object.values(item.values).some((v) => v.trim())
}
function contact(field: string, value: string, interactive: boolean) {
  const href = destination(field, value)
  if (!href || !interactive) return value
  const social = field === 'GitHub' || field === 'LinkedIn'
  const label = social ? field + ' ↗' : value
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={social ? field + ' profile' : undefined}
    >
      {label}
    </a>
  )
}
export function Paper({
  doc,
  active,
  select,
  links = true,
}: {
  doc: Resume
  links?: boolean
  active?: string
  select?: (id: string) => void
}) {
  const rows = doc.items.filter((i) => select || hasData(i))
  return (
    <article
      className={'paper ' + doc.template + (doc.compact ? ' compact' : '')}
      style={{ '--accent': colors[doc.color] } as CSSProperties}
    >
      {rows.map((item, index) => {
        const { kind, values: v, id } = item
        const [first, second, ...rest] = fields[kind]
        const bodyKey = fields[kind].find((k) =>
          ['Summary', 'Highlights', 'Details', 'Skills'].includes(k),
        )
        const title = kind === 'Custom' ? v.Heading : first === bodyKey ? '' : v[first]
        const subtitle = kind === 'Custom' || !second || second === bodyKey ? '' : v[second]
        const meta = rest.filter((k) => k !== bodyKey && k !== 'Dates' && v[k]?.trim())
        const duration =
          v.Dates && ['Experience', 'Education', 'Projects'].includes(kind)
            ? timing(v.Dates).duration
            : undefined
        const heading = kind === 'Custom' ? v[first] || 'Additional information' : kind
        const profile = kind === 'Profile'
        const show = !profile && (kind === 'Custom' || rows[index - 1]?.kind !== kind)
        const content = (
          <>
            {show && <div className="category">{heading}</div>}
            <div className="entry">
              {(title || v.Dates) && (
                <div className="job">
                  <b>{title}</b>
                  <span>
                    {v.Dates}
                    {duration && ' · ' + duration}
                  </span>
                </div>
              )}
              {subtitle && <div className="subtitle">{contact(second!, subtitle, links)}</div>}
              {!!meta.length && (
                <div className="meta">
                  {meta.map((k, i) => (
                    <Fragment key={k}>
                      {i > 0 && '  ·  '}
                      {contact(k, v[k], links)}
                    </Fragment>
                  ))}
                </div>
              )}
              {bodyKey && v[bodyKey] && <div className="prose">{v[bodyKey]}</div>}
              {!hasData(item) && select && (
                <span className="placeholder">+ Add {profile ? 'your name' : kind.toLowerCase()}</span>
              )}
            </div>
          </>
        )
        const className =
          'block ' +
          (profile ? 'profile ' : '') +
          (active === id ? 'selected ' : '') +
          (show ? 'first ' : '')
        return (
          <div key={id} className={className + (select ? ' editable' : '')}>
            {select && (
              <button
                type="button"
                className="selectSection"
                aria-label={'Edit ' + kind + ' ' + (title || '')}
                onClick={() => select(id)}
              >
                {active === id && <PenLine aria-hidden="true" />}
              </button>
            )}
            {content}
          </div>
        )
      })}
    </article>
  )
}
