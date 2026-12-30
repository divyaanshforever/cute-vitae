import { RepositoryImport } from './RepositoryImport'
import { ActivityEditor } from './ActivityEditor'
import { PhotoControl } from './Photo'
import { LetterEditor } from './LetterEditor'
import { LetterPaper } from '../templates/LetterPaper'
import { newLetter } from '../resume/letter'
import { Design } from './Design'
import { Palette, Mail } from 'lucide-react'
import { Checkup } from './Checkup'
import { checkResume, addPeriod, type Finding } from '../resume/checkup'
import { Discover } from '../routes/Discover'
import { insertEntries } from '../resume/discovery'
import { Coach, startWording, type Wording } from './Coach'
import { Fit } from './Fit'
import { SectionOrder } from './SectionOrder'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  HeartPulse,
  PenLine,
  Sparkles,
  Minimize2,
  LockKeyhole,
  Layers,
  Compass,
  Redo2,
  Undo2,
  ArrowDown,
  ArrowUp,
  Trash2,
  Plus,
  Download,
  Eye,
  ChevronLeft,
  X,
  Check,
} from 'lucide-react'
import {
  change,
  travel,
  fields,
  colors,
  move,
  entry,
  kinds,
  type History,
  type Draft,
  type Resume,
  type Kind,
  templates,
  type Template,
} from '../resume/model'
import { save, Conflict } from '../storage/drafts'
import { Paper, hasData } from '../templates/Paper'
import { DateFields } from './DateFields'
import { choice, choices, firstIssue, hints, issue } from '../resume/validation'
import { Brand } from '../ui/Brand'

export function Editor({ draft }: { draft: Draft }) {
  const [history, setHistory] = useState<History>({ past: [], current: draft.doc, future: [] })
  const doc = history.current
  const [active, setActive] = useState(doc.items[0].id)
  const item = doc.items.find((i) => i.id === active) ?? doc.items[0]
  const index = doc.items.indexOf(item)
  // Unaccepted wording lives only in this editing session, outside the saved résumé.
  const [wording, setWording] = useState<Record<string, Wording>>({})
  const [mode, setMode] = useState<'Edit' | 'Coach' | 'Fit' | 'Checkup' | 'PDF' | 'Design' | 'Letter'>(
    'Edit',
  )
  const [dismissed, dismiss] = useState<string[]>([])
  const [returnCheck, backToCheck] = useState(false)
  const job = draft.version?.job
  const checks = useMemo(() => checkResume(doc, job), [doc, job])
  const findings = checks.findings.filter((f) => f.blocking || !dismissed.includes(f.key))
  const writing = mode === 'Letter'
  const letter = doc.letter ?? newLetter(draft.version)
  const pdf = mode === 'PDF'
  const checking = mode === 'Checkup'
  function openMode(next: typeof mode) {
    showPreview(false)
    if (next === 'Checkup' || next === 'PDF' || next === 'Design' || next === 'Letter')
      backToCheck(false)
    setMode(next)
    setMobile(next !== 'PDF')
    if (panel.current) panel.current.scrollTop = 0
    if (next === 'Letter' || next === 'Design' || matchMedia('(max-width:780px)').matches)
      window.scrollTo(0, 0)
  }
  const [discover, setDiscover] = useState(false)
  const [preview, showPreview] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [status, setStatus] = useState(draft.revision ? 'Saved on this device' : 'Saving…')
  const saved = useRef(draft)
  const queue = useRef(Promise.resolve())
  const dirty = useRef(false)
  const panel = useRef<HTMLElement>(null)
  function persist(data: Resume) {
    dirty.current = true
    setStatus('Saving…')
    const queued = queue.current.then(async () => {
      try {
        saved.current = await save({ ...saved.current, doc: data })
        if (queue.current === queued) {
          dirty.current = false
          setStatus('Saved on this device')
        }
      } catch (e) {
        if (queue.current === queued)
          setStatus(e instanceof Conflict ? 'Changed in another tab' : 'Save failed · temporary draft')
      }
    })
    queue.current = queued
  }
  // Mark the current revision as saving before the browser paints after undo or redo.
  useLayoutEffect(() => {
    if (!saved.current.revision || saved.current.doc !== doc || dirty.current) persist(doc)
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty.current) {
        e.preventDefault()
        e.returnValue = true
      }
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [doc])
  function edit(next: Resume, group?: string) {
    setHistory((h) => change(h, next, group))
  }
  function endGroup() {
    setHistory((h) => ({ ...h, group: undefined }))
  }
  const [focusRequest, requestFocus] = useState<{ field?: string; line?: number }>()
  function select(id: string, field?: string) {
    setMode('Edit')
    setActive(id)
    setMobile(true)
    requestFocus({ field })
  }
  // Focus the mounted control before paint so a later click cannot be stolen.
  useLayoutEffect(() => {
    if (!focusRequest) return
    const { field } = focusRequest
    const pane = panel.current
    if (!pane) return
    pane.scrollTop = 0
    if (matchMedia('(max-width:780px)').matches) window.scrollTo(0, 0)
    const control = field
      ? pane.querySelector<HTMLElement>('[data-field="' + field + '"] :is(input,textarea,select)')
      : pane.querySelector<HTMLElement>('input:not([hidden]),textarea')
    control?.focus({ preventScroll: !field })
    if (control instanceof HTMLTextAreaElement && focusRequest.line !== undefined) {
      const lines = control.value.split('\n')
      const start = lines.slice(0, focusRequest.line).reduce((n, l) => n + l.length + 1, 0)
      control.setSelectionRange(start, start + (lines[focusRequest.line]?.length ?? 0))
    }
  }, [focusRequest])
  function act(f: Finding) {
    const target = doc.items.find((row) => row.id === f.id)
    if (!target) return
    if (f.action === 'period') {
      edit(addPeriod(doc, f))
      return
    }
    if (f.action === 'match') {
      location.assign('/builder?versions=' + encodeURIComponent(saved.current.id) + '&view=matches')
      return
    }
    showPreview(false)
    backToCheck(true)
    setActive(f.id)
    if (f.action === 'coach') {
      const original = target.values[f.field] ?? ''
      const line = f.line ?? 0
      const pending = wording[f.id]
      if (pending?.original !== original || pending.line !== line)
        setWording((prev) => ({ ...prev, [f.id]: startWording(original, line) }))
      openMode('Coach')
    } else {
      openMode('Edit')
      requestFocus({ field: f.field, line: f.line })
    }
  }
  function closePanel() {
    setMobile(false)
    requestAnimationFrame(() => {
      document
        .querySelector<HTMLButtonElement>('.desk .selected .selectSection')
        ?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    })
  }
  function add(kind: Kind) {
    const existing = doc.items.find((i) => i.kind === kind)
    if (existing && (kind === 'Profile' || kind === 'Summary' || kind === 'GitHub activity'))
      return select(existing.id)
    const row = entry(kind)
    edit(insertEntries(doc, [row]))
    select(row.id)
  }
  function saveActivity(activity: NonNullable<typeof item.activity>) {
    // A response may arrive after a different edit, removal or undo.
    setHistory((h) => {
      if (!h.current.items.includes(item)) return h
      return change(h, {
        ...h.current,
        items: h.current.items.map((row) => (row === item ? { ...row, activity } : row)),
      })
    })
  }
  function undo(redo = false) {
    setHistory((h) => travel(h, redo))
  }
  const ready = writing
    ? [letter.opening, letter.body, letter.closing].some((v) => v.trim())
    : doc.items.some(hasData)
  const problem = firstIssue(writing ? { ...doc, items: [doc.items[0]] } : doc)
  function update(field: string, value: string, group?: string) {
    edit(
      {
        ...doc,
        items: doc.items.map((row) =>
          row === item ? { ...row, values: { ...row.values, [field]: value } } : row,
        ),
      },
      group,
    )
  }
  useEffect(() => {
    document.title = (doc.name || 'Résumé') + (writing ? ' · Cover letter' : '') + ' · Cute Vitae'
  }, [doc.name, writing])
  if (discover)
    return (
      <Discover
        fromStudio
        onExit={() => setDiscover(false)}
        onAdd={(rows) => {
          edit(insertEntries(doc, rows))
          setDiscover(false)
          select(rows[0].id)
        }}
      />
    )
  return (
    <div
      className={
        'editor' + (pdf ? ' pdfReview' : '') + (preview ? ' preview' : '') + (mobile ? ' editing' : '')
      }
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
          e.preventDefault()
          undo(e.shiftKey)
        }
      }}
    >
      <header>
        <Brand />
        <a href="/builder" className="back">
          <ChevronLeft />
          Drafts
        </a>
        <input
          className="docname"
          aria-label="Draft name"
          value={doc.name}
          onBlur={endGroup}
          onChange={(e) => edit({ ...doc, name: e.target.value }, 'name')}
        />
        <div className="tools">
          <button title="Undo" aria-label="Undo" disabled={!history.past.length} onClick={() => undo()}>
            <Undo2 />
          </button>
          <button
            title="Redo"
            aria-label="Redo"
            disabled={!history.future.length}
            onClick={() => undo(true)}
          >
            <Redo2 />
          </button>
          <button
            onClick={() => {
              if (pdf) setMode('Edit')
              showPreview(pdf ? false : !preview)
              setMobile((writing || mode === 'Design') && preview)
              window.scrollTo(0, 0)
            }}
          >
            {preview || pdf ? <ChevronLeft /> : <Eye />}
            {preview || pdf ? 'Edit' : 'Preview'}
          </button>
          <button
            className="primary"
            disabled={!ready || !!problem}
            onClick={() => (pdf || writing ? window.print() : openMode('PDF'))}
          >
            <Download /> Export PDF
          </button>
        </div>
      </header>
      <div className="status">
        <div className="studioNav">
          <small className="studioLabel">
            {writing ? 'Cover letter' : draft.version ? 'Application version' : 'Master résumé'}
          </small>
          {!preview && (
            <button
              className="versionsLink"
              disabled={status !== 'Saved on this device'}
              onClick={() =>
                location.assign('/builder?versions=' + encodeURIComponent(saved.current.id))
              }
            >
              <Layers />
              Versions
            </button>
          )}
          {!preview && (
            <button
              className="letterLink"
              aria-pressed={writing}
              onClick={() => openMode(writing ? 'Edit' : 'Letter')}
            >
              <Mail />
              {writing ? 'Résumé' : 'Cover letter'}
            </button>
          )}
          {!preview && !writing && (
            <button onClick={() => setDiscover(true)}>
              <Compass />
              Discover
            </button>
          )}
        </div>
        <span role="status">
          <LockKeyhole />
          {status}
        </span>
        {problem && (
          <button
            className="fixField"
            onClick={() => {
              showPreview(false)
              select(problem.item.id, problem.field)
            }}
          >
            Fix {problem.item.kind} · {problem.field} to export
          </button>
        )}
        {status.startsWith('Save failed') && <button onClick={() => persist(doc)}>Retry</button>}
        {status.startsWith('Changed') && (
          <>
            <button
              onClick={() => {
                saved.current = {
                  ...saved.current,
                  version: undefined,
                  id: crypto.randomUUID(),
                  revision: 0,
                }
                window.history.replaceState(null, '', '/builder?id=' + saved.current.id)
                persist(doc)
              }}
            >
              Save a copy
            </button>
            <button onClick={() => location.reload()}>Reload saved version</button>
          </>
        )}
      </div>
      <main>
        <section className="desk" aria-label="Résumé canvas">
          {!preview && !pdf && !writing && (
            <div className="controls">
              <label>
                <Plus /> Add section
                <select
                  aria-label="Add section"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) add(e.target.value as Kind)
                  }}
                >
                  <option disabled value="">
                    Choose section
                  </option>
                  {kinds.slice(1).map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              <SectionOrder doc={doc} edit={edit} />
              <button className="fitControl" onClick={() => openMode('Fit')}>
                <Minimize2 />
                Fit to page
              </button>
              <button className="mobileOnly coachControl" onClick={() => openMode('Coach')}>
                <Sparkles />
                Coach
              </button>
              <button
                className="mobileOnly coachControl"
                aria-label="Checkup"
                onClick={() => openMode('Checkup')}
              >
                <HeartPulse /> Checkup
              </button>
              <select
                aria-label="Template"
                value={doc.template}
                onChange={(e) => edit({ ...doc, template: e.target.value as Template })}
              >
                {templates.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <button
                className="fitControl"
                aria-pressed={mode === 'Design'}
                onClick={() => openMode('Design')}
              >
                <Palette />
                Design
              </button>
              <div className="swatches">
                {(Object.keys(colors) as (keyof typeof colors)[]).map((c) => (
                  <button
                    key={c}
                    aria-label={c}
                    aria-pressed={doc.color === c}
                    style={{ background: colors[c] }}
                    onClick={() => edit({ ...doc, color: c })}
                  >
                    {c === doc.color && <Check />}
                  </button>
                ))}
              </div>
            </div>
          )}
          {preview && !ready && (
            <p>
              {writing
                ? 'Write a paragraph to export your letter.'
                : 'Add some text to preview your résumé.'}
            </p>
          )}
          {writing && !preview && (
            <div className="controls">
              <button className="mobileOnly coachControl" onClick={() => openMode('Letter')}>
                Edit letter
              </button>
            </div>
          )}
          {writing ? (
            <LetterPaper doc={doc} letter={letter} />
          ) : (
            <Paper
              doc={doc}
              select={preview || pdf ? undefined : select}
              review={
                checking && !preview
                  ? { findings, open: (f) => act(f.action === 'period' ? { ...f, action: 'edit' } : f) }
                  : undefined
              }
              active={preview || pdf || checking || mode === 'Design' ? undefined : item.id}
            />
          )}
        </section>
        {!preview && (
          <aside ref={panel} className="panel">
            {!pdf && !writing && (
              <div className="row">
                <div className="studioModes" role="group" aria-label="Studio tools">
                  {(['Edit', 'Checkup', 'Coach', 'Fit'] as const).map((name, i) => {
                    const Icon = [PenLine, HeartPulse, Sparkles, Minimize2][i]
                    return (
                      <button
                        key={name}
                        aria-label={name}
                        aria-pressed={mode === name}
                        onClick={() => openMode(name)}
                      >
                        <Icon />
                        {name}
                        {name === 'Checkup' && findings.length > 0 && (
                          <span className="checkCount">{findings.length}</span>
                        )}
                      </button>
                    )
                  })}
                </div>
                <button className="mobileOnly" aria-label="Return to canvas" onClick={closePanel}>
                  <X />
                </button>
              </div>
            )}
            {returnCheck && !pdf && !checking && (
              <button className="returnCheck" onClick={() => openMode('Checkup')}>
                <ChevronLeft />
                Back to Checkup
              </button>
            )}
            {writing ? (
              <LetterEditor
                doc={doc}
                version={draft.version}
                letter={letter}
                end={endGroup}
                change={(field, value) =>
                  edit({ ...doc, letter: { ...letter, [field]: value } }, 'letter-' + field)
                }
                back={() => openMode('Edit')}
                preview={() => {
                  showPreview(true)
                  setMobile(false)
                  window.scrollTo(0, 0)
                }}
              />
            ) : mode === 'Design' ? (
              <Design doc={doc} edit={edit} />
            ) : checking || pdf ? (
              <Checkup
                doc={doc}
                pdf={pdf}
                ready={ready}
                findings={findings}
                passed={checks.passed}
                fitDismissed={dismissed.includes('page-fit')}
                hidden={checks.findings.length - findings.length}
                act={act}
                dismiss={(key) => dismiss((prev) => [...prev, key])}
                restore={() => dismiss([])}
                fit={() => {
                  backToCheck(true)
                  openMode('Fit')
                }}
                review={() => openMode(pdf ? 'Checkup' : 'PDF')}
                canNavigate={status === 'Saved on this device'}
              />
            ) : mode === 'Fit' ? (
              <Fit doc={doc} edit={edit} />
            ) : (
              <>
                <h2>{item.kind}</h2>
                <select
                  value={item.id}
                  aria-label="Selected entry"
                  onChange={(e) =>
                    mode === 'Coach' ? setActive(e.target.value) : select(e.target.value)
                  }
                >
                  {doc.items.map((row, n) => (
                    <option key={row.id} value={row.id}>
                      {n + 1}. {row.kind} {row.values[fields[row.kind][0]]?.slice(0, 25)}
                    </option>
                  ))}
                </select>
                {mode === 'Coach' && item.kind === 'GitHub activity' ? (
                  <p>
                    GitHub activity comes from your public calendar. Select a writing section to use
                    Coach.
                  </p>
                ) : mode === 'Coach' ? (
                  <Coach
                    pending={wording[item.id]}
                    revise={(draft) => setWording((prev) => ({ ...prev, [item.id]: draft }))}
                    item={item}
                    edit={(field) => select(item.id, field)}
                    apply={(field, v) => {
                      setWording((prev) => {
                        const next = { ...prev }
                        delete next[item.id]
                        return next
                      })
                      update(field, v)
                      if (returnCheck) openMode('Checkup')
                      else select(item.id, field)
                    }}
                  />
                ) : (
                  <>
                    {item.kind === 'Projects' && (
                      <RepositoryImport
                        key={item.id}
                        values={item.values}
                        apply={(changes) =>
                          edit({
                            ...doc,
                            items: doc.items.map((row) =>
                              row === item ? { ...row, values: { ...row.values, ...changes } } : row,
                            ),
                          })
                        }
                      />
                    )}
                    {item.kind === 'GitHub activity' && (
                      <ActivityEditor
                        key={item.id + (item.activity?.updated ?? '')}
                        activity={item.activity}
                        profile={doc.items[0].values.GitHub ?? ''}
                        accent={colors[doc.color]}
                        save={saveActivity}
                      />
                    )}
                    {item.kind === 'Profile' && (
                      <PhotoControl photo={doc.photo} change={(photo) => edit({ ...doc, photo })} />
                    )}
                    {fields[item.kind].map((field) => {
                      const key = item.id + field
                      const value = item.values[field] ?? ''
                      if (field === 'Dates')
                        return (
                          <div data-field={field} key={key}>
                            <DateFields value={value} onChange={(v) => update(field, v)} />
                          </div>
                        )
                      const error = issue(field, value)
                      const options = choices[field]
                      const attrs = {
                        'aria-label': field,
                        'aria-invalid': !!error,
                        'aria-describedby': error ? key.replaceAll(' ', '-') : undefined,
                        value,
                        onBlur: endGroup,
                        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                          update(field, e.target.value, key),
                      }
                      return (
                        <div key={key} data-field={field}>
                          <label>
                            {item.kind === 'Projects' && field === 'Link'
                              ? 'Repository or other link'
                              : field}
                            {options ? (
                              <select
                                aria-label={field}
                                aria-invalid={!!error}
                                aria-describedby={attrs['aria-describedby']}
                                value={choice(field, value) ?? value}
                                onChange={(e) => update(field, e.target.value)}
                              >
                                <option value="">Not specified</option>
                                {error && (
                                  <option disabled value={value}>
                                    Previous value: {value}
                                  </option>
                                )}
                                {options.map((o) => (
                                  <option key={o}>{o}</option>
                                ))}
                              </select>
                            ) : ['Highlights', 'Summary', 'Skills', 'Details'].includes(field) ||
                              value.includes('\n') ? (
                              <textarea rows={5} {...attrs} />
                            ) : (
                              <input
                                type={field === 'Email' ? 'email' : 'text'}
                                placeholder={hints[field]}
                                {...attrs}
                              />
                            )}
                          </label>
                          {error && (
                            <div id={attrs['aria-describedby']} className="fieldError">
                              {error}
                            </div>
                          )}
                        </div>
                      )
                    })}
                    {item.kind === 'Projects' && (
                      <button className="ghAdd" onClick={() => add('GitHub activity')}>
                        <Layers />
                        {doc.items.some((row) => row.kind === 'GitHub activity')
                          ? 'Edit GitHub activity'
                          : 'Add GitHub activity'}
                      </button>
                    )}
                    {index > 0 && (
                      <div className="row manage">
                        <button
                          disabled={index === 1}
                          aria-label="Move up"
                          onClick={() => edit(move(doc, item.id, -1))}
                        >
                          <ArrowUp />
                        </button>
                        <button
                          disabled={index === doc.items.length - 1}
                          aria-label="Move down"
                          onClick={() => edit(move(doc, item.id, 1))}
                        >
                          <ArrowDown />
                        </button>
                        <button
                          onClick={() => {
                            edit({ ...doc, items: doc.items.filter((r) => r !== item) })
                            setActive(doc.items[index - 1].id)
                          }}
                        >
                          <Trash2 /> Remove
                        </button>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
            {!pdf && (
              <button className="primary mobileOnly" onClick={closePanel}>
                Done
              </button>
            )}
          </aside>
        )}
      </main>
      <section className="printOnly">
        {writing ? <LetterPaper doc={doc} letter={letter} /> : <Paper doc={doc} />}
      </section>
    </div>
  )
}
