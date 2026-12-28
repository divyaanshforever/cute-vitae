// Keep the v2 Dates string readable by older clients. Durations are derived, never stored.
const names = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]
export const months = names.map((name) => name.slice(0, 3))
export type Point = { year: number; month?: number }
export type Period = { start: Point; end?: Point | 'Present' }

function point(raw: string): Point | undefined {
  const value = raw.trim()
  const year = value.match(/^(?:(\w+)\.?[ /])?(\d{4})$/)
  const iso = value.match(/^(\d{4})-(\d{2})$/)
  if (!year && !iso) return
  const n = Number(year?.[2] ?? iso?.[1])
  if (n < 1900 || n > new Date().getFullYear() + 10) return
  const token = (year?.[1] ?? iso?.[2])?.toLowerCase()
  if (!token) return { year: n }
  const m = /^\d{1,2}$/.test(token)
    ? Number(token)
    : names.findIndex((name, i) =>
        [name, months[i], i === 8 ? 'Sept' : ''].some((x) => x.toLowerCase() === token),
      ) + 1
  if (m >= 1 && m <= 12) return { year: n, month: m }
}
export function parseDates(raw: string): Period | undefined {
  const value = raw.trim()
  const single = point(value)
  if (single) return { start: single }
  const range = value.match(
    /^(.+?)\s*(?:[–—-]|\bto\b)\s*((?:\w+\.?[ /])?\d{4}(?:-\d{2})?|present|current|now)$/i,
  )
  if (!range) return
  const start = point(range[1])
  const end = /^(present|current|now)$/i.test(range[2]) ? 'Present' : point(range[2])
  if (start && end) return { start, end }
}
function stamp(p: Point) {
  return (p.month ? months[p.month - 1] + ' ' : '') + p.year
}
export function formatDates({ start, end }: Period) {
  return stamp(start) + (end ? ' – ' + (end === 'Present' ? end : stamp(end)) : '')
}
export function timing(raw: string, now = new Date()): { error?: string; duration?: string } {
  if (!raw.trim()) return {}
  const period = parseDates(raw)
  if (!period) return { error: 'Choose a year or a start and end date.' }
  const { start, end } = period
  if (!end) return {}
  const finish =
    end === 'Present'
      ? { year: now.getFullYear(), month: start.month ? now.getMonth() + 1 : undefined }
      : end
  if (!!start.month !== !!finish.month) return { error: 'Choose both months or use years only.' }
  const elapsed = 12 * (finish.year - start.year) + (finish.month ?? 0) - (start.month ?? 0)
  if (elapsed < 0) return { error: 'The end date must be on or after the start date.' }
  if (!elapsed) return { duration: start.month ? 'Less than a month' : 'Less than a year' }
  const part = (n: number, label: string) => (n ? n + ' ' + label + (n === 1 ? '' : 's') : '')
  return {
    duration: [part(Math.floor(elapsed / 12), 'year'), part(elapsed % 12, 'month')]
      .filter(Boolean)
      .join(' '),
  }
}
