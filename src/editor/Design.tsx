import { Check, Palette } from 'lucide-react'
import { templates, fonts, sizes, colors, type Resume } from '../resume/model'
import './studio.css'

export function Design({ doc, edit }: { doc: Resume; edit: (doc: Resume) => void }) {
  return (
    <div className="designPanel">
      <small>
        <Palette size={15} /> Template studio
      </small>
      <h2>Make it yours.</h2>
      <div className="designGrid">
        {templates.map((t) => (
          <button
            key={t}
            aria-pressed={doc.template === t}
            onClick={() => edit({ ...doc, template: t })}
          >
            <span aria-hidden="true" className={'miniSheet ' + t} style={{ color: colors[doc.color] }}>
              <strong>Avery Lane</strong>
              <i />
              <b />
              <i />
              <i />
              <b />
              <i />
              <i />
            </span>
            {t}
            {doc.template === t && <Check size={15} />}
          </button>
        ))}
      </div>
      <label>
        Typeface
        <select
          aria-label="Typeface"
          value={doc.font ?? 'Default'}
          onChange={(e) => edit({ ...doc, font: e.target.value as Resume['font'] })}
        >
          {fonts.map((font) => (
            <option key={font}>{font}</option>
          ))}
        </select>
      </label>
      <label>
        Text size
        <select
          aria-label="Text size"
          value={doc.size ?? 'Standard'}
          onChange={(e) => edit({ ...doc, size: e.target.value as Resume['size'] })}
        >
          {sizes.map((size) => (
            <option key={size}>{size}</option>
          ))}
        </select>
      </label>
      <label>
        Accent
        <select
          aria-label="Accent"
          value={doc.color}
          onChange={(e) => edit({ ...doc, color: e.target.value as Resume['color'] })}
        >
          {Object.keys(colors).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        Line spacing
        <select
          aria-label="Line spacing"
          value={doc.compact ? 'Compact' : 'Standard'}
          onChange={(e) => edit({ ...doc, compact: e.target.value === 'Compact' })}
        >
          <option>Standard</option>
          <option>Compact</option>
        </select>
      </label>
      <p className="privateHint">
        Changes apply to this résumé and its cover letter. Use Undo to go back.
      </p>
    </div>
  )
}
