import type { CSSProperties } from 'react'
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
export function Paper({
  doc,
  active,
  select,
}: {
  doc: Resume
  active?: string
  select?: (id: string) => void
}) {
  const rows = doc.items.filter((i) => select || hasData(i))
  return (
    <article
      className={'paper ' + doc.template}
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
        const meta = rest
          .filter((k) => k !== bodyKey && k !== 'Dates')
          .map((k) => v[k])
          .filter(Boolean)
          .join('  ·  ')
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
                  <span>{v.Dates}</span>
                </div>
              )}
              {subtitle && <div className="subtitle">{subtitle}</div>}
              {meta && <div className="meta">{meta}</div>}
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
        return select ? (
          <button
            key={id}
            className={className}
            aria-label={'Edit ' + kind + ' ' + (title || '')}
            onClick={() => select(id)}
          >
            {content}
          </button>
        ) : (
          <div key={id} className={className}>
            {content}
          </div>
        )
      })}
    </article>
  )
}
