import type { Resume } from '../resume/model'
import type { Letter } from '../resume/letter'
import { Paper } from './Paper'

export function LetterPaper({ doc, letter }: { doc: Resume; letter: Letter }) {
  const profile = doc.items[0]
  const subject = [letter.role, letter.company].filter((s) => s.trim()).join(' · ')
  return (
    <Paper doc={{ ...doc, photo: undefined, items: [profile] }}>
      <div className="letterCopy">
        {letter.date && <div className="letterDate">{letter.date}</div>}
        {subject && <div className="category">{subject}</div>}
        {letter.greeting && <p>{letter.greeting}</p>}
        {[letter.opening, letter.body, letter.closing].map((text, i) =>
          text.trim() ? <p key={i}>{text}</p> : null,
        )}
        <div className="signature">
          {letter.signoff}
          <strong>{profile.values['Full name']}</strong>
        </div>
      </div>
    </Paper>
  )
}
