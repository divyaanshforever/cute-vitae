import { formatDates, months, parseDates, timing, type Point, type Period } from '../resume/dates'
export function DateFields({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const period = parseDates(value)
  const { start, end } = period ?? {}
  const { error, duration } = timing(value)
  const last = new Date().getFullYear() + 10
  const years = Array.from({ length: last - 1899 }, (_, i) => last - i)
  const set = (range: Period) => onChange(formatDates(range))
  function controls(label: string, date: Point | undefined, update: (p?: Point) => void) {
    return (
      <div className="datePair">
        <label>
          {label} year
          <select
            aria-label={label + ' year'}
            value={date?.year ?? ''}
            onChange={(e) =>
              update(e.target.value ? { ...date, year: Number(e.target.value) } : undefined)
            }
          >
            <option value="">{label === 'Start' ? 'Year' : 'Optional'}</option>
            {years.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          {label} month
          <select
            aria-label={label + ' month'}
            disabled={!date}
            value={date?.month ?? ''}
            onChange={(e) => date && update({ ...date, month: Number(e.target.value) || undefined })}
          >
            <option value="">Year only</option>
            {months.map((name, i) => (
              <option value={i + 1} key={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
    )
  }
  return (
    <fieldset className="period">
      <legend>Dates</legend>
      {!period && value && (
        <div className="original">
          Saved date: {value} <button onClick={() => onChange('')}>Clear</button>
        </div>
      )}
      {controls('Start', start, (p) => (p ? set({ start: p, end }) : onChange('')))}
      {start && (
        <>
          <label className="ongoing">
            <input
              type="checkbox"
              checked={end === 'Present'}
              onChange={(e) => set({ start, end: e.target.checked ? 'Present' : undefined })}
            />{' '}
            Ongoing (Present)
          </label>
          {end !== 'Present' && controls('End', end, (p) => set({ start, end: p }))}
        </>
      )}
      {error ? (
        <div className="fieldError">{error}</div>
      ) : duration ? (
        <div className="duration">{duration}</div>
      ) : (
        <div className="hint">Use just the first year for a single date.</div>
      )}
    </fieldset>
  )
}
