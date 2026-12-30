import { useMemo, useState } from 'react'
import { CheckCircle2, List, Link2, CircleDashed, ChevronDown } from 'lucide-react'
import { matchSkills, type Level, type Source } from '../resume/evidence'
import type { Job } from '../resume/jobs'
import type { Resume } from '../resume/model'
import './matches.css'

const labels = {
  example: 'Example found',
  mention: 'Mention only',
  related: 'Related only',
  missing: 'Not found',
}
const icons = { example: CheckCircle2, mention: List, related: Link2, missing: CircleDashed }
const levels = Object.keys(labels) as Level[]

export function Excerpt({ source }: { source: Source }) {
  const { section, text, start, end, level } = source
  return (
    <div className="matchExcerpt">
      <b>
        {section}
        {level === 'related' ? ' · Related term' : ''}
      </b>
      <div>
        {text.slice(0, start)}
        <mark>{text.slice(start, end)}</mark>
        {text.slice(end)}
      </div>
    </div>
  )
}

export function SkillMatches({ doc, job }: { doc: Resume; job: Job }) {
  const matches = useMemo(() => matchSkills(doc, job), [doc, job])
  const [filter, select] = useState<Level | 'all'>('all')
  const active = matches.some((m) => m.level === filter) ? filter : 'all'
  if (!matches.length)
    return (
      <p className="matchIntro">
        Add skills in “Skills mentioned” in the job description to check this version.
      </p>
    )
  return (
    <section className="skillMatches" aria-label="Skill evidence">
      <p className="matchIntro">
        An example pairs the skill with an action in a résumé entry. Review the highlighted text to check
        the connection.
      </p>
      <div className="matchFilters" aria-label="Filter skills" role="group">
        <button type="button" aria-pressed={active === 'all'} onClick={() => select('all')}>
          All {matches.length}
        </button>
        {levels.map((level) => {
          const count = matches.filter((m) => m.level === level).length
          return (
            count > 0 && (
              <button
                key={level}
                type="button"
                aria-pressed={active === level}
                onClick={() => select(level)}
              >
                {labels[level]} {count}
              </button>
            )
          )
        })}
      </div>
      {matches
        .filter((m) => active === 'all' || active === m.level)
        .map((m) => {
          const Icon = icons[m.level]
          return (
            <div className="matchRow" key={m.skill}>
              <div className="matchTerm">
                <strong>{m.skill}</strong>
                <span>{m.requirements.join(' · ') || 'Job skills'}</span>
                <span className={'matchBadge ' + m.level}>
                  <Icon />
                  {labels[m.level]}
                </span>
              </div>
              <div className="matchSources">
                {m.sources.length ? (
                  <>
                    <Excerpt source={m.sources[0]} />
                    {m.level === 'related' && (
                      <p>
                        Check whether you used {m.skill} directly. This term alone doesn’t establish
                        that.
                      </p>
                    )}
                    {m.sources.length > 1 && (
                      <details>
                        <summary>More sources ({m.sources.length - 1})</summary>
                        {m.sources.slice(1).map((s, i) => (
                          <Excerpt key={i} source={s} />
                        ))}
                      </details>
                    )}
                  </>
                ) : (
                  <p>
                    No reference to {m.skill} found in this version. Include it only if you have relevant
                    experience.
                  </p>
                )}
              </div>
            </div>
          )
        })}
    </section>
  )
}

export function MatchPreview({ doc, job }: { doc: Resume; job: Job }) {
  const [open, setOpen] = useState(false)
  return (
    <details className="matchPreview" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>
        Check skill matches <ChevronDown />
      </summary>
      {open && <SkillMatches doc={doc} job={job} />}
    </details>
  )
}
