import {
  CircleAlert,
  Lightbulb,
  Check,
  ChevronDown,
  Sparkles,
  Download,
  Minimize2,
  FileText,
  HeartPulse,
} from 'lucide-react'
import { usePageFit } from '../print/Measure'
import type { Resume } from '../resume/model'
import type { Finding } from '../resume/checkup'
import './checkup.css'

type Props = {
  doc: Resume
  pdf: boolean
  ready: boolean
  findings: Finding[]
  passed: string[]
  fitDismissed: boolean
  hidden: number
  act: (f: Finding) => void
  dismiss: (key: string) => void
  restore: () => void
  fit: () => void
  review: () => void
  canNavigate: boolean
}
export function Checkup({
  doc,
  pdf,
  ready,
  findings,
  passed,
  fitDismissed,
  hidden,
  act,
  dismiss,
  restore,
  fit,
  review,
  canNavigate,
}: Props) {
  const { size, probe } = usePageFit(doc)
  const height = doc.compact ? size.compact : size.normal
  const overflow = ready && size.limit > 0 && height > size.limit
  const showFit = overflow && !fitDismissed
  const dismissedCount = hidden + Number(overflow && fitDismissed)
  const errors = findings.filter((f) => f.blocking)
  const tips = findings.filter((f) => !f.blocking)
  const good = [...passed]
  if (ready && size.limit && !overflow) good.push('Fits on one A4 page')
  const extra = Math.ceil(((height - size.limit) * 267) / size.limit)
  const blocked = !ready || errors.length > 0
  const summary = !ready
    ? 'Add résumé content to start.'
    : errors.length
      ? errors.length + ' ' + (errors.length === 1 ? 'fix' : 'fixes') + ' before export.'
      : tips.length || showFit
        ? 'Only optional suggestions remain.'
        : 'All essential checks passed.'
  function card(f: Finding) {
    const row = doc.items.find((item) => item.id === f.id)!
    const excerpt = f.line === undefined ? '' : row.values[f.field]?.split('\n')[f.line]
    return (
      <div key={f.key} className={'finding' + (f.blocking ? ' blocking' : '')}>
        <span className="pinNumber">{findings.indexOf(f) + 1}</span>
        <div>
          <b>{f.title}</b>
          <div className="findingSource">
            {f.action === 'match'
              ? 'Application version'
              : row.kind + ' · ' + f.field + (f.line !== undefined ? ' · Line ' + (f.line + 1) : '')}
          </div>
          {excerpt && <div className="quote">{excerpt}</div>}
          <p>{f.detail}</p>
          <div className="findingActions">
            <button disabled={f.action === 'match' && !canNavigate} onClick={() => act(f)}>
              {f.action === 'coach' ? (
                <>
                  <Sparkles />
                  Open Coach
                </>
              ) : f.action === 'period' ? (
                <>
                  <Check />
                  Add period
                </>
              ) : f.action === 'match' ? (
                'Skill matches'
              ) : f.blocking ? (
                'Fix in Studio'
              ) : (
                'Edit field'
              )}
            </button>
            {!f.blocking && <button onClick={() => dismiss(f.key)}>Dismiss</button>}
          </div>
        </div>
      </div>
    )
  }
  const fitNotice = showFit && (
    <div className="finding">
      <Minimize2 />
      <div>
        <b>{extra} mm over one page</b>
        <p>Keep the extra page or try tighter spacing.</p>
        <div className="findingActions">
          <button onClick={fit}>Check page fit</button>
          <button onClick={() => dismiss('page-fit')}>Dismiss</button>
        </div>
      </div>
    </div>
  )
  return (
    <div className="checkup">
      {probe}
      {pdf ? (
        <>
          <small>PDF review</small>
          <h2>{blocked ? 'Before you export' : 'Ready to export.'}</h2>
          <div className="pdfFile">
            <FileText />
            <div>
              <b>{doc.name || 'Résumé'}.pdf</b>
              <p>
                {doc.template} · A4 · {doc.compact ? 'Compact' : 'Standard'}
              </p>
            </div>
          </div>
          <p>{blocked ? summary : 'The PDF excludes Checkup marks and editor notes.'}</p>
          {!blocked && (
            <button className="primary full" onClick={() => window.print()}>
              <Download />
              Print / Save PDF
            </button>
          )}
          {errors.map(card)}
          {fitNotice}
          {tips.length > 0 && (
            <p className="pdfHint">
              {tips.length} optional {tips.length === 1 ? 'suggestion' : 'suggestions'}. You can export
              without making these changes.
            </p>
          )}
          <button className="full" onClick={review}>
            <HeartPulse />
            Back to Checkup
          </button>
        </>
      ) : (
        <>
          <div className="checkHero">
            <div>
              <small>Résumé checkup</small>
              <h2>
                {!ready
                  ? 'Start here.'
                  : blocked
                    ? 'Almost there.'
                    : tips.length || showFit
                      ? 'Looking good.'
                      : 'Ready to go!'}
              </h2>
              <p aria-live="polite">{summary}</p>
            </div>
            <div className="checkArt" aria-hidden="true">
              <div>
                ✓ ━<br />✓ ━<br />✓ ━
              </div>
              <img alt="" src="/favicon.svg" />
            </div>
          </div>
          {errors.length > 0 && (
            <>
              <h3 className="checkError">
                <CircleAlert />
                Needs attention <span>{errors.length}</span>
              </h3>
              {errors.map(card)}
            </>
          )}
          {(tips.length > 0 || showFit) && (
            <>
              <h3>
                <Lightbulb />
                Worth improving <span>{tips.length + Number(showFit)}</span>
              </h3>
              {tips.map(card)}
              {fitNotice}
            </>
          )}
          {good.length > 0 && (
            <details className="goodChecks">
              <summary>
                <Check />
                Looking good · {good.length}
                <ChevronDown />
              </summary>
              {good.map((text) => (
                <p key={text}>
                  <Check />
                  {text}
                </p>
              ))}
            </details>
          )}
          {dismissedCount > 0 && (
            <button className="full" onClick={restore}>
              Restore dismissed ({dismissedCount})
            </button>
          )}
          {ready && (
            <button className="primary full" onClick={review}>
              <FileText />
              Review PDF
            </button>
          )}
        </>
      )}
    </div>
  )
}
