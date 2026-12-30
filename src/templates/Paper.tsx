import { ActivityGraph } from './ActivityGraph'
import type { Finding } from '../resume/checkup'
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
  if (item.kind === 'GitHub activity') return !!item.activity?.include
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
  children,
  review,
}: {
  doc: Resume
  children?: React.ReactNode
  links?: boolean
  review?: { findings: Finding[]; open: (f: Finding) => void }
  active?: string
  select?: (id: string) => void
}) {
  const rows = doc.items.filter((i) => select || hasData(i) || (i.kind === 'Profile' && doc.photo))
  return (
    <article
      className={'paper ' + doc.template + (doc.compact ? ' compact' : '')}
      data-font={doc.font}
      data-size={doc.size}
      style={{ '--accent': colors[doc.color] } as CSSProperties}
    >
      {rows.map((item, index) => {
        const { kind, values: v, id } = item
        const [first, second, ...rest] = fields[kind]
        const bodyKey = fields[kind].find((k) =>
          ['Summary', 'Highlights', 'Details', 'Skills'].includes(k),
        )
        const title = kind === 'Custom' ? v.Heading : first === bodyKey ? '' : v[first]
        const project = kind === 'Projects'
        const subtitleField = project && !v['Live site']?.trim() ? 'Link' : second
        const subtitle =
          kind === 'Custom' || !subtitleField || subtitleField === bodyKey ? '' : v[subtitleField]
        const meta = rest.filter(
          (k) => k !== bodyKey && k !== 'Dates' && !(project && k === 'Link') && v[k]?.trim(),
        )
        const extraLink =
          project &&
          subtitleField === 'Live site' &&
          v.Link?.trim() &&
          (!destination('Link', v.Link) ||
            destination('Link', v.Link) !== destination('Live site', subtitle))
        const duration =
          v.Dates && ['Experience', 'Education', 'Projects'].includes(kind)
            ? timing(v.Dates).duration
            : undefined
        const heading = kind === 'Custom' ? v[first] || 'Additional information' : kind
        const profile = kind === 'Profile'
        const show = !profile && (kind === 'Custom' || rows[index - 1]?.kind !== kind)
        const marks = review?.findings.filter((f) => f.id === id && f.action !== 'match') ?? []
        function pin(f: Finding, value?: string) {
          return (
            <button
              key={f.key}
              className={'checkPin' + (f.blocking ? ' invalidPin' : '')}
              aria-label={
                'Review ' +
                f.title +
                ' · ' +
                kind +
                ' · ' +
                f.field +
                (f.line !== undefined ? ' line ' + (f.line + 1) : '')
              }
              onClick={() => review?.open(f)}
            >
              {value}
              <em>{review!.findings.indexOf(f) + 1}</em>
            </button>
          )
        }
        function marked(field: string, value: string, normal: React.ReactNode, line?: number) {
          const hits = marks.filter((f) => f.field === field && f.line === line)
          return hits.length ? (
            <>{hits.map((hit, n) => pin(hit, n === 0 ? value : undefined))}</>
          ) : (
            normal
          )
        }
        const content = (
          <>
            {show && <div className="category">{heading}</div>}
            <div className="entry">
              {(title || v.Dates) && (
                <div className="job">
                  <b>{title && marked(kind === 'Custom' ? 'Heading' : first, title, title)}</b>
                  <span>
                    {marked('Dates', v.Dates, v.Dates)}
                    {duration && ' · ' + duration}
                  </span>
                </div>
              )}
              {subtitle && (
                <div className="subtitle">
                  {marked(subtitleField!, subtitle, contact(subtitleField!, subtitle, links))}
                </div>
              )}
              {!!meta.length && (
                <div className="meta">
                  {meta.map((k, i) => (
                    <Fragment key={k}>
                      {i > 0 && '  ·  '}
                      {marked(k, v[k], contact(k, v[k], links))}
                    </Fragment>
                  ))}
                </div>
              )}
              {bodyKey && v[bodyKey] && (
                <div className="prose">
                  {review
                    ? v[bodyKey].split('\n').map((line, n) => (
                        <Fragment key={n}>
                          {n > 0 && '\n'}
                          {marked(bodyKey, line, line, n)}
                        </Fragment>
                      ))
                    : v[bodyKey]}
                </div>
              )}
              {extraLink && (
                <div className="meta projectSource">
                  {marked('Link', v.Link, contact('Link', v.Link, links))}
                </div>
              )}
              {marks
                .filter((f) => !v[f.field]?.trim() && !(f.field === 'Dates' && title))
                .map((f) => pin(f, '+ ' + f.field))}
              {!hasData(item) && select && !marks.length && (
                <span className="placeholder">+ Add {profile ? 'your name' : kind.toLowerCase()}</span>
              )}
            </div>
          </>
        )
        const className =
          'block ' +
          (profile ? (doc.photo ? 'profile withPhoto ' : 'profile ') : '') +
          (kind === 'GitHub activity' ? 'ghBlock ' : '') +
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
            {kind === 'GitHub activity' ? (
              <ActivityGraph
                data={item.activity}
                accent={colors[doc.color]}
                links={links}
                editing={!!select}
              />
            ) : (
              content
            )}
            {profile &&
              doc.photo &&
              (doc.photo === 'blank' ? (
                <span className="passportSlot" role="img" aria-label="Blank photo space" />
              ) : (
                <img className="passportSlot" src={doc.photo} alt="Profile photograph" />
              ))}
          </div>
        )
      })}
      {children}
    </article>
  )
}
