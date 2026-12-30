import { vagueOpening } from '../resume/checkup'
import { ArrowLeft, ArrowRight, Check, PenLine, Sparkles } from 'lucide-react'
import { questions, suggest, targets, type Answers } from '../resume/coach'
import type { Entry } from '../resume/model'

export type Wording = {
  original: string
  line: number
  answers: Answers
  step: number
  choice: number
  edits: Record<number, string>
}

export function startWording(original: string, line: number): Wording {
  return {
    original,
    line,
    step: 0,
    choice: 0,
    edits: {},
    answers: { action: (original.split('\n')[line] ?? '').replace(/^\s*(?:[-•*]\s+)?/, '') },
  }
}

export function Coach({
  item,
  pending,
  revise,
  apply,
  edit,
}: {
  pending?: Wording
  revise: (wording: Wording) => void
  item: Entry
  apply: (field: string, value: string) => void
  edit: (field: string) => void
}) {
  const field = targets[item.kind]
  const original = item.values[field] ?? ''
  const lines = original.split('\n')
  const initial = (line: number) => startWording(original, line)
  const state = pending?.original === original ? pending : initial(0)
  const { line, step, answers, choice, edits } = state
  const list = questions(item.kind, answers)
  const action = answers.action ?? ''
  const current = list[step]
  const exact = item.kind === 'Languages' || item.kind === 'Certifications'
  const options = suggest(item.kind, answers)
  const draft = edits[choice] ?? options[choice] ?? ''
  const prefix = lines[line].match(/^\s*(?:[-•*]\s+)?/)?.[0] ?? ''
  const next = lines.map((v, i) => (i === line ? prefix + draft.trim() : v)).join('\n')
  const go = (index: number) => {
    revise({ ...state, step: index })
    requestAnimationFrame(() => {
      const panel = document.querySelector<HTMLElement>('.editor .panel')
      if (panel) panel.scrollTop = 0
      if (matchMedia('(max-width:780px)').matches) window.scrollTo(0, 0)
    })
  }
  const changeAnswer = (value: string) => {
    revise({ ...state, answers: { ...answers, [current.key]: value }, edits: {}, choice: 0 })
  }
  return (
    <div className="guidance coach">
      {lines.length > 1 && (
        <label>
          Line to improve
          <select
            aria-label="Line to improve"
            value={line}
            onChange={(e) => revise(initial(Number(e.target.value)))}
          >
            {lines.map((v, i) => (
              <option key={i} value={i}>
                {i + 1}. {v.slice(0, 45) || 'Blank line'}
              </option>
            ))}
          </select>
        </label>
      )}
      {current ? (
        <>
          <div className="sunNote" aria-live="polite">
            <small>
              <Sparkles />
              Writing coach {exact ? '' : ' · ' + (step + 1) + ' of ' + list.length}
            </small>
            <h2>{current.title}</h2>
            <p>{current.hint}</p>
          </div>
          {step > 0 && (
            <div className="coachContext">
              <small>Your starting point</small>
              <p className="originalCopy">{answers.action}</p>
            </div>
          )}
          <label>
            {step ? 'Your answer (optional)' : 'Your starting point'}
            <textarea
              key={current.key}
              rows={step ? 3 : 4}
              aria-label={current.title}
              placeholder={current.placeholder}
              value={answers[current.key] ?? ''}
              onChange={(e) => changeAnswer(e.target.value)}
            />
          </label>
          {step === 0 && vagueOpening.test(action) && (
            <div className="verbChoices">
              <p>Which verb fits your contribution? Choose one or write your own above.</p>
              {['Designed', 'Built', 'Tested', 'Organized'].map((verb) => (
                <button key={verb} onClick={() => changeAnswer(action.replace(vagueOpening, verb))}>
                  {verb}
                </button>
              ))}
            </div>
          )}
          <div className="coachActions">
            {step > 0 && (
              <button onClick={() => go(step - 1)}>
                <ArrowLeft />
                Back
              </button>
            )}
            {exact ? (
              <button
                className="primary"
                disabled={!draft.trim() || next === original}
                onClick={() => apply(field, next)}
              >
                <Check />
                Save name
              </button>
            ) : (
              <button
                className="primary"
                disabled={!answers.action?.trim()}
                onClick={() => go(step + 1)}
              >
                {step === list.length - 1
                  ? 'Suggest wording'
                  : step && !answers[current.key]?.trim()
                    ? 'Skip'
                    : 'Next'}{' '}
                <ArrowRight />
              </button>
            )}
          </div>
          {step === 0 && (
            <button className="editOriginal" onClick={() => edit(field)}>
              <PenLine />
              Edit original
            </button>
          )}
        </>
      ) : (
        <>
          <div className="sunNote" aria-live="polite">
            <small>
              <Sparkles />
              Writing coach
            </small>
            <h2>{options[choice] === answers.action?.trim() ? 'Add a detail.' : 'Your rewrite'}</h2>
            <p>
              {options[choice] === answers.action?.trim()
                ? 'I couldn’t improve this wording yet. Add a concrete detail or edit the text below.'
                : 'Based on your answers. Check the wording and facts before applying.'}
            </p>
          </div>
          {lines[line] && (
            <div>
              <small>On your résumé</small>
              <p className="originalCopy">{lines[line]}</p>
            </div>
          )}
          {options.length > 1 && (
            <div className="studioModes" role="group" aria-label="Wording style">
              {options.map((_, i) => (
                <button
                  key={i}
                  aria-pressed={i === choice}
                  onClick={() => revise({ ...state, choice: i })}
                >
                  {item.kind === 'Skills'
                    ? i
                      ? 'Commas'
                      : 'Dots'
                    : i
                      ? answers.result?.trim()
                        ? 'Result first'
                        : 'Users first'
                      : 'Action first'}
                </button>
              ))}
            </div>
          )}
          <label>
            Suggested wording
            <textarea
              aria-label="Suggested wording"
              rows={6}
              value={draft}
              onChange={(e) => revise({ ...state, edits: { ...edits, [choice]: e.target.value } })}
            />
          </label>
          <div className="coachActions">
            <button
              className="primary"
              disabled={!draft.trim() || next === original}
              onClick={() => apply(field, next)}
            >
              <Check />
              Use suggestion
            </button>
            <button onClick={() => go(0)}>
              <ArrowLeft />
              Edit answers
            </button>
          </div>
        </>
      )}
      <div className="privateHint">
        On-device coaching · Only the wording you accept is saved to your résumé.
      </div>
    </div>
  )
}
