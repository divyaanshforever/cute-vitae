import { memo } from 'react'
import { dayMs, iso, statistics, type Activity } from '../resume/activity'
import './activity.css'

export const greens = ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39']
export function shades(palette: Activity['palette'], accent: string) {
  if (palette === 'GitHub') return greens
  const color = palette === 'Mono' ? '#202329' : accent
  return [6, 25, 49, 73, 100].map(
    (percent) => 'color-mix(in srgb, ' + color + ' ' + percent + '%, white)',
  )
}
const label = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const month = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' })
export const ActivityGraph = memo(function ActivityGraph({
  data,
  accent,
  links,
  editing,
}: {
  data?: Activity
  accent: string
  links: boolean
  editing: boolean
}) {
  if (!data)
    return (
      <>
        <div className="category">GitHub activity</div>
        <span className="placeholder">+ Load your contribution graph</span>
      </>
    )
  const { login, start, counts, levels, palette } = data
  const { total, days, streak } = statistics(counts)
  const colors = shades(palette, accent)
  const first = Date.parse(start)
  const offset = new Date(first).getUTCDay()
  const weeks = Math.max(53, Math.ceil((offset + counts.length) / 7))
  const end = first + (counts.length - 1) * dayMs
  const url = 'https://github.com/' + login
  const dates = label.format(first) + ' – ' + label.format(end)
  const months = counts.flatMap((_, i) => {
    const t = first + i * dayMs
    if (new Date(t).getUTCDate() !== 1 && i !== 0) return []
    const week = Math.floor((i + offset) / 7)
    if (week > weeks - 3 || (i > 0 && week < 3)) return []
    return [
      <span key={i} style={{ left: (week * 100) / weeks + '%' }}>
        {month.format(t)}
      </span>,
    ]
  })
  return (
    <div className="ghContent">
      <div className="ghHeading">
        <div className="category">GitHub activity</div>
        {data.link &&
          (links ? (
            <a href={url} target="_blank" rel="noopener noreferrer">
              github.com/{login} ↗
            </a>
          ) : (
            <span>github.com/{login}</span>
          ))}
      </div>
      {(data.total || data.days || data.streak) && (
        <div className="ghStats">
          {data.total && (
            <span>
              <b>{total.toLocaleString('en-US')}</b> {total === 1 ? 'contribution' : 'contributions'}
            </span>
          )}
          {data.days && (
            <span>
              <b>{days}</b> active {days === 1 ? 'day' : 'days'}
            </span>
          )}
          {data.streak && (
            <span>
              Longest streak <b>{streak}</b> {streak === 1 ? 'day' : 'days'}
            </span>
          )}
        </div>
      )}
      <div className="ghMonths">{months}</div>
      <svg
        className="ghGrid"
        viewBox={'0 0 ' + weeks * 10 + ' 70'}
        role="img"
        aria-label={total + ' contributions, ' + dates}
      >
        {counts.map((count, i) => (
          <rect
            key={i}
            x={Math.floor((offset + i) / 7) * 10}
            y={((i + offset) % 7) * 10}
            width="8.4"
            height="8.4"
            rx="1.6"
            fill={colors[levels[i]]}
          >
            <title>
              {iso(first + i * dayMs) +
                ' · ' +
                count +
                (count === 1 ? ' contribution' : ' contributions')}
            </title>
          </rect>
        ))}
      </svg>
      <div className="ghFooter">
        <span>{dates}</span>
        <span>
          Less{' '}
          {colors.map((color) => (
            <i key={color} style={{ background: color }} />
          ))}{' '}
          More
        </span>
      </div>
      {editing && !data.include && <span className="ghOmitted">Studio only · excluded from PDF</span>}
    </div>
  )
})
