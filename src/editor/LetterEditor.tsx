import { Mail, ArrowLeft, Eye } from 'lucide-react'
import { examples, type Letter } from '../resume/letter'
import type { Resume, Version } from '../resume/model'
export function LetterEditor({
  doc,
  letter,
  version,
  change,
  end,
  back,
  preview,
}: {
  doc: Resume
  letter: Letter
  version?: Version
  change: (field: keyof Letter, value: string) => void
  end: () => void
  back: () => void
  preview: () => void
}) {
  const lines = examples(doc)
  function field(key: keyof Letter, label: string, placeholder = '', rows = 0) {
    const attrs = {
      value: letter[key],
      onBlur: end,
      placeholder,
      'aria-label': label,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        change(key, e.target.value),
    }
    return (
      <label>
        {label}
        {rows ? <textarea rows={rows} {...attrs} /> : <input {...attrs} />}
      </label>
    )
  }
  const count = [letter.opening, letter.body, letter.closing]
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
  return (
    <div className="letterEditor guidance">
      <button className="returnCheck" onClick={back}>
        <ArrowLeft /> Back to résumé
      </button>
      <div className="sunNote">
        <small>
          <Mail /> Cover letter studio
        </small>
        <h2>Tell your story.</h2>
        <p>Your header and design follow this résumé. The letter saves with this draft.</p>
      </div>
      {field('company', 'Company', 'Organization name')}
      {field('role', 'Role', 'Position title')}
      {field('date', 'Letter date', 'Optional')}
      {field('greeting', 'Greeting')}
      {version?.job?.required && (
        <details className="jobPrompt">
          <summary>Job requirements</summary>
          <p>{version.job.required}</p>
          <small>For reference only</small>
        </details>
      )}
      {field('opening', 'Opening', 'Why this role, and why this team?', 4)}
      {lines.length > 0 && (
        <label>
          Use a résumé example
          <select
            value=""
            onChange={(e) => {
              const line = lines[Number(e.target.value)]
              if (line) change('body', [letter.body, line].filter(Boolean).join('\n\n'))
            }}
          >
            <option value="" disabled>
              Insert into your story…
            </option>
            {lines.map((line, i) => (
              <option key={i} value={i}>
                {line}
              </option>
            ))}
          </select>
        </label>
      )}
      {field('body', 'Your story', 'Describe a specific challenge, what you did and how it helped.', 6)}
      {field('closing', 'Closing', 'What would you like to discuss with the team?', 3)}
      {field('signoff', 'Sign-off')}
      <p className="privateHint">
        {count} {count === 1 ? 'word' : 'words'} ·{' '}
        {count
          ? 'Only the letter and your profile appear in this PDF.'
          : 'Write at least one paragraph to export.'}
      </p>
      <button className="primary full" onClick={preview}>
        <Eye />
        Preview letter
      </button>
    </div>
  )
}
