import { dayMs, iso, range, username, validSnapshot } from '../resume/activity.ts'

// Match cells to their accessible labels by ID. GitHub groups cells by weekday.
export function calendar(html: string) {
  const labels = new Map<string, number>()
  for (const m of html.matchAll(
    /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /gi,
  ))
    labels.set(m[1], m[2].toLowerCase() === 'no' ? 0 : Number(m[2].replaceAll(',', '')))
  const cells = new Map<string, { count: number; level: number }>()
  for (const [tag] of html.matchAll(/<td\b[^>]*data-date="[^"]+"[^>]*>/g)) {
    const date = tag.match(/data-date="(\d{4}-\d\d-\d\d)"/)?.[1]
    const id = tag.match(/\sid="([^"]+)"/)?.[1]
    const level = tag.match(/data-level="([0-4])"/)?.[1]
    const count = id ? labels.get(id) : undefined
    if (date && level !== undefined && count !== undefined)
      cells.set(date, { count, level: Number(level) })
  }
  return cells
}
function fail(status: number) {
  return Response.json({ error: status }, { status, headers: { 'Cache-Control': 'no-store' } })
}
export async function activityRequest(request: Request) {
  if (request.method !== 'POST') return fail(405)
  if (
    request.headers.get('content-type') !== 'application/json' ||
    Number(request.headers.get('content-length')) > 256
  )
    return fail(400)
  let body
  try {
    body = (await request.json()) as { login?: string; period?: string }
  } catch {
    return fail(400)
  }
  const { login, period } = body ?? {}
  const updated = Date.now()
  if (typeof login !== 'string' || !username.test(login) || typeof period !== 'string') return fail(400)
  const dates = range(period, updated)
  if (!dates) return fail(400)
  const years = new Set([iso(dates.start).slice(0, 4), iso(dates.end).slice(0, 4)])
  const counts: number[] = [],
    levels: number[] = []
  try {
    for (const year of years) {
      const url =
        'https://github.com/users/' +
        login +
        '/contributions?from=' +
        year +
        '-01-01&to=' +
        year +
        '-12-31'
      const response = await fetch(url, {
        redirect: 'error',
        headers: { 'User-Agent': 'Cute-Vitae', 'Accept-Language': 'en-US' },
        signal: AbortSignal.timeout(9000),
      })
      if (!response.ok)
        return fail(response.status === 404 ? 404 : [403, 429].includes(response.status) ? 429 : 502)
      const cells = calendar(await response.text())
      for (
        let t = Math.max(dates.start, Date.UTC(+year, 0, 1));
        t <= dates.end && t < Date.UTC(+year + 1, 0, 1);
        t += dayMs
      ) {
        const cell = cells.get(iso(t))
        if (!cell) return fail(502)
        counts.push(cell.count)
        levels.push(cell.level)
      }
    }
  } catch {
    return fail(502)
  }
  const snapshot = { login, period, start: iso(dates.start), counts, levels, updated }
  if (!validSnapshot(snapshot)) return fail(502)
  return Response.json(snapshot, { headers: { 'Cache-Control': 'no-store' } })
}
