import { Minimize2, RotateCcw } from 'lucide-react'
import { usePageFit } from '../print/Measure'
import type { Resume } from '../resume/model'
import { hasData } from '../templates/Paper'

export function Fit({ doc, edit }: { doc: Resume; edit: (doc: Resume) => void }) {
  const { size, probe } = usePageFit(doc)
  const { normal, compact, limit } = size
  const current = doc.compact ? compact : normal
  const empty = !doc.items.some(hasData)
  const mm = (n: number) => Math.ceil((n * 267) / limit)
  const fits = current <= limit
  return (
    <div className="guidance">
      {probe}
      <div className="sunNote">
        <small>
          <Minimize2 /> Page fit
        </small>
        <h2 aria-live="polite">
          {!limit
            ? 'Measuring…'
            : empty
              ? 'Start with your story.'
              : fits
                ? 'Fits on one page.'
                : mm(current - limit) + ' mm over one page.'}
        </h2>
        <p>
          {!limit
            ? 'Measuring…'
            : empty
              ? 'Add content to see how much space it takes on A4.'
              : fits
                ? 'There’s room for everything at the current spacing.'
                : compact <= limit
                  ? 'Compact spacing can bring this draft onto one page.'
                  : 'Even with tighter spacing, this draft needs more than one page. Keep the detail or shorten a section.'}
        </p>
      </div>
      {!empty && limit > 0 && (
        <>
          <div className="fitSheet">
            <div style={{ width: Math.min(100, (current / limit) * 100) + '%' }} />
          </div>
          <div className="row">
            <b>{doc.compact ? 'Compact' : 'Standard'}</b>
            <span>{mm(current)} / 267 mm</span>
          </div>
          <div className="row">
            <b>{doc.compact ? 'Space saved' : 'Potential savings'}</b>
            <span>{Math.max(0, Math.round(((normal - compact) * 267) / limit))} mm</span>
          </div>
          <p>Compact spacing reduces gaps and line spacing. All text stays at the same size.</p>
          <button className="primary" onClick={() => edit({ ...doc, compact: !doc.compact })}>
            {doc.compact ? <RotateCcw /> : <Minimize2 />}
            {doc.compact
              ? 'Restore spacing'
              : fits || compact > limit
                ? 'Use compact spacing'
                : 'Fit to one page'}
          </button>
          <div className="privateHint">
            A4 estimate · 15 mm margins ·{' '}
            {doc.size === 'Small' ? 9.5 : doc.size === 'Large' ? 11.5 : 10.5} pt body text. Check the
            print preview at 100% scale for final page breaks.
          </div>
        </>
      )}
    </div>
  )
}
