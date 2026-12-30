import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronRight, Undo2, Scissors, LockKeyhole } from 'lucide-react'
import type { Resume } from '../resume/model'
import type { Job } from '../resume/jobs'
import { suggestions, revise, description, destinations, heading } from '../resume/tailoring'
import { differences } from '../resume/versions'
import { Excerpt } from './SkillMatches'
import './tailor.css'

type Props = {
  original: Resume
  job: Job
  title: string
  busy: boolean
  error: string
  exit: () => void
  editListing: () => void
  save: (doc: Resume) => void
}
type Step = { doc: Resume; done: string[]; skipped: string[] }
const badges = {
  example: 'Example found',
  mention: 'Mention only',
  related: 'Related only',
  missing: 'Not found',
}
export function Tailor({ original, job, title, busy, error, exit, editListing, save }: Props) {
  const [steps, setSteps] = useState<Step[]>([{ doc: original, done: [], skipped: [] }])
  const { doc, done, skipped } = steps[steps.length - 1]
  const list = useMemo(() => suggestions(doc, job), [doc, job])
  const [selected, pick] = useState('')
  const [review, setReview] = useState(false)
  const [draft, setDraft] = useState<{ id: string; body: string; project: string }>()
  const [typed, setTyped] = useState(false)
  const changes = differences(original, doc)
  const remaining = list.filter((s) => !done.includes(s.match.skill) && !skipped.includes(s.match.skill))
  const active = list.find((s) => s.match.skill === selected) ?? remaining[0]
  const rows = destinations(doc)
  const form = draft ?? {
    id: active?.targetId ?? 'new',
    body: active?.proposal || textFor(active?.targetId),
    project: '',
  }
  const changed =
    form.body.trim() && form.body !== textFor(form.id) && (form.id !== 'new' || form.project.trim())
  function textFor(id?: string) {
    const row = rows.find((r) => r.id === id)
    return row ? description(row) : ''
  }
  const dirty = !!changes.length || typed
  useEffect(() => {
    if (!dirty) return
    const guard = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', guard)
    return () => window.removeEventListener('beforeunload', guard)
  }, [dirty])
  function leave(action: () => void) {
    if (!dirty || confirm('Discard your unsaved tailoring changes?')) action()
  }
  function canSwitch() {
    return !typed || confirm('Discard the text you just entered?')
  }
  function jump(skill = '') {
    pick(skill)
    setDraft(undefined)
    setTyped(false)
  }
  function finish(skip: boolean) {
    if (!active || (skip && !canSwitch())) return
    const skill = active.match.skill
    const next = skip ? doc : revise(doc, form.id, form.body, form.project)
    const updated = {
      doc: next,
      done: done.filter((s) => s !== skill),
      skipped: skipped.filter((s) => s !== skill),
    }
    if (skip) updated.skipped.push(skill)
    else updated.done.push(skill)
    setSteps([...steps.slice(-79), updated])
    jump()
  }
  function undo() {
    if (!canSwitch()) return
    setSteps(steps.slice(0, -1))
    jump()
    setReview(false)
  }
  return (
    <section className="versions tailor">
      <button
        className="vBack"
        disabled={busy}
        onClick={() => (review ? setReview(false) : leave(exit))}
      >
        <ArrowLeft />
        {review ? 'Back to suggestions' : 'Your versions'}
      </button>
      <div className="row">
        <div>
          <small>{title}</small>
          <h1>{review ? 'Review changes' : 'Tailor your résumé'}</h1>
        </div>
        <div className="vActions">
          <button disabled={steps.length === 1 || busy} onClick={undo}>
            <Undo2 />
            Undo
          </button>
          {review ? (
            <button className="primary" disabled={busy} onClick={() => save(doc)}>
              <Check />
              {busy ? 'Saving…' : 'Save version'}
            </button>
          ) : (
            <button
              className="primary"
              disabled={!changes.length || typed}
              onClick={() => {
                setReview(true)
                window.scrollTo(0, 0)
              }}
            >
              Review changes ({changes.length})<ArrowRight />
            </button>
          )}
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      {review ? (
        <>
          <p className="tailorNote">
            Only this application version will change. Your master résumé stays intact.
          </p>
          {changes.map((c, i) => (
            <article key={i} className="vDiff">
              <b>{c.label}</b>
              <div className="vGrid">
                <div>
                  <small>Saved version</small>
                  {c.before || '—'}
                </div>
                <div>
                  <small>Proposed version</small>
                  {c.after || '—'}
                </div>
              </div>
            </article>
          ))}
        </>
      ) : (
        <>
          <div className="brief row">
            <div>
              <b>
                <Scissors /> {remaining.length} to review · {done.length} edited · {skipped.length}{' '}
                skipped
              </b>
              <p>Start with the requirements. Skip anything you haven’t used.</p>
            </div>
            <button onClick={() => leave(editListing)}>Edit listing</button>
          </div>
          <details className="jobContext">
            <summary>Read job description</summary>
            <p>{job.description}</p>
          </details>
          <div className="tailorGrid">
            {list.length > 0 && (
              <label className="mobileSuggestion">
                Skill to review
                <select
                  value={active?.match.skill ?? ''}
                  onChange={(e) => {
                    if (canSwitch()) jump(e.target.value)
                  }}
                >
                  {!active && <option value="">Review complete</option>}
                  {list.map(({ match: m }) => (
                    <option key={m.skill} value={m.skill}>
                      {m.skill} ·{' '}
                      {done.includes(m.skill)
                        ? 'Edited'
                        : skipped.includes(m.skill)
                          ? 'Skipped'
                          : badges[m.level]}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <div className="suggestions" role="group" aria-label="Suggestions">
              {list.map(({ match: m }) => (
                <button
                  key={m.skill}
                  aria-pressed={active?.match.skill === m.skill}
                  onClick={() => {
                    if (m.skill !== active?.match.skill && canSwitch()) jump(m.skill)
                  }}
                >
                  <span>
                    <b>{m.skill}</b>
                    <span>
                      {m.requirements[0] || 'Job skills'} ·{' '}
                      {done.includes(m.skill)
                        ? 'Edited'
                        : skipped.includes(m.skill)
                          ? 'Skipped'
                          : badges[m.level]}
                    </span>
                  </span>
                  {done.includes(m.skill) ? <Check /> : <ChevronRight />}
                </button>
              ))}
            </div>
            {active ? (
              <article className="task">
                <small>
                  {active.match.skill} · {badges[active.match.level]}
                </small>
                <h2>{active.action}</h2>
                {active.match.listing && (
                  <div className="matchExcerpt listingQuote">
                    <b>Job · {active.match.listing.label}</b>
                    <div>{active.match.listing.text}</div>
                  </div>
                )}
                {active.source && <Excerpt source={active.source} />}
                <p>
                  {active.proposal
                    ? 'This example appears later in the entry. Lead with it to show the relevant work sooner. The proposed order keeps your original wording.'
                    : active.match.level === 'related'
                      ? 'This is a related term. Did you use ' +
                        active.match.skill +
                        ' directly? If so, describe your contribution.'
                      : active.match.level === 'example'
                        ? 'Does this example explain your contribution and its impact? Add a result you can verify, or keep it as written.'
                        : active.match.level === 'missing'
                          ? 'Have you used ' +
                            active.match.skill +
                            ' in a project, course or job? Add a real example if you have one. Otherwise skip this skill.'
                          : 'Where did you use ' +
                            active.match.skill +
                            '? Describe what you did and what changed.'}
                </p>
                <label>
                  Résumé entry
                  <select
                    value={form.id}
                    onChange={(e) => {
                      const id = e.target.value
                      if (canSwitch()) {
                        setTyped(false)
                        setDraft({
                          id,
                          body:
                            id === active.targetId && active.proposal ? active.proposal : textFor(id),
                          project: '',
                        })
                      }
                    }}
                  >
                    {rows.map((row, i) => (
                      <option value={row.id} key={row.id}>
                        {i + 1}. {row.kind} · {heading(row)}
                      </option>
                    ))}
                    <option value="new">Add a project</option>
                  </select>
                </label>
                {form.id === 'new' && (
                  <label>
                    Project name
                    <input
                      value={form.project}
                      onChange={(e) => {
                        setDraft({ ...form, project: e.target.value })
                        setTyped(true)
                      }}
                    />
                  </label>
                )}
                <label>
                  Proposed description
                  <textarea
                    rows={5}
                    value={form.body}
                    placeholder="Describe the work you actually did."
                    onChange={(e) => {
                      setDraft({ ...form, body: e.target.value })
                      setTyped(true)
                    }}
                  />
                </label>
                <div className="vActions">
                  <button className="primary" disabled={!changed} onClick={() => finish(false)}>
                    Keep change
                    <Check />
                  </button>
                  <button onClick={() => finish(true)}>
                    {active.match.level === 'example' ? 'Keep as is' : 'Skip'}
                  </button>
                  {typed && <button onClick={() => jump(active.match.skill)}>Reset text</button>}
                </div>
                <p className="tailorNote">
                  <LockKeyhole /> Changes stay here until you review and save.
                </p>
              </article>
            ) : (
              <article className="task">
                <h2>{list.length ? 'Review complete' : 'No skills to review'}</h2>
                <p>
                  {!list.length
                    ? 'Open the listing and add the skills you want to check.'
                    : changes.length
                      ? 'Review your changes before saving this version.'
                      : 'No changes to save. You can revisit any skill.'}
                </p>
                {changes.length > 0 && (
                  <button
                    className="primary"
                    onClick={() => {
                      setReview(true)
                      window.scrollTo(0, 0)
                    }}
                  >
                    See proposed changes
                    <ArrowRight />
                  </button>
                )}
              </article>
            )}
          </div>
        </>
      )}
    </section>
  )
}
