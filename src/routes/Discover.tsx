import { DateFields } from '../editor/DateFields'
import { timing } from '../resume/dates'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  GraduationCap,
  HandHeart,
  Lightbulb,
  MessagesSquare,
  Plus,
  Sprout,
  Users,
} from 'lucide-react'
import {
  activities,
  composeStory,
  discoveredEntries,
  startStory,
  type Activity,
  type Story,
} from '../resume/discovery'
import type { Entry } from '../resume/model'
import { Brand } from '../ui/Brand'
import './discover.css'

const icons = {
  club: Users,
  project: Sprout,
  teaching: GraduationCap,
  community: MessagesSquare,
  volunteer: HandHeart,
  other: Lightbulb,
}
type Props = { onExit: () => void; onAdd: (rows: Entry[]) => void; fromStudio?: boolean }
export function Discover({ onExit, onAdd, fromStudio }: Props) {
  const [activity, choose] = useState<Activity>()
  const [stories, setStories] = useState<Partial<Record<Activity, Story>>>({})
  const [edits, setEdits] = useState<Partial<Record<Activity, { source: string; text: string }>>>({})
  const [review, setReview] = useState<string>()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [activity, review !== undefined])
  const story = activity ? stories[activity] : undefined
  const idea = story && activities[story.activity]
  const generated = story ? composeStory(story) : ''
  const noun = story?.unit
  const invalid = !!(noun && story?.count && !/^[1-9]\d{0,5}$/.test(story.count))
  const reviewing = review !== undefined
  function update(patch: Partial<Story>) {
    if (story) setStories({ ...stories, [story.activity]: { ...story, ...patch } })
  }
  function back() {
    if (reviewing) setReview(undefined)
    else if (activity) choose(undefined)
    else onExit()
  }
  return (
    <div className="discover">
      <header className="wrap">
        <Brand />
        <button onClick={back}>
          <ArrowLeft />
          {reviewing ? 'Edit answers' : activity ? 'Activities' : fromStudio ? 'Studio' : 'Workspace'}
        </button>
      </header>
      <main>
        <div className="discoverHero">
          <div>
            <small>
              <Compass />
              Experience discovery
            </small>
            <h1 ref={heading} tabIndex={-1}>
              {reviewing ? 'Make it yours.' : activity ? 'That counts, too.' : 'What have you tried?'}
            </h1>
            <p>
              {reviewing
                ? 'Check each detail and edit the wording before you add it.'
                : activity
                  ? 'Start with your part. Leave out any numbers you’re unsure of.'
                  : 'Think beyond job titles. Choose something you’ve done, even if it was unpaid.'}
            </p>
          </div>
          <div className="discoverArt" aria-hidden="true">
            <div />
            <img alt="" src="/favicon.svg" />
            <span>✦</span>
          </div>
        </div>
        {!story || !idea ? (
          <div className="activityGrid">
            {(Object.keys(activities) as Activity[]).map((key) => {
              const Icon = icons[key]
              return (
                <button
                  key={key}
                  onClick={() => {
                    if (!stories[key]) setStories({ ...stories, [key]: startStory(key) })
                    choose(key)
                  }}
                >
                  <span className="row">
                    <Icon />
                    <ArrowUpRight />
                  </span>
                  <strong>{activities[key].name}</strong>
                  <span>{activities[key].cue}</span>
                </button>
              )
            })}
          </div>
        ) : (
          <div className={'storyGrid' + (reviewing ? ' reviewing' : '')}>
            {!reviewing && (
              <section className="storyCard">
                <small>{idea.name}</small>
                <h2>What did you do?</h2>
                <div className="storyChips">
                  {idea.verbs.map((verb) => (
                    <button
                      key={verb}
                      aria-pressed={story.verb === verb}
                      onClick={() => update({ verb })}
                    >
                      {story.verb === verb && <Check />}
                      {verb}
                    </button>
                  ))}
                </div>
                {story.activity === 'club' && (
                  <label>
                    Event type
                    <select value={story.unit} onChange={(e) => update({ unit: e.target.value })}>
                      {['workshop', 'meetup', 'event', 'competition', 'conference'].map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                )}
                <label>
                  {noun ? 'What were the ' + noun + 's about?' : 'What did you work on?'}
                  <input
                    placeholder={idea.topic}
                    value={story.topic}
                    onChange={(e) => update({ topic: e.target.value })}
                  />
                </label>
                <div className="storyCounts">
                  {noun && (
                    <label>
                      {noun[0].toUpperCase() + noun.slice(1) + 's'}
                      <input
                        inputMode="numeric"
                        placeholder="Optional"
                        aria-invalid={invalid}
                        value={story.count}
                        onChange={(e) => update({ count: e.target.value })}
                      />
                    </label>
                  )}
                  <label>
                    Who was involved?
                    <input
                      placeholder={'e.g. 42 ' + idea.audience}
                      value={story.audience}
                      onChange={(e) => update({ audience: e.target.value })}
                    />
                  </label>
                </div>
                {invalid && (
                  <div role="alert">Use a positive whole number up to 999999 or leave it blank.</div>
                )}
                <label>
                  What changed? (optional)
                  <textarea
                    rows={2}
                    placeholder="Describe one outcome you observed."
                    value={story.result}
                    onChange={(e) => update({ result: e.target.value })}
                  />
                </label>
              </section>
            )}
            <section className="storyCard storyDraft">
              <div className="row">
                <small>{reviewing ? 'Final wording' : 'Live draft'}</small>
                <span className="localTag">Only on this device</span>
              </div>
              {!reviewing ? (
                <>
                  <label>
                    Add to
                    <select
                      value={story.destination}
                      onChange={(e) => update({ destination: e.target.value as Story['destination'] })}
                    >
                      <option>Experience</option>
                      <option>Projects</option>
                    </select>
                  </label>
                  <label>
                    {story.destination === 'Projects' ? 'Project name' : 'Your role'}
                    <input
                      value={story.title}
                      placeholder={story.destination === 'Projects' ? 'Project title' : idea.title}
                      onChange={(e) => update({ title: e.target.value })}
                    />
                  </label>
                  <label>
                    Organization (optional)
                    <input
                      value={story.organization}
                      placeholder="Club, school or community"
                      onChange={(e) => update({ organization: e.target.value })}
                    />
                  </label>
                  <div className="storyCopy" aria-live="polite">
                    {invalid
                      ? 'Check the activity count.'
                      : generated ||
                        'Choose an action and describe the activity to see your first sentence.'}
                  </div>
                  <strong>Skills you used (optional)</strong>
                  <p>Select only the skills you want to add to Skills.</p>
                  <div className="storyChips">
                    {idea.skills.map((skill) => (
                      <button
                        key={skill}
                        aria-pressed={story.skills.includes(skill)}
                        onClick={() =>
                          update({
                            skills: story.skills.includes(skill)
                              ? story.skills.filter((v) => v !== skill)
                              : [...story.skills, skill],
                          })
                        }
                      >
                        {story.skills.includes(skill) ? <Check /> : <Plus />}
                        {skill}
                      </button>
                    ))}
                  </div>
                  <button
                    className="primary"
                    disabled={invalid || !generated || !story.title.trim()}
                    onClick={() => {
                      const last = edits[story.activity]
                      setReview(last?.source === generated ? last.text : generated)
                    }}
                  >
                    Review entry <ArrowRight />
                  </button>
                </>
              ) : (
                <>
                  <h2>{story.title}</h2>
                  <p>
                    {story.destination}
                    {story.destination === 'Experience' && story.organization.trim()
                      ? ' · ' + story.organization
                      : ''}
                  </p>
                  <label>
                    Description
                    <textarea
                      rows={5}
                      value={review}
                      onChange={(e) => {
                        setReview(e.target.value)
                        setEdits({
                          ...edits,
                          [story.activity]: { source: generated, text: e.target.value },
                        })
                      }}
                    />
                  </label>
                  <DateFields value={story.dates} onChange={(dates) => update({ dates })} />
                  {story.skills.length > 0 && <p>Skills · {story.skills.join(' · ')}</p>}
                  <div className="storyButtons">
                    <button
                      className="primary"
                      disabled={!review.trim() || !!timing(story.dates).error}
                      onClick={() => onAdd(discoveredEntries(story, review))}
                    >
                      <Plus />
                      Add to résumé
                    </button>
                    <button onClick={onExit}>Cancel</button>
                  </div>
                </>
              )}
            </section>
          </div>
        )}
        <p className="storyPrivacy">
          Answers stay in this session. Only entries you add are saved to your résumé.
        </p>
      </main>
    </div>
  )
}
