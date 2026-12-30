import { useEffect, useRef, useState } from 'react'
import { RefreshCw, CalendarDays } from 'lucide-react'
import { destination } from '../resume/validation'
import { defaults, flags, palettes, validSnapshot, type Activity } from '../resume/activity'
import { shades } from '../templates/ActivityGraph'
import './activity.css'

function handle(value: string) {
  const url = destination('GitHub', value)
  return url ? new URL(url).pathname.split('/')[1] : ''
}

export function ActivityEditor({
  activity,
  profile,
  accent,
  save,
}: {
  activity?: Activity
  profile: string
  accent: string
  save: (a: Activity) => void
}) {
  const fromProfile = handle(profile)
  const [input, setInput] = useState(activity?.login ?? fromProfile)
  const [period, setPeriod] = useState(activity?.period ?? 'rolling')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])
  const login = handle(input)
  const year = new Date().getUTCFullYear()
  const same =
    activity && login.toLowerCase() === activity.login.toLowerCase() && period === activity.period
  async function load() {
    if (!login || busy) return
    const request = new AbortController()
    controller.current = request
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/github-activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        body: JSON.stringify({ login, period }),
        signal: request.signal,
      })
      if (res.status === 404) {
        setError('Profile not found. Check the GitHub username.')
        return
      }
      if (res.status === 429) {
        setError('GitHub is limiting requests. Try again later.')
        return
      }
      if (!res.ok) throw Error()
      const snapshot = await res.json()
      if (!validSnapshot(snapshot) || snapshot.login !== login || snapshot.period !== period)
        throw Error()
      if (!request.signal.aborted) save({ ...defaults, palette: 'GitHub', ...activity, ...snapshot })
    } catch {
      if (!request.signal.aborted)
        setError('Could not load the full calendar. Check your connection or try again later.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="ghOptions">
      <label>
        GitHub username
        <input
          aria-label="GitHub username"
          value={input}
          disabled={busy}
          placeholder="Username or profile URL"
          autoComplete="off"
          onChange={(e) => {
            setInput(e.target.value)
            setError('')
          }}
        />
      </label>
      {input && !login ? (
        <p role="alert">Use a username or a GitHub profile link, without a repository name.</p>
      ) : fromProfile && login === fromProfile ? (
        <p>From your Profile</p>
      ) : fromProfile ? (
        <button
          disabled={busy}
          onClick={() => {
            setInput(fromProfile)
            setError('')
          }}
        >
          Use @{fromProfile} from Profile
        </button>
      ) : null}
      <label>
        Contribution period
        <select
          aria-label="Contribution period"
          value={period}
          disabled={busy}
          onChange={(e) => {
            setPeriod(e.target.value)
            setError('')
          }}
        >
          <option value="rolling">Last 12 months</option>
          {Array.from({ length: year - 2007 }, (_, i) => (
            <option key={i} value={year - i}>
              {year - i}
              {i === 0 ? ' · Year to date' : ''}
            </option>
          ))}
        </select>
      </label>
      <button className="primary full" disabled={!login || busy} onClick={load}>
        {same ? <RefreshCw /> : <CalendarDays />}
        {busy ? 'Loading…' : same ? 'Refresh activity' : 'Load activity'}
      </button>
      <p>Only the username and period are sent to Cute Vitae to read GitHub’s public calendar.</p>
      {error && <p role="alert">{error}</p>}
      {activity && (
        <>
          <div className="ghSaved" aria-live="polite">
            <b>Showing @{activity.login}</b> ·{' '}
            {activity.period === 'rolling' ? 'Last 12 months' : activity.period}
            <br />
            Saved {new Date(activity.updated).toLocaleDateString()}
            {!same && <div>Load activity to replace this snapshot.</div>}
          </div>
          <fieldset disabled={busy}>
            <legend>Graph colour</legend>
            <div className="ghThemes">
              {palettes.map((palette) => (
                <button
                  key={palette}
                  aria-pressed={palette === activity.palette}
                  onClick={() => save({ ...activity, palette })}
                >
                  <span>
                    {shades(palette, accent).map((c) => (
                      <i key={c} style={{ background: c }} />
                    ))}
                  </span>
                  {palette}
                </button>
              ))}
            </div>
            {(Object.keys(flags) as (keyof typeof flags)[]).map((key) => (
              <button
                key={key}
                role="switch"
                aria-checked={activity[key]}
                onClick={() => save({ ...activity, [key]: !activity[key] })}
              >
                {flags[key]}
                <span className="ghSwitch" />
              </button>
            ))}
          </fieldset>
        </>
      )}
    </div>
  )
}
