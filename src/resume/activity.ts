export const dayMs = 86400000
export const palettes = ['GitHub', 'Accent', 'Mono'] as const
export const flags = {
  total: 'Contribution total',
  days: 'Active days',
  streak: 'Longest streak',
  link: 'Profile link',
  include: 'Include in PDF',
}
export const defaults = { total: true, days: true, streak: true, link: true, include: true }
export type Snapshot = {
  login: string
  period: string
  start: string
  counts: number[]
  levels: number[]
  updated: number
}
export type Activity = Snapshot & typeof defaults & { palette: (typeof palettes)[number] }
export const username = /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i
export const iso = (time: number) => new Date(time).toISOString().slice(0, 10)
export function range(period: string, time: number) {
  const now = new Date(time)
  const year = now.getUTCFullYear()
  const end = Date.UTC(year, now.getUTCMonth(), now.getUTCDate())
  if (period === 'rolling') {
    const previous = Date.UTC(year - 1, now.getUTCMonth(), now.getUTCDate())
    const leap = now.getUTCMonth() === 1 && now.getUTCDate() === 29
    return { start: previous + (leap ? 0 : dayMs), end }
  }
  if (!/^\d{4}$/.test(period) || +period < 2008 || +period > year) return
  return { start: Date.UTC(+period, 0, 1), end: Math.min(end, Date.UTC(+period, 11, 31)) }
}
export function validSnapshot(value: unknown): value is Snapshot {
  if (!value || typeof value !== 'object') return false
  const s = value as Snapshot
  if (
    typeof s.login !== 'string' ||
    !username.test(s.login) ||
    typeof s.period !== 'string' ||
    !Number.isSafeInteger(s.updated) ||
    s.updated < 0 ||
    s.updated > 8640000000000000
  )
    return false
  const dates = range(s.period, s.updated)
  return (
    !!dates &&
    s.start === iso(dates.start) &&
    Array.isArray(s.counts) &&
    s.counts.length === 1 + (dates.end - dates.start) / dayMs &&
    Array.isArray(s.levels) &&
    s.levels.length === s.counts.length &&
    s.counts.every(
      (n, i) =>
        Number.isSafeInteger(n) &&
        n >= 0 &&
        n <= 10000000 &&
        Number.isInteger(s.levels[i]) &&
        s.levels[i] >= 0 &&
        s.levels[i] <= 4 &&
        !!n === !!s.levels[i],
    )
  )
}
export function validActivity(a: Activity) {
  return (
    validSnapshot(a) &&
    palettes.includes(a.palette) &&
    Object.keys(flags).every((k) => typeof a[k as keyof typeof flags] === 'boolean')
  )
}
export function statistics(counts: number[]) {
  let total = 0,
    days = 0,
    run = 0,
    streak = 0
  for (const n of counts) {
    total += n
    if (n) {
      days++
      run++
      streak = Math.max(streak, run)
    } else run = 0
  }
  return { total, days, streak }
}
