import { useEffect, useState } from 'react'
import { Versions } from './Versions'
import { Discover } from './Discover'
import { insertEntries } from '../resume/discovery'
import {
  Layers,
  Compass,
  Trash2,
  FilePlus2,
  Upload,
  PanelsTopLeft,
  ArrowUpRight,
  ChevronLeft,
} from 'lucide-react'
import { Brand } from '../ui/Brand'
import { blank, type Resume, type Draft } from '../resume/model'
import { list, remove, HasVersions } from '../storage/drafts'
import { Editor } from '../editor/Editor'
import { example, Paper } from '../templates/Paper'
import { Review } from '../imports/Review'
export default function Builder() {
  const [discover, setDiscover] = useState(false)
  const [draft, open] = useState<Draft>(),
    [drafts, set] = useState<Draft[]>(),
    [warning, warn] = useState('')
  const query = new URLSearchParams(location.search),
    view = query.get('view')
  useEffect(() => {
    const id = new URLSearchParams(location.search).get('id')
    list()
      .then(({ drafts, invalid }) => {
        set(drafts)
        const found = drafts.find((d) => d.id === id)
        if (found) open(found)
        else if (id || invalid) warn('A draft is missing or unreadable. Your other drafts are safe.')
      })
      .catch(() => {
        set([])
        warn('Storage unavailable. Changes are temporary. Export before leaving.')
      })
  }, [])
  async function forget(d: Draft) {
    if (
      !confirm(
        'Delete “' + (d.doc.name || 'Untitled résumé') + '” from this browser? This cannot be undone.',
      )
    )
      return
    try {
      await remove(d)
      set((rows) => rows?.filter((row) => row.id !== d.id))
    } catch (error) {
      if (error instanceof HasVersions) {
        warn('This master has application versions. Remove them in Versions before deleting the master.')
        return
      }
      warn('Could not delete the draft. Refresh and check for changes in another tab.')
    }
  }
  function start(doc: Resume) {
    const id = crypto.randomUUID()
    window.history.replaceState(null, '', '/builder?id=' + id)
    open({ doc, id, updated: Date.now(), revision: 0, schema: 2 })
  }
  if (!drafts) return <p role="status">Opening drafts…</p>
  if (draft) return <Editor draft={draft} />
  if (discover)
    return (
      <Discover
        onExit={() => setDiscover(false)}
        onAdd={(rows) => start(insertEntries(blank(), rows))}
      />
    )
  const selected = drafts.find((d) => d.id === query.get('versions'))
  const choices = [
    { label: 'Start fresh', note: 'Open a blank résumé', Icon: FilePlus2, action: () => start(blank()) },
    {
      label: 'Import résumé',
      note: 'Use a PDF, DOCX or TXT',
      Icon: Upload,
      action: () => location.assign('/builder?view=import'),
    },
    {
      label: 'Browse templates',
      note: 'Start with a layout',
      Icon: PanelsTopLeft,
      action: () => location.assign('/builder?view=templates'),
    },
  ]
  return (
    <div className="wrap hub">
      <header>
        <Brand />
        <a href={view || selected ? '/builder' : '/'}>
          <ChevronLeft />
          {view || selected ? 'All drafts' : 'Home'}
        </a>
      </header>
      <main>
        {warning && <p role="alert">{warning}</p>}
        {selected ? (
          <Versions drafts={drafts} initial={selected} />
        ) : view === 'import' ? (
          <Review start={start} />
        ) : view === 'templates' ? (
          <>
            <small>Template library</small>
            <h1>Pick your starting point.</h1>
            <p>Examples only. Your draft starts empty, and you can switch designs anytime.</p>
            <div className="gallery">
              {(['Classic', 'Modern'] as const).map((t) => (
                <button className="tile" key={t} onClick={() => start(blank(t))}>
                  <div className="row">
                    Use {t}
                    <ArrowUpRight />
                  </div>
                  <Paper
                    links={false}
                    doc={{ ...example, template: t, color: t === 'Classic' ? 'Ink' : 'Pine' }}
                  />
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <small>Workspace</small>
            <h1>How would you like to start?</h1>
            <div className="cards">
              {choices.map(({ label, note, Icon, action }) => (
                <button className="tile" key={label} onClick={action}>
                  <div className="row">
                    <Icon size={29} />
                    <ArrowUpRight />
                  </div>
                  <h3>{label}</h3>
                  <span>{note}</span>
                </button>
              ))}
            </div>
            <button className="discoverLaunch" onClick={() => setDiscover(true)}>
              <Compass />
              <span>
                <b>Discover experience</b>Turn club activities, projects and volunteering into résumé
                entries.
              </span>
              <ArrowUpRight />
            </button>
            <section className="drafts">
              <h2>Your drafts</h2>
              <p>
                {drafts.length
                  ? 'Saved only in this browser.'
                  : 'Your saved résumés will appear here on this device.'}
              </p>
              {drafts
                .filter((d) => !d.version)
                .map((d) => (
                  <div className="row" key={d.id}>
                    <a className="row" href={'/builder?id=' + d.id}>
                      <b>{d.doc.name || 'Untitled résumé'}</b>
                      <span>
                        {d.doc.template} · {new Date(d.updated).toLocaleDateString()}
                      </span>
                      <ArrowUpRight />
                    </a>
                    <button
                      className="versionsLink"
                      onClick={() => location.assign('/builder?versions=' + encodeURIComponent(d.id))}
                    >
                      <Layers />
                      Versions {drafts.filter((row) => row.version?.masterId === d.id).length || ''}
                    </button>
                    <button aria-label={'Delete ' + d.doc.name} onClick={() => void forget(d)}>
                      <Trash2 />
                    </button>
                  </div>
                ))}
            </section>
          </>
        )}
      </main>
    </div>
  )
}
