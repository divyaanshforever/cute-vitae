import { MatchPreview } from './SkillMatches'
import { useState } from 'react'
import { FileText, LockKeyhole, ScanText, Trash2 } from 'lucide-react'
import { groups, jobLimit, parseJob, type Job } from '../resume/jobs'
import type { Version, Resume } from '../resume/model'
import './job.css'

export type Application = { role: string; company: string; job?: Job }
export function JobFields({
  doc,
  initial,
  mode,
  duplicate,
  onSave,
  busy,
  onCancel,
  name,
}: {
  doc: Resume
  initial?: Version
  mode: 'new' | 'job' | 'rename'
  duplicate: boolean
  onSave: (data: Application, name: string) => void
  busy: boolean
  onCancel: () => void
  name: string
}) {
  const [open, setOpen] = useState(mode === 'job')
  const [text, setText] = useState(initial?.job?.description ?? '')
  const [data, setData] = useState<Application>({
    company: initial?.company ?? '',
    role: initial?.role ?? '',
    job: initial?.job,
  })
  const [versionName, rename] = useState(mode === 'rename' ? name : '')
  const { job } = data
  const reviewed = !!job && job.description === text
  const tooLong = text.length > jobLimit
  const disabled = busy || (open && !reviewed)
  function analyze() {
    const parsed = parseJob(text)
    setData({
      company: data.company.trim() || parsed.company,
      role: data.role.trim() || parsed.role,
      job: parsed.job,
    })
  }
  function change(key: keyof Job, value: string) {
    if (job) setData({ ...data, job: { ...job, [key]: value } })
  }
  function clear() {
    if (initial?.job && !confirm('Remove this job description and breakdown when you save?')) return
    setData({ ...data, job: undefined })
    setText('')
    setOpen(false)
  }
  return (
    <form
      className={open && reviewed ? 'jobForm' : undefined}
      onSubmit={(e) => {
        e.preventDefault()
        if (!disabled)
          onSave({ ...data, company: data.company.trim(), role: data.role.trim() }, versionName.trim())
      }}
    >
      <small>{mode === 'new' ? 'Independent copy' : 'Application details'}</small>
      <h1>
        {mode === 'job'
          ? 'Job description'
          : mode === 'rename'
            ? 'Rename version'
            : duplicate
              ? 'Duplicate version'
              : 'New version'}
      </h1>
      <p>
        {mode === 'job'
          ? name
          : mode === 'rename'
            ? 'These details stay off your exported résumé.'
            : 'Start with a copy of “' +
              name +
              '”. Paste a job listing to fill in the details or enter them yourself.'}
      </p>
      <div className={open && reviewed ? 'jobColumns' : undefined}>
        <div>
          {mode === 'rename' ? null : !open ? (
            <button className="jobLaunch" type="button" onClick={() => setOpen(true)}>
              <FileText />
              Add job description
            </button>
          ) : (
            <div className="jobPanel">
              <div className="row">
                <small>Job description</small>
                <span className="vLocal">
                  <LockKeyhole />
                  On this device
                </span>
              </div>
              <textarea
                aria-label="Job description"
                placeholder={
                  'Paste the listing here, including the job title, company and requirements.'
                }
                rows={7}
                spellCheck={false}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              {tooLong && (
                <p role="alert">
                  Shorten the listing to {jobLimit.toLocaleString()} characters or fewer.
                </p>
              )}
              <div className="jobTools">
                {!reviewed && (
                  <button
                    type="button"
                    className="primary"
                    disabled={!text.trim() || tooLong}
                    onClick={analyze}
                  >
                    <ScanText />
                    {job ? 'Update breakdown' : 'Analyze listing'}
                  </button>
                )}
                <button type="button" onClick={clear}>
                  <Trash2 />
                  {initial?.job ? 'Remove listing' : 'Skip listing'}
                </button>
              </div>
              {job && !reviewed && (
                <p>Updating replaces the breakdown. Your company and role fields stay as entered.</p>
              )}
            </div>
          )}
          <div className="vGrid">
            <label>
              Company
              <input
                name="company"
                placeholder="e.g. Orbit"
                value={data.company}
                onChange={(e) => setData({ ...data, company: e.target.value })}
              />
            </label>
            <label>
              Role
              <input
                name="role"
                placeholder="e.g. Product Designer"
                value={data.role}
                onChange={(e) => setData({ ...data, role: e.target.value })}
              />
            </label>
          </div>
          {open && reviewed && (
            <>
              <label>
                Location
                <input
                  value={job.location}
                  placeholder="e.g. Remote"
                  onChange={(e) => change('location', e.target.value)}
                />
              </label>
            </>
          )}
          {mode !== 'job' && (
            <label>
              Version name
              <input
                name="name"
                placeholder="Use role and company"
                value={versionName}
                onChange={(e) => rename(e.target.value)}
              />
            </label>
          )}
        </div>
        <div>
          {open && reviewed && (
            <div className="jobReview" role="status">
              <b>Review the details</b>
              <p>
                Check the extracted text and fill in anything missing. These notes stay off your résumé.
              </p>
            </div>
          )}
          {open && reviewed && (
            <>
              <label>
                Skills mentioned
                <input
                  value={job.skills}
                  placeholder="Add skills separated by commas"
                  onChange={(e) => change('skills', e.target.value)}
                />
              </label>
              <div className="jobTags">
                {[
                  ...new Set(
                    job.skills
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  ),
                ].map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
              {(Object.keys(groups) as (keyof typeof groups)[]).map((key) => (
                <label key={key}>
                  {groups[key]}
                  <textarea
                    value={job[key]}
                    rows={Math.min(7, Math.max(2, job[key].split('\n').length + 1))}
                    placeholder="None detected. Add any relevant details here."
                    onChange={(e) => change(key, e.target.value)}
                  />
                </label>
              ))}
            </>
          )}
        </div>
      </div>
      {open && reviewed && <MatchPreview doc={doc} job={job} />}
      <div className="vActions">
        <button type="submit" className="primary" disabled={disabled}>
          {mode !== 'new' ? 'Save changes' : 'Create & edit'}
        </button>
        <button type="button" disabled={busy} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
