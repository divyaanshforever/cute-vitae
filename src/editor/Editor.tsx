import { useEffect, useRef, useState } from 'react'
import {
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
  type Template,
} from '../resume/model'
import { save, Conflict } from '../storage/drafts'
import { Paper, hasData } from '../templates/Paper'
import { Brand } from '../ui/Brand'

export function Editor({ draft }: { draft: Draft }) {
  const [history, setHistory] = useState<History>({ past: [], current: draft.doc, future: [] })
  const doc = history.current
  const [active, setActive] = useState(doc.items[0].id)
  const item = doc.items.find((i) => i.id === active) ?? doc.items[0]
  const index = doc.items.indexOf(item)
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
  useEffect(() => {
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
  function select(id: string) {
    setActive(id)
    setMobile(true)
    requestAnimationFrame(() => {
      const pane = panel.current
      if (!pane) return
      pane.scrollTop = 0
      if (matchMedia('(max-width:780px)').matches) window.scrollTo(0, 0)
      pane.querySelector<HTMLElement>('input,textarea')?.focus({ preventScroll: true })
    })
  }
  function closePanel() {
    setMobile(false)
    requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('.desk .selected')?.focus())
  }
  function add(kind: Kind) {
    const existing = doc.items.find((i) => i.kind === kind)
    if (existing && (kind === 'Profile' || kind === 'Summary')) return select(existing.id)
    const row = entry(kind)
    const items = doc.items.slice()
    const last = items.findLastIndex((i) => i.kind === kind)
    items.splice(last < 0 ? items.length : last + 1, 0, row)
    edit({ ...doc, items })
    select(row.id)
  }
  function undo(redo = false) {
    setHistory((h) => travel(h, redo))
  }
  const ready = doc.items.some(hasData)
  useEffect(() => {
    document.title = (doc.name || 'Résumé') + ' · Cute Vitae'
  }, [doc.name])
  return (
    <div
      className={'editor' + (preview ? ' preview' : '') + (mobile ? ' editing' : '')}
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
              showPreview(!preview)
              setMobile(false)
            }}
          >
            {preview ? <ChevronLeft /> : <Eye />}
            {preview ? 'Edit' : 'Preview'}
          </button>
          <button className="primary" disabled={!ready} onClick={() => window.print()}>
            <Download /> Export PDF
          </button>
        </div>
      </header>
      <div className="status">
        <span role="status">{status}</span>
        {status.startsWith('Save failed') && <button onClick={() => persist(doc)}>Retry</button>}
        {status.startsWith('Changed') && (
          <>
            <button
              onClick={() => {
                saved.current = { ...saved.current, id: crypto.randomUUID(), revision: 0 }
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
          {!preview && (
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
              <select
                aria-label="Template"
                value={doc.template}
                onChange={(e) => edit({ ...doc, template: e.target.value as Template })}
              >
                <option>Classic</option>
                <option>Modern</option>
              </select>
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
          {preview && !ready && <p>Add some text to preview your résumé.</p>}
          <Paper
            doc={doc}
            select={preview ? undefined : select}
            active={preview ? undefined : item.id}
          />
        </section>
        {!preview && (
          <aside ref={panel} className="panel">
            <div className="row">
              <small>Section editor</small>
              <button className="mobileOnly" aria-label="Return to canvas" onClick={closePanel}>
                <X />
              </button>
            </div>
            <h2>{item.kind}</h2>
            <select value={item.id} aria-label="Selected entry" onChange={(e) => select(e.target.value)}>
              {doc.items.map((row, n) => (
                <option key={row.id} value={row.id}>
                  {n + 1}. {row.kind} {row.values[fields[row.kind][0]]?.slice(0, 25)}
                </option>
              ))}
            </select>
            {fields[item.kind].map((field) => {
              const attrs = {
                value: item.values[field] ?? '',
                onBlur: endGroup,
                onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                  edit(
                    {
                      ...doc,
                      items: doc.items.map((row) =>
                        row === item
                          ? { ...row, values: { ...row.values, [field]: e.target.value } }
                          : row,
                      ),
                    },
                    item.id + field,
                  ),
              }
              return (
                <label key={item.id + field}>
                  {field}
                  {['Highlights', 'Summary', 'Skills', 'Details'].includes(field) ||
                  attrs.value.includes('\n') ? (
                    <textarea rows={5} {...attrs} />
                  ) : (
                    <input {...attrs} />
                  )}
                </label>
              )
            })}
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
            <button className="primary mobileOnly" onClick={closePanel}>
              Done
            </button>
          </aside>
        )}
      </main>
      <section className="printOnly">
        <Paper doc={doc} />
      </section>
    </div>
  )
}
