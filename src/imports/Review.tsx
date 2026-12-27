import { useState } from 'react'
import { Upload, ArrowRight } from 'lucide-react'
import { parse, read } from './read'
import { Paper, hasData } from '../templates/Paper'
import type { Resume } from '../resume/model'
export function Review({ start }: { start: (doc: Resume) => void }) {
  const [busy, loading] = useState(false),
    [error, report] = useState(''),
    [missing, warn] = useState<number[]>([]),
    [text, set] = useState(''),
    [file, name] = useState('')
  const doc = parse(text)
  async function load(f: File) {
    loading(true)
    report('')
    try {
      const result = await read(f)
      name(f.name)
      set(result.text)
      warn(result.missing)
    } catch (e) {
      report(
        e instanceof Error && e.message.startsWith('Choose')
          ? e.message
          : 'Could not read this file. Try an unlocked PDF, DOCX or UTF-8 TXT file.',
      )
    } finally {
      loading(false)
    }
  }
  return (
    <>
      <h1>Import your résumé</h1>
      <p>PDF with selectable text, DOCX or TXT · Up to 8 MB · Read on this device</p>
      <label className="primary upload">
        <Upload />
        {busy ? 'Reading…' : file ? 'Choose another file' : 'Choose file'}
        <input
          type="file"
          disabled={busy}
          accept=".pdf,.docx,.txt"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void load(f)
            e.target.value = ''
          }}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      {file && (
        <div className="review">
          <section>
            <h2>Review extracted text</h2>
            <p>{file}</p>
            {missing.length > 0 && (
              <p role="alert">
                No selectable text on pages {missing.join(', ')}. Paste missing text below or choose
                another file.
              </p>
            )}
            <p>
              Check reading order and headings. Edit this text to update the preview. Repeat the
              Experience heading for each job.
            </p>
            <textarea
              aria-label="Extracted text"
              rows={14}
              maxLength={100000}
              value={text}
              onChange={(e) => set(e.target.value)}
            />
            <button
              className="primary"
              disabled={busy || !doc.items.some(hasData)}
              onClick={() => start(doc)}
            >
              Create new draft <ArrowRight />
            </button>
          </section>
          <Paper doc={doc} />
        </div>
      )}
    </>
  )
}
