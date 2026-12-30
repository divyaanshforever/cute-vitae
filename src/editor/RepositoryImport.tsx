import { useEffect, useRef, useState } from 'react'
import { BookOpen, ArrowRight, Check } from 'lucide-react'
import { repositoryPath, loadRepository, type ProjectSuggestion } from '../imports/repository'
import { fields } from '../resume/model'
import './repository.css'

export function RepositoryImport({
  values,
  apply,
}: {
  values: Record<string, string>
  apply: (changes: ProjectSuggestion) => void
}) {
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [suggested, setSuggested] = useState<ProjectSuggestion>()
  // If the user edits a field while reviewing, require a fresh opt-in to replace it.
  const [approved, setApproved] = useState<ProjectSuggestion>({})
  const selected = fields.Projects.filter(
    (key) => approved[key] !== undefined && approved[key] === (values[key] ?? ''),
  )
  const request = useRef<AbortController | null>(null)
  useEffect(() => () => request.current?.abort(), [])
  const link = values.Link ?? ''
  function reset() {
    request.current?.abort()
    setSuggested(undefined)
    setBusy(false)
    setError('')
  }
  async function preview(raw: string) {
    reset()
    if (!repositoryPath(raw)) {
      setError('Use a repository link like github.com/owner/project.')
      return
    }
    const controller = new AbortController()
    request.current = controller
    setBusy(true)
    try {
      const result = await loadRepository(
        raw,
        AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]),
      )
      if (controller.signal.aborted) return
      setSuggested(result)
      setApproved(
        Object.fromEntries(
          fields.Projects.filter((key) => result[key] && !values[key]?.trim()).map((key) => [
            key,
            values[key] ?? '',
          ]),
        ),
      )
    } catch (e) {
      if (!controller.signal.aborted)
        setError(
          e instanceof Error && e.constructor === Error
            ? e.message
            : 'Could not reach GitHub. Check your connection and try again.',
        )
    } finally {
      if (!controller.signal.aborted) setBusy(false)
    }
  }
  if (!open)
    return (
      <button
        className="repoStart"
        onClick={() => {
          setOpen(true)
          const value = repositoryPath(link) ? link : ''
          setUrl(value)
          if (value) void preview(value)
        }}
      >
        <BookOpen />
        Import from GitHub
        <ArrowRight />
      </button>
    )
  return (
    <div className="repoImport">
      <div className="row">
        <strong>
          <BookOpen />
          GitHub import
        </strong>
        <button
          onClick={() => {
            reset()
            setOpen(false)
          }}
        >
          Cancel
        </button>
      </div>
      <p>
        Paste a public repository link to look it up on GitHub. Only the owner and repository name are
        sent.
      </p>
      <label>
        Repository URL
        <input
          type="url"
          autoFocus
          aria-label="Repository URL"
          value={url}
          placeholder="github.com/owner/project"
          onChange={(e) => {
            reset()
            setUrl(e.target.value)
          }}
          onPaste={(e) => {
            const raw = e.clipboardData.getData('text/plain').trim()
            if (!repositoryPath(raw)) return
            e.preventDefault()
            setUrl(raw)
            void preview(raw)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !busy) void preview(url)
          }}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      {!suggested ? (
        <button className="primary full" disabled={!url.trim() || busy} onClick={() => preview(url)}>
          {busy ? 'Reading repository…' : 'Review project'}
        </button>
      ) : (
        <>
          <p>Choose fields to fill. Existing values are unchecked.</p>
          {fields.Projects.map((key) => {
            const value = suggested[key]
            if (!value) return <p key={key}>{key} unavailable · enter manually</p>
            const checked = selected.includes(key)
            return (
              <label key={key} className="repoField">
                <input
                  type="checkbox"
                  aria-label={'Import ' + key}
                  checked={checked}
                  onChange={() =>
                    setApproved({ ...approved, [key]: checked ? undefined : (values[key] ?? '') })
                  }
                />
                <span>
                  <b>
                    {key === 'Link' ? 'GitHub repository' : key}
                    {values[key]?.trim() ? ' · Replace' : ''}
                  </b>
                  {value}
                  {key === 'Dates' && <em>Repository creation to last push. Confirm your own dates.</em>}
                </span>
              </label>
            )
          })}
          <button
            className="primary full"
            disabled={!selected.length}
            onClick={() => {
              apply(Object.fromEntries(selected.map((key) => [key, suggested[key]])))
              reset()
              setOpen(false)
            }}
          >
            <Check />
            Fill project
          </button>
        </>
      )}
    </div>
  )
}
