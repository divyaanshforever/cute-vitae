import { Tailor } from './Tailor'
import { SkillMatches } from './SkillMatches'
import { JobFields } from './JobFields'
import { useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  Copy,
  Columns2,
  FileText,
  Layers,
  Scissors,
  ListChecks,
  Plus,
  Trash2,
  Pencil,
  LockKeyhole,
} from 'lucide-react'
import type { Draft } from '../resume/model'
import { differences } from '../resume/versions'
import { createVersion, remove, save } from '../storage/drafts'
import './versions.css'

const title = (d: Draft) => d.doc.name.trim() || 'Untitled résumé'
function details(d: Draft) {
  const target = [d.version?.role, d.version?.company].filter(Boolean).join(' · ')
  return [target === title(d) ? '' : target, d.doc.template, d.doc.compact ? 'Compact' : '']
    .filter(Boolean)
    .join(' · ')
}
const url = (d: Draft) => '/builder?id=' + encodeURIComponent(d.id)
const date = (d: Draft) =>
  new Date(d.updated).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
type View =
  | { mode: 'tailor' | 'compare' | 'matches'; draft: Draft }
  | { mode: 'new' | 'rename' | 'job'; draft: Draft }

export function Versions({ drafts, initial }: { drafts: Draft[]; initial: Draft }) {
  const master = drafts.find((d) => d.id === initial.version?.masterId) ?? initial
  const [copies, setCopies] = useState(drafts.filter((d) => d.version?.masterId === master.id))
  const [view, setView] = useState<View | undefined>(() =>
    initial.version?.job && new URLSearchParams(location.search).get('view') === 'matches'
      ? { mode: 'matches', draft: initial }
      : undefined,
  )
  const [baseId, setBaseId] = useState(master.id)
  const [notice, notify] = useState('')
  const [error, warn] = useState('')
  const [busy, setBusy] = useState(false)
  function show(next?: View) {
    notify('')
    setView(next)
    setBaseId(master.id)
    warn('')
    window.scrollTo(0, 0)
  }
  async function write(action: () => Promise<void>) {
    setBusy(true)
    warn('')
    try {
      await action()
    } catch {
      warn(
        'Could not save this change. Refresh to check for edits in another tab or check your browser storage.',
      )
    } finally {
      setBusy(false)
    }
  }
  function forget(d: Draft) {
    if (!confirm('Delete “' + title(d) + '” from this browser? Your master will stay intact.')) return
    void write(async () => {
      await remove(d)
      setCopies(copies.filter((c) => c.id !== d.id))
      if (initial.id === d.id)
        window.history.replaceState(null, '', '/builder?versions=' + encodeURIComponent(master.id))
    })
  }
  const current = view?.draft
  const base = copies.find((c) => c.id === baseId) ?? master
  const changes = view?.mode === 'compare' ? differences(base.doc, view.draft.doc) : []
  if (view?.mode === 'tailor' && current?.version?.job) {
    return (
      <Tailor
        original={current.doc}
        job={current.version.job}
        title={title(current)}
        busy={busy}
        error={error}
        exit={() => show()}
        editListing={() => show({ mode: 'job', draft: current })}
        save={(doc) =>
          void write(async () => {
            const updated = await save({ ...current, doc })
            setCopies(copies.map((d) => (d.id === updated.id ? updated : d)))
            show()
            notify('Saved changes to “' + title(updated) + '”. Your master is unchanged.')
          })
        }
      />
    )
  }
  return (
    <section className="versions">
      {notice && (
        <p className="tailored" role="status">
          {notice}
        </p>
      )}
      {view && (
        <button className="vBack" disabled={busy} onClick={() => show()}>
          <ArrowLeft />
          Your versions
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      {!view ? (
        <>
          <div className="row">
            <div>
              <h1>Your versions</h1>
              <p>One master résumé, a copy for each opportunity.</p>
            </div>
            <button className="primary" onClick={() => show({ mode: 'new', draft: master })}>
              <Plus />
              New version
            </button>
          </div>
          <div className="vMaster">
            <small>✦ &nbsp; Master résumé</small>
            <h2>{title(master)}</h2>
            <p>
              {master.doc.template} · Updated {date(master)}
            </p>
            <a href={url(master)}>
              Edit master <ArrowUpRight />
            </a>
            <div className="vArt" aria-hidden="true">
              <div />
              <img src="/favicon.svg" alt="" />
            </div>
          </div>
          <div className="row">
            <h2>Applications</h2>
            <span className="vLocal">
              <LockKeyhole />
              On this device
            </span>
          </div>
          {!copies.length && (
            <div className="vEmpty">
              <Layers />
              <h3>Make your first version</h3>
              <p>Copy your master, then edit and export each application independently.</p>
            </div>
          )}
          <div className="vGrid">
            {copies.map((d) => (
              <article key={d.id}>
                <div className="row">
                  <span className="vMonogram">
                    {(d.version?.company || title(d)).charAt(0).toUpperCase()}
                  </span>
                  <span className="vDate">{date(d)}</span>
                  <button
                    title="Rename version"
                    aria-label={'Rename ' + title(d)}
                    onClick={() => show({ mode: 'rename', draft: d })}
                  >
                    <Pencil />
                  </button>
                  <button
                    title="Delete version"
                    aria-label={'Delete ' + title(d)}
                    disabled={busy}
                    onClick={() => forget(d)}
                  >
                    <Trash2 />
                  </button>
                </div>
                <h3>{title(d)}</h3>
                <p>{details(d)}</p>
                <div className="jobLinks">
                  <button className="jobLink" onClick={() => show({ mode: 'job', draft: d })}>
                    <FileText />
                    {d.version?.job ? 'View job description' : 'Add job description'}
                  </button>
                  {d.version?.job && (
                    <button
                      className="jobLink matchLink"
                      onClick={() => show({ mode: 'matches', draft: d })}
                    >
                      <ListChecks />
                      Skill matches
                    </button>
                  )}
                </div>
                <div className="vActions">
                  {d.version?.job && (
                    <button className="primary" onClick={() => show({ mode: 'tailor', draft: d })}>
                      <Scissors />
                      Tailor
                    </button>
                  )}
                  <a className={d.version?.job ? 'editCopy' : 'primary'} href={url(d)}>
                    Edit version <ArrowUpRight />
                  </a>
                  <button onClick={() => show({ mode: 'compare', draft: d })}>
                    <Columns2 />
                    Compare
                  </button>
                  <button
                    title="Duplicate version"
                    aria-label={'Duplicate ' + title(d)}
                    onClick={() => show({ mode: 'new', draft: d })}
                  >
                    <Copy />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : view.mode === 'matches' && current?.version?.job ? (
        <>
          <div className="row">
            <div>
              <small>{title(current)}</small>
              <h1>Skill matches</h1>
            </div>
            <div className="vActions">
              <button onClick={() => show({ mode: 'job', draft: current })}>Edit listing</button>
              <button onClick={() => show({ mode: 'tailor', draft: current })}>
                <Scissors />
                Tailor
              </button>
              <a className="primary" href={url(current)}>
                Edit version <ArrowUpRight />
              </a>
            </div>
          </div>
          <SkillMatches doc={current.doc} job={current.version.job} />
        </>
      ) : view.mode === 'compare' && current ? (
        <>
          <div className="row">
            <div>
              <small>Compare versions</small>
              <h1>{title(current)}</h1>
            </div>
            <a className="primary" href={url(current)}>
              Edit version <ArrowUpRight />
            </a>
          </div>
          <label>
            Compare against
            <select value={baseId} onChange={(e) => setBaseId(e.target.value)}>
              <option value={master.id}>Master · {title(master)}</option>
              {copies
                .filter((d) => d.id !== current.id)
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    {title(d)}
                  </option>
                ))}
            </select>
          </label>
          <p>
            {changes.length
              ? changes.length +
                ' ' +
                (changes.length === 1 ? 'difference' : 'differences') +
                ' in content and layout.'
              : 'The content and layout match.'}
          </p>
          {changes.map(({ label, before, after }, i) => (
            <article key={i} className="vDiff">
              <b>{label}</b>
              <div className="vGrid">
                <div>
                  <small>
                    {base === master ? 'Master · ' : ''}
                    {title(base)}
                  </small>
                  {before || '—'}
                </div>
                <div>
                  <small>{title(current)}</small>
                  {after || '—'}
                </div>
              </div>
            </article>
          ))}
        </>
      ) : (
        view.mode !== 'tailor' &&
        view.mode !== 'matches' &&
        view.mode !== 'compare' &&
        current && (
          <JobFields
            doc={current.doc}
            mode={view.mode}
            initial={view.mode === 'new' ? undefined : current.version}
            busy={busy}
            name={title(current)}
            duplicate={current !== master}
            onCancel={() => show()}
            onSave={(data, name) =>
              void write(async () => {
                if (view.mode !== 'new' && current.version) {
                  const updated = await save({
                    ...current,
                    doc:
                      view.mode === 'rename'
                        ? { ...current.doc, name: name || title(current) }
                        : current.doc,
                    version: { ...current.version, ...data },
                  })
                  setCopies(copies.map((d) => (d.id === updated.id ? updated : d)))
                  show()
                } else {
                  const created = await createVersion(current, name, data.company, data.role, data.job)
                  location.assign(url(created))
                }
              })
            }
          />
        )
      )}
    </section>
  )
}
