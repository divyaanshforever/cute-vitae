/* Hallmark · component: resume-templates · genre: playful · theme: hum */
import { css, type Handle } from 'remix/ui'

// Define the Resume type structure
export interface ResumeData {
  personal: {
    fullName: string
    title: string
    email: string
    phone: string
    location: string
    linkedin: string
    github: string
    portfolio: string
    website: string
  }
  summary: string
  education: Array<{
    id: string
    school: string
    degree: string
    major: string
    minor: string
    location: string
    startDate: string
    endDate: string
    description: string
  }>
  experience: Array<{
    id: string
    company: string
    title: string
    type: string
    location: string
    startDate: string
    endDate: string
    current: boolean
    bullets: string[]
  }>
  projects: Array<{
    id: string
    name: string
    technologies: string
    githubUrl: string
    liveUrl: string
    description: string
    bullets: string[]
  }>
  skills: {
    languages: string[]
    frameworks: string[]
    libraries: string[]
    databases: string[]
    cloud: string[]
    devops: string[]
    tools: string[]
    softSkills: string[]
  }
  certifications: Array<{
    id: string
    name: string
    organization: string
    date: string
    url: string
  }>
  languages: Array<{
    id: string
    name: string
    proficiency: string
  }>
  achievements: Array<{
    id: string
    title: string
    description: string
    date: string
  }>
  customSections: Array<{
    id: string
    title: string
    items: Array<{
      id: string
      title: string
      subtitle: string
      date: string
      description: string
    }>
  }>
}

interface TemplateProps {
  resume: ResumeData
}

// Helper to map category names to standard Jake's Resume labels
function getSkillLabel(category: string): string {
  switch (category) {
    case 'languages': return 'Languages'
    case 'frameworks': return 'Frameworks'
    case 'libraries': return 'Libraries'
    case 'databases': return 'Databases'
    case 'cloud': return 'Cloud Infrastructure'
    case 'devops': return 'DevOps'
    case 'tools': return 'Developer Tools'
    case 'softSkills': return 'Soft Skills'
    default: return category.charAt(0).toUpperCase() + category.slice(1)
  }
}

// ------------------------------------------------------------
// TEMPLATE 1: CLASSIC PROFESSIONAL ("Georgia" Serif replica)
// Georgia serif typography, hyper-compact LaTeX spacing, exact column alignments
// ------------------------------------------------------------
export function ClassicTemplate(handle: Handle<TemplateProps>) {
  return () => {
    const { resume } = handle.props
    const { personal, summary, education, experience, projects, skills, certifications, achievements, languages, customSections } = resume

    return (
      <div
        mix={css({
          fontFamily: 'Georgia, serif',
          color: 'black',
          lineHeight: '1.25',
          fontSize: '11px',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px', // Compact LaTeX margins
          background: 'white'
        })}
      >
        {/* Candidate Name (Top Heading) */}
        <h1 mix={css({ fontSize: '24px', fontWeight: '700', margin: '0 0 2px 0', textTransform: 'none', letterSpacing: '0px', textAlign: 'center', lineHeight: '1.1', color: 'black' })}>
          {personal.fullName || 'Your Name'}
        </h1>

        {/* Contact Info Row */}
        <div mix={css({ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: '8px', rowGap: '2px', fontSize: '10px', fontWeight: '400', lineHeight: '1.2', color: 'black', marginBottom: '8px' })}>
          {personal.phone && <span>{personal.phone}</span>}
          {personal.email && (
            <span>
              {personal.phone && ' | '}
              <a href={`mailto:${personal.email}`} mix={classicLinkStyle}>{personal.email}</a>
            </span>
          )}
          {personal.website && (
            <span>
              {(personal.phone || personal.email) && ' | '}
              <a href={`https://${personal.website}`} mix={classicLinkStyle}>{personal.website}</a>
            </span>
          )}
          {personal.linkedin && (
            <span>
              {(personal.phone || personal.email || personal.website) && ' | '}
              <a href={`https://linkedin.com/in/${personal.linkedin}`} mix={classicLinkStyle}>linkedin.com/in/{personal.linkedin}</a>
            </span>
          )}
          {personal.github && (
            <span>
              {(personal.phone || personal.email || personal.website || personal.linkedin) && ' | '}
              <a href={`https://github.com/${personal.github}`} mix={classicLinkStyle}>github.com/{personal.github}</a>
            </span>
          )}
        </div>

        {/* Summary (Only rendered if filled, compact format) */}
        {summary && (
          <div className="resume-section" mix={css({ marginBottom: '4px' })}>
            <h2 mix={sectionHeadingStyle}>Summary</h2>
            <p mix={css({ margin: '0', fontSize: '10.5px', textAlign: 'justify', lineHeight: '1.3' })}>{summary}</p>
          </div>
        )}

        {/* Education Section */}
        {education.length > 0 && (
          <div className="resume-section" mix={css({ marginBottom: '4px' })}>
            <h2 mix={sectionHeadingStyle}>Education</h2>
            <div mix={css({ display: 'flex', flexDirection: 'column', gap: '4px' })}>
              {education.map((edu) => (
                <div key={edu.id} className="resume-block" mix={css({ display: 'flex', flexDirection: 'column' })}>
                  <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                    <strong mix={css({ fontWeight: '700', fontSize: '12px' })}>{edu.school}</strong>
                    <span mix={css({ fontWeight: '400', fontSize: '11px' })}>{edu.location}</span>
                  </div>
                  <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '1px' })}>
                    <span mix={css({ fontStyle: 'italic', fontSize: '11px' })}>
                      {edu.degree}{edu.major && `, ${edu.major}`}{edu.minor && ` (Minor: ${edu.minor})`}
                    </span>
                    <span mix={css({ fontStyle: 'italic', fontSize: '11px' })}>{edu.startDate} – {edu.endDate}</span>
                  </div>
                  {edu.description && (
                    <p mix={css({ margin: '1px 0 0 0', fontSize: '10.5px', color: 'black', paddingLeft: '18px' })}>
                      • {edu.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Experience Section */}
        {experience.length > 0 && (
          <div className="resume-section" mix={css({ marginBottom: '4px' })}>
            <h2 mix={sectionHeadingStyle}>Experience</h2>
            <div mix={css({ display: 'flex', flexDirection: 'column', gap: '6px' })}>
              {experience.map((exp) => (
                <div key={exp.id} className="resume-block" mix={css({ display: 'flex', flexDirection: 'column' })}>
                  <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                    <strong mix={css({ fontWeight: '700', fontSize: '12px' })}>{exp.company}</strong>
                    <span mix={css({ fontWeight: '400', fontSize: '11px' })}>{exp.location}</span>
                  </div>
                  <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '1px' })}>
                    <span mix={css({ fontStyle: 'italic', fontSize: '11px' })}>
                      {exp.title} {exp.type && `(${exp.type})`}
                    </span>
                    <span mix={css({ fontStyle: 'italic', fontSize: '11px' })}>{exp.startDate} – {exp.current ? 'Present' : exp.endDate}</span>
                  </div>
                  <ul mix={bulletListStyle}>
                    {exp.bullets.map((bullet, idx) => (
                      <li key={idx} mix={bulletItemStyle}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Projects Section */}
        {projects.length > 0 && (
          <div className="resume-section" mix={css({ marginBottom: '4px' })}>
            <h2 mix={sectionHeadingStyle}>Projects</h2>
            <div mix={css({ display: 'flex', flexDirection: 'column', gap: '6px' })}>
              {projects.map((proj) => (
                <div key={proj.id} className="resume-block" mix={css({ display: 'flex', flexDirection: 'column' })}>
                  <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                    <span mix={css({ fontSize: '11px' })}>
                      <strong mix={css({ fontWeight: '700', fontSize: '12px' })}>{proj.name}</strong>
                      {proj.technologies && <span> | <span mix={css({ fontStyle: 'italic' })}>{proj.technologies}</span></span>}
                    </span>
                    <div mix={css({ fontSize: '10px', display: 'flex', gap: '8px' })}>
                      {proj.githubUrl && <a href={`https://${proj.githubUrl}`} mix={classicLinkStyle}>GitHub</a>}
                      {proj.liveUrl && <a href={`https://${proj.liveUrl}`} mix={classicLinkStyle}>Live Demo</a>}
                    </div>
                  </div>
                  {proj.description && (
                    <p mix={css({ margin: '1px 0 0 0', fontSize: '10.5px', color: 'black', paddingLeft: '18px' })}>
                      • {proj.description}
                    </p>
                  )}
                  {proj.bullets && proj.bullets.length > 0 && (
                    <ul mix={bulletListStyle}>
                      {proj.bullets.map((bullet, idx) => (
                        <li key={idx} mix={bulletItemStyle}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Technical Skills Section */}
        {hasSkills(skills) && (
          <div className="resume-section" mix={css({ marginBottom: '4px' })}>
            <h2 mix={sectionHeadingStyle}>Technical Skills</h2>
            <div mix={css({ display: 'flex', flexDirection: 'column', gap: '3px' })}>
              {Object.entries(skills).map(([category, items]) => {
                if (!items || items.length === 0) return null
                return (
                  <div key={category} className="resume-block" mix={css({ display: 'flex', gap: '6px', fontSize: '11px', lineHeight: '1.25' })}>
                    <strong mix={css({ fontWeight: '700' })}>{getSkillLabel(category)}:</strong>
                    <span>{items.join(', ')}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Certifications Section */}
        {certifications.length > 0 && (
          <div className="resume-section" mix={css({ marginBottom: '4px' })}>
            <h2 mix={sectionHeadingStyle}>Certifications</h2>
            <div mix={css({ display: 'flex', flexDirection: 'column', gap: '3px' })}>
              {certifications.map((cert) => (
                <div key={cert.id} className="resume-block" mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '11px' })}>
                  <span>
                    <strong mix={css({ fontWeight: '700', fontSize: '12px' })}>{cert.name}</strong>
                    {cert.organization && <span> – {cert.organization}</span>}
                  </span>
                  <span mix={css({ fontStyle: 'italic' })}>{cert.date}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Languages Section */}
        {languages.length > 0 && (
          <div className="resume-section" mix={css({ marginBottom: '4px' })}>
            <h2 mix={sectionHeadingStyle}>Languages</h2>
            <div mix={css({ display: 'flex', flexDirection: 'column', gap: '3px' })}>
              {languages.map((lang) => (
                <div key={lang.id} className="resume-block" mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '11px' })}>
                  <strong mix={css({ fontWeight: '700', fontSize: '12px' })}>{lang.name}</strong>
                  <span mix={css({ fontStyle: 'italic' })}>{lang.proficiency}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Achievements Section */}
        {achievements.length > 0 && (
          <div className="resume-section" mix={css({ marginBottom: '4px' })}>
            <h2 mix={sectionHeadingStyle}>Achievements</h2>
            <div mix={css({ display: 'flex', flexDirection: 'column', gap: '4px' })}>
              {achievements.map((ach) => (
                <div key={ach.id} className="resume-block" mix={css({ display: 'flex', flexDirection: 'column' })}>
                  <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                    <strong mix={css({ fontWeight: '700', fontSize: '12px' })}>{ach.title}</strong>
                    <span mix={css({ fontStyle: 'italic' })}>{ach.date}</span>
                  </div>
                  {ach.description && <p mix={css({ margin: '1px 0 0 0', fontSize: '10.5px', color: '#333' })}>{ach.description}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Custom Sections */}
        {customSections.map((sec) => {
          if (!sec.items || sec.items.length === 0) return null
          return (
            <div key={sec.id} className="resume-section" mix={css({ marginBottom: '4px' })}>
              <h2 mix={sectionHeadingStyle}>{sec.title}</h2>
              <div mix={css({ display: 'flex', flexDirection: 'column', gap: '4px' })}>
                {sec.items.map((item) => (
                  <div key={item.id} className="resume-block" mix={css({ display: 'flex', flexDirection: 'column' })}>
                    <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                      <strong mix={css({ fontWeight: '700', fontSize: '12px' })}>{item.title}</strong>
                      <span mix={css({ fontStyle: 'italic' })}>{item.date}</span>
                    </div>
                    {item.subtitle && <div mix={css({ fontStyle: 'italic', fontSize: '11px', marginTop: '1px' })}>{item.subtitle}</div>}
                    {item.description && <p mix={css({ margin: '1px 0 0 0', fontSize: '10.5px', color: '#333' })}>{item.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    )
  }
}

// ------------------------------------------------------------
// TEMPLATE 2: CREATIVE PLAYFUL (HUM THEME)
// Warm cream background, rounded tags for skills, colorful details
// ------------------------------------------------------------
export function PlayfulTemplate(handle: Handle<TemplateProps>) {
  return () => {
    const { resume } = handle.props
    const { personal, summary, education, experience, projects, skills, certifications, achievements, languages, customSections } = resume

    return (
      <div
        mix={css({
          fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
          color: 'oklch(20% 0.012 250)', // Near-black ink
          lineHeight: '1.4',
          fontSize: '11px',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px'
        })}
      >
        {/* Header (Asymmetric, brand-style layout) */}
        <div mix={css({ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '16px', borderBottom: '3px solid oklch(86% 0.18 95)', paddingBottom: '12px', alignItems: 'end', '@media (max-width: 600px)': { gridTemplateColumns: '1fr', textAlign: 'center' } })}>
          <div>
            <h1 mix={css({ fontSize: '26px', fontWeight: '700', margin: '0 0 4px 0', letterSpacing: '-0.02em', color: 'oklch(66% 0.18 235)' })}>
              {personal.fullName || 'Your Name'}
            </h1>
            <div mix={css({ fontSize: '13px', fontWeight: '600', color: 'oklch(68% 0.24 18)', letterSpacing: '-0.01em' })}>
              {personal.title || 'Professional Title'}
            </div>
          </div>
          <div mix={css({ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '9.5px', color: 'oklch(40% 0.012 250)', fontFamily: 'var(--font-label)', '@media (max-width: 600px)': { alignItems: 'center' } })}>
            {personal.email && <span>email: {personal.email}</span>}
            {personal.phone && <span>phone: {personal.phone}</span>}
            {personal.location && <span>loc: {personal.location}</span>}
            {personal.linkedin && <span>linkedin: {personal.linkedin}</span>}
            {personal.github && <span>github: {personal.github}</span>}
            {personal.website && <span>web: {personal.website}</span>}
          </div>
        </div>

        {/* Summary */}
        {summary && (
          <div mix={css({ background: 'oklch(86% 0.18 95 / 0.1)', padding: '10px 14px', borderRadius: '12px', borderLeft: '3px solid var(--color-accent)' })}>
            <p mix={css({ margin: 0, fontWeight: '500', color: 'oklch(30% 0.012 250)' })}>{summary}</p>
          </div>
        )}

        {/* Two Column Section Layout */}
        <div className="resume-two-column" mix={css({ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '20px', '@media (max-width: 600px)': { gridTemplateColumns: '1fr' } })}>
          {/* Left Column: Experience, Projects, Custom */}
          <div mix={css({ display: 'flex', flexDirection: 'column', gap: '14px' })}>
            {/* Experience */}
            {experience.length > 0 && (
              <div className="resume-section">
                <h2 mix={playfulHeadingStyle}>Experience</h2>
                <div mix={css({ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '6px' })}>
                  {experience.map((exp) => (
                    <div key={exp.id} className="resume-block">
                      <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                        <span mix={css({ fontWeight: '700', fontSize: '11.5px', color: 'oklch(20% 0.012 250)' })}>
                          {exp.title} <span mix={css({ fontWeight: '500', color: 'oklch(66% 0.18 235)' })}>{exp.company && `@ ${exp.company}`}</span>
                        </span>
                        <span mix={css({ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', color: 'oklch(40% 0.012 250)' })}>
                          {exp.startDate} – {exp.current ? 'Pres' : exp.endDate}
                        </span>
                      </div>
                      {exp.location && <div mix={css({ fontSize: '9px', color: 'oklch(40% 0.012 250)', marginBottom: '4px' })}>{exp.location}</div>}
                      <ul mix={playfulBulletListStyle}>
                        {exp.bullets.map((bullet, idx) => (
                          <li key={idx} mix={playfulBulletItemStyle}>{bullet}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {projects.length > 0 && (
              <div className="resume-section">
                <h2 mix={playfulHeadingStyle}>Projects</h2>
                <div mix={css({ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '6px' })}>
                  {projects.map((proj) => (
                    <div key={proj.id} className="resume-block">
                      <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                        <span mix={css({ fontWeight: '700', fontSize: '11.5px' })}>
                          {proj.name}
                          {proj.technologies && <span mix={css({ fontWeight: '500', fontSize: '9px', color: 'oklch(40% 0.012 250)', marginLeft: '6px' })}>({proj.technologies})</span>}
                        </span>
                        <div mix={css({ fontSize: '9.5px', display: 'flex', gap: '8px' })}>
                          {proj.githubUrl && <a href={proj.githubUrl} mix={playfulLinkStyle}>Code</a>}
                          {proj.liveUrl && <a href={proj.liveUrl} mix={playfulLinkStyle}>Live</a>}
                        </div>
                      </div>
                      {proj.description && <p mix={css({ margin: '2px 0 4px 0', fontSize: '9.5px', color: 'oklch(35% 0.012 250)' })}>{proj.description}</p>}
                      {proj.bullets && proj.bullets.length > 0 && (
                        <ul mix={playfulBulletListStyle}>
                          {proj.bullets.map((bullet, idx) => (
                            <li key={idx} mix={playfulBulletItemStyle}>{bullet}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Custom Sections */}
            {customSections.map((sec) => {
              if (!sec.items || sec.items.length === 0) return null
              return (
                <div key={sec.id} className="resume-section">
                  <h2 mix={playfulHeadingStyle}>{sec.title || 'Custom Section'}</h2>
                  <div mix={css({ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' })}>
                    {sec.items.map((item) => (
                      <div key={item.id} className="resume-block">
                        <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                          <span mix={css({ fontWeight: '700' })}>{item.title} {item.subtitle && `(${item.subtitle})`}</span>
                          <span mix={css({ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px' })}>{item.date}</span>
                        </div>
                        {item.description && <p mix={css({ margin: '2px 0 0 0', fontSize: '9.5px', color: 'oklch(45% 0.012 250)' })}>{item.description}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Right Column: Education, Skills, Certifications, Languages */}
          <div mix={css({ display: 'flex', flexDirection: 'column', gap: '14px' })}>
            {/* Education */}
            {education.length > 0 && (
              <div className="resume-section">
                <h2 mix={playfulHeadingStyle}>Education</h2>
                <div mix={css({ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' })}>
                  {education.map((edu) => (
                    <div key={edu.id} className="resume-block">
                      <div mix={css({ fontWeight: '700', fontSize: '11px', color: 'oklch(20% 0.012 250)' })}>{edu.degree}</div>
                      <div mix={css({ fontSize: '10px', color: 'oklch(66% 0.18 235)', fontWeight: '600' })}>{edu.school}</div>
                      <div mix={css({ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: 'oklch(40% 0.012 250)', marginTop: '2px' })}>
                        <span>{edu.startDate} – {edu.endDate}</span>
                        {edu.location && <span>{edu.location}</span>}
                      </div>
                      {edu.description && <p mix={css({ margin: '4px 0 0 0', fontSize: '9.5px', color: 'oklch(40% 0.012 250)' })}>{edu.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills (Rendered as tags) */}
            {hasSkills(skills) && (
              <div className="resume-section">
                <h2 mix={playfulHeadingStyle}>Skills</h2>
                <div mix={css({ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' })}>
                  {Object.entries(skills).map(([category, items]) => {
                    if (!items || items.length === 0) return null
                    return (
                      <div key={category} className="resume-block">
                        <div mix={css({ fontFamily: "'JetBrains Mono', monospace", fontSize: '8px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'oklch(68% 0.24 18)', fontWeight: '700', marginBottom: '4px' })}>
                          {camelCaseToWords(category)}
                        </div>
                        <div mix={css({ display: 'flex', flexWrap: 'wrap', gap: '4px' })}>
                          {items.map((item) => (
                            <span
                              key={item}
                              mix={css({
                                fontSize: '9px',
                                fontWeight: '600',
                                background: 'oklch(86% 0.18 95 / 0.3)',
                                color: 'oklch(20% 0.012 250)',
                                padding: '2px 8px',
                                borderRadius: 'var(--radius-pill)',
                                border: '1px solid oklch(86% 0.18 95 / 0.6)'
                              })}
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Certifications */}
            {certifications.length > 0 && (
              <div className="resume-section">
                <h2 mix={playfulHeadingStyle}>Certifications</h2>
                <div mix={css({ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '6px' })}>
                  {certifications.map((cert) => (
                    <div key={cert.id} className="resume-block" mix={css({ fontSize: '10px' })}>
                      <div mix={css({ fontWeight: '600' })}>{cert.name}</div>
                      <div mix={css({ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: 'oklch(40% 0.012 250)' })}>
                        <span>{cert.organization}</span>
                        <span>{cert.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Languages */}
            {languages.length > 0 && (
              <div className="resume-section">
                <h2 mix={playfulHeadingStyle}>Languages</h2>
                <div mix={css({ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '6px' })}>
                  {languages.map((lang) => (
                    <div key={lang.id} className="resume-block" mix={css({ display: 'flex', justifyContent: 'space-between', fontSize: '10px' })}>
                      <span mix={css({ fontWeight: '600' })}>{lang.name}</span>
                      <span mix={css({ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', color: 'oklch(68% 0.24 18)', fontWeight: '600' })}>{lang.proficiency}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Achievements */}
            {achievements.length > 0 && (
              <div className="resume-section">
                <h2 mix={playfulHeadingStyle}>Achievements</h2>
                <div mix={css({ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '6px' })}>
                  {achievements.map((ach) => (
                    <div key={ach.id} className="resume-block">
                      <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                        <span mix={css({ fontWeight: '600', fontSize: '10px' })}>{ach.title}</span>
                        <span mix={css({ fontFamily: "'JetBrains Mono', monospace", fontSize: '8px' })}>{ach.date}</span>
                      </div>
                      {ach.description && <p mix={css({ margin: '2px 0 0 0', fontSize: '9px', color: 'oklch(45% 0.012 250)' })}>{ach.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }
}

// ------------------------------------------------------------
// HELPER STYLES & FUNCTIONS
// ------------------------------------------------------------
const classicLinkStyle = css({
  fontFamily: 'Georgia, serif',
  color: 'black',
  textDecoration: 'underline'
})

const sectionHeadingStyle = css({
  fontFamily: 'Georgia, serif',
  fontSize: '12px',
  fontWeight: 'bold',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  borderBottom: '1px solid black',
  paddingBottom: '2px',
  margin: '12px 0 3px 0',
  color: 'black'
})

const playfulHeadingStyle = css({
  fontSize: '11.5px',
  fontWeight: '700',
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
  color: 'oklch(66% 0.18 235)', // sky-cyan
  borderBottom: '2px solid oklch(86% 0.18 95 / 0.4)',
  paddingBottom: '3px',
  margin: '12px 0 4px 0'
})

const bulletListStyle = css({
  margin: '2px 0 0 0',
  paddingLeft: '20px',
  listStyleType: 'disc',
  color: 'black'
})

const bulletItemStyle = css({
  fontFamily: 'Georgia, serif',
  fontSize: '10.5px',
  lineHeight: '1.25',
  color: 'black',
  margin: '1px 0',
  paddingLeft: '0px'
})

const playfulBulletListStyle = css({
  margin: '2px 0 0 0',
  paddingLeft: '14px',
  listStyleType: 'square'
})

const playfulBulletItemStyle = css({
  margin: '1px 0',
  color: 'oklch(30% 0.012 250)'
})

const playfulLinkStyle = css({
  color: 'oklch(66% 0.18 235)',
  textDecoration: 'none',
  borderBottom: '1px dashed oklch(66% 0.18 235)',
  '&:hover': {
    color: 'oklch(56% 0.18 235)'
  }
})

function camelCaseToWords(str: string): string {
  const result = str.replace(/([A-Z])/g, ' $1')
  return result.charAt(0).toUpperCase() + result.slice(1)
}

// ------------------------------------------------------------
// TEMPLATE 3: MODERN MINIMALIST (SANS-SERIF)
// Clean slate/blue colors, horizontal layout, sleek modern headings
// ------------------------------------------------------------
export function ModernTemplate(handle: Handle<TemplateProps>) {
  return () => {
    const { resume } = handle.props
    const { personal, summary, education, experience, projects, skills, certifications, achievements, languages, customSections } = resume

    return (
      <div
        mix={css({
          fontFamily: 'system-ui, -apple-system, sans-serif',
          color: '#1e293b',
          lineHeight: '1.35',
          fontSize: '11px',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          background: 'white'
        })}
      >
        {/* Header - Modern Minimalist Left-Aligned */}
        <div mix={css({ borderBottom: '2px solid #2563eb', paddingBottom: '8px', marginBottom: '4px' })}>
          <h1 mix={css({ fontSize: '24px', fontWeight: '800', color: '#0f172a', margin: '0 0 2px 0', letterSpacing: '-0.02em' })}>
            {personal.fullName || 'Your Name'}
          </h1>
          <div mix={css({ fontSize: '12px', fontWeight: '600', color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' })}>
            {personal.title || 'Professional Title'}
          </div>
          {/* Contact Row */}
          <div mix={css({ display: 'flex', flexWrap: 'wrap', gap: '10px', fontSize: '9.5px', color: '#64748b' })}>
            {personal.email && <span>📧 {personal.email}</span>}
            {personal.phone && <span>📞 {personal.phone}</span>}
            {personal.location && <span>📍 {personal.location}</span>}
            {personal.linkedin && <span>🔗 linkedin.com/in/{personal.linkedin}</span>}
            {personal.github && <span>🐙 github.com/{personal.github}</span>}
          </div>
        </div>

        {/* Summary */}
        {summary && (
          <div className="resume-section" mix={css({ marginBottom: '6px' })}>
            <p mix={css({ margin: 0, fontSize: '10.5px', color: '#334155', textAlign: 'justify' })}>{summary}</p>
          </div>
        )}

        {/* Experience */}
        {experience.length > 0 && (
          <div className="resume-section" mix={css({ marginBottom: '4px' })}>
            <h2 mix={modernSectionHeadingStyle}>Experience</h2>
            <div mix={css({ display: 'flex', flexDirection: 'column', gap: '8px' })}>
              {experience.map((exp) => (
                <div key={exp.id} className="resume-block" mix={css({ display: 'flex', flexDirection: 'column' })}>
                  <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                    <strong mix={css({ fontWeight: '700', fontSize: '12px', color: '#0f172a' })}>{exp.company}</strong>
                    <span mix={css({ fontSize: '10px', color: '#64748b', fontWeight: '500' })}>{exp.location}</span>
                  </div>
                  <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '1px' })}>
                    <span mix={css({ fontStyle: 'italic', color: '#475569', fontWeight: '500' })}>
                      {exp.title} {exp.type && `(${exp.type})`}
                    </span>
                    <span mix={css({ fontSize: '9.5px', color: '#64748b', fontFamily: 'monospace' })}>{exp.startDate} – {exp.current ? 'Present' : exp.endDate}</span>
                  </div>
                  <ul mix={modernBulletListStyle}>
                    {exp.bullets.map((bullet, idx) => (
                      <li key={idx} mix={modernBulletItemStyle}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <div className="resume-section" mix={css({ marginBottom: '4px' })}>
            <h2 mix={modernSectionHeadingStyle}>Projects</h2>
            <div mix={css({ display: 'flex', flexDirection: 'column', gap: '8px' })}>
              {projects.map((proj) => (
                <div key={proj.id} className="resume-block" mix={css({ display: 'flex', flexDirection: 'column' })}>
                  <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                    <span>
                      <strong mix={css({ fontWeight: '700', fontSize: '12px', color: '#0f172a' })}>{proj.name}</strong>
                      {proj.technologies && <span mix={css({ color: '#64748b', fontSize: '9.5px', marginLeft: '6px' })}>({proj.technologies})</span>}
                    </span>
                    <div mix={css({ fontSize: '9.5px', display: 'flex', gap: '8px' })}>
                      {proj.githubUrl && <a href={`https://${proj.githubUrl}`} mix={modernLinkStyle}>Code</a>}
                      {proj.liveUrl && <a href={`https://${proj.liveUrl}`} mix={modernLinkStyle}>Live</a>}
                    </div>
                  </div>
                  {proj.description && (
                    <p mix={css({ margin: '2px 0 0 0', fontSize: '10.5px', color: '#334155', paddingLeft: '14px' })}>
                      • {proj.description}
                    </p>
                  )}
                  {proj.bullets && proj.bullets.length > 0 && (
                    <ul mix={modernBulletListStyle}>
                      {proj.bullets.map((bullet, idx) => (
                        <li key={idx} mix={modernBulletItemStyle}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education */}
        {education.length > 0 && (
          <div className="resume-section" mix={css({ marginBottom: '4px' })}>
            <h2 mix={modernSectionHeadingStyle}>Education</h2>
            <div mix={css({ display: 'flex', flexDirection: 'column', gap: '6px' })}>
              {education.map((edu) => (
                <div key={edu.id} className="resume-block" mix={css({ display: 'flex', flexDirection: 'column' })}>
                  <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                    <strong mix={css({ fontWeight: '700', fontSize: '12px', color: '#0f172a' })}>{edu.school}</strong>
                    <span mix={css({ fontSize: '10px', color: '#64748b' })}>{edu.location}</span>
                  </div>
                  <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '1px' })}>
                    <span mix={css({ color: '#475569' })}>
                      {edu.degree}{edu.major && `, ${edu.major}`}{edu.minor && ` (Minor: ${edu.minor})`}
                    </span>
                    <span mix={css({ fontSize: '9.5px', color: '#64748b' })}>{edu.startDate} – {edu.endDate}</span>
                  </div>
                  {edu.description && (
                    <p mix={css({ margin: '2px 0 0 0', fontSize: '10.5px', color: '#334155', paddingLeft: '14px' })}>
                      • {edu.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Technical Skills */}
        {hasSkills(skills) && (
          <div className="resume-section" mix={css({ marginBottom: '4px' })}>
            <h2 mix={modernSectionHeadingStyle}>Skills</h2>
            <div mix={css({ display: 'flex', flexDirection: 'column', gap: '4px' })}>
              {Object.entries(skills).map(([category, items]) => {
                if (!items || items.length === 0) return null
                return (
                  <div key={category} className="resume-block" mix={css({ display: 'flex', gap: '6px', fontSize: '10.5px' })}>
                    <strong mix={css({ fontWeight: '700', color: '#334155', width: '130px', flexShrink: 0 })}>{getSkillLabel(category)}:</strong>
                    <span>{items.join(', ')}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Certifications, Achievements, Languages, Custom Sections */}
        <div mix={css({ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '4px' })}>
          <div>
            {certifications.length > 0 && (
              <div className="resume-section" mix={css({ marginBottom: '6px' })}>
                <h2 mix={modernSectionHeadingStyle}>Certifications</h2>
                <div mix={css({ display: 'flex', flexDirection: 'column', gap: '4px' })}>
                  {certifications.map((cert) => (
                    <div key={cert.id} className="resume-block" mix={css({ fontSize: '10.5px' })}>
                      <strong mix={css({ fontWeight: '600', color: '#0f172a' })}>{cert.name}</strong>
                      <div mix={css({ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: '#64748b' })}>
                        <span>{cert.organization}</span>
                        <span>{cert.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {languages.length > 0 && (
              <div className="resume-section">
                <h2 mix={modernSectionHeadingStyle}>Languages</h2>
                <div mix={css({ display: 'flex', flexDirection: 'column', gap: '3px' })}>
                  {languages.map((lang) => (
                    <div key={lang.id} className="resume-block" mix={css({ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px' })}>
                      <strong mix={css({ fontWeight: '600', color: '#0f172a' })}>{lang.name}</strong>
                      <span mix={css({ color: '#64748b' })}>{lang.proficiency}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            {achievements.length > 0 && (
              <div className="resume-section" mix={css({ marginBottom: '6px' })}>
                <h2 mix={modernSectionHeadingStyle}>Achievements</h2>
                <div mix={css({ display: 'flex', flexDirection: 'column', gap: '4px' })}>
                  {achievements.map((ach) => (
                    <div key={ach.id} className="resume-block" mix={css({ fontSize: '10.5px' })}>
                      <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                        <strong mix={css({ fontWeight: '600', color: '#0f172a' })}>{ach.title}</strong>
                        <span mix={css({ fontSize: '9px', color: '#64748b' })}>{ach.date}</span>
                      </div>
                      {ach.description && <p mix={css({ margin: '1px 0 0 0', fontSize: '9.5px', color: '#475569' })}>{ach.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {customSections.map((sec) => {
              if (!sec.items || sec.items.length === 0) return null
              return (
                <div key={sec.id} className="resume-section" mix={css({ marginBottom: '6px' })}>
                  <h2 mix={modernSectionHeadingStyle}>{sec.title}</h2>
                  <div mix={css({ display: 'flex', flexDirection: 'column', gap: '4px' })}>
                    {sec.items.map((item) => (
                      <div key={item.id} className="resume-block" mix={css({ fontSize: '10.5px' })}>
                        <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                          <strong mix={css({ fontWeight: '600', color: '#0f172a' })}>{item.title}</strong>
                          <span mix={css({ fontSize: '9px', color: '#64748b' })}>{item.date}</span>
                        </div>
                        {item.subtitle && <div mix={css({ fontStyle: 'italic', fontSize: '9.5px', color: '#475569' })}>{item.subtitle}</div>}
                        {item.description && <p mix={css({ margin: '1px 0 0 0', fontSize: '9.5px', color: '#475569' })}>{item.description}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }
}

const modernSectionHeadingStyle = css({
  fontSize: '11px',
  fontWeight: '700',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: '#2563eb', // modern blue
  borderBottom: '1px solid #e2e8f0',
  paddingBottom: '3px',
  margin: '10px 0 4px 0'
})

const modernBulletListStyle = css({
  margin: '1px 0 0 0',
  paddingLeft: '16px',
  listStyleType: 'square',
  color: '#334155'
})

const modernBulletItemStyle = css({
  fontSize: '10.5px',
  lineHeight: '1.3',
  color: '#334155',
  margin: '1px 0'
})

const modernLinkStyle = css({
  color: '#2563eb',
  textDecoration: 'none',
  borderBottom: '1px solid #93c5fd',
  '&:hover': {
    color: '#1d4ed8',
    borderColor: '#1d4ed8'
  }
})

// ------------------------------------------------------------
// TEMPLATE 4: TWO-COLUMN EXECUTIVE
// Clean, space-saving two-column layout for experienced professionals
// ------------------------------------------------------------
export function ExecutiveTemplate(handle: Handle<TemplateProps>) {
  return () => {
    const { resume } = handle.props
    const { personal, summary, education, experience, projects, skills, certifications, achievements, languages, customSections } = resume

    return (
      <div
        className="resume-two-column-exec"
        mix={css({
          fontFamily: 'system-ui, -apple-system, sans-serif',
          color: '#1e293b',
          lineHeight: '1.35',
          fontSize: '10.5px',
          height: '100%',
          display: 'flex',
          gap: '16px',
          background: 'white'
        })}
      >
        {/* Left Column - Sidebar (32% width) */}
        <div
          className="resume-sidebar"
          mix={css({
            width: '32%',
            flexShrink: 0,
            background: '#f8fafc',
            borderRight: '1px solid #e2e8f0',
            padding: '16px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            borderRadius: '8px'
          })}
        >
          {/* Contact Details */}
          <div className="resume-section">
            <h3 mix={sidebarHeadingStyle}>Contact</h3>
            <div mix={css({ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '9px', color: '#475569', wordBreak: 'break-all' })}>
              {personal.phone && <span>📞 {personal.phone}</span>}
              {personal.email && <span>📧 {personal.email}</span>}
              {personal.location && <span>📍 {personal.location}</span>}
              {personal.website && <span>🌐 {personal.website}</span>}
              {personal.linkedin && <span>🔗 linkedin: {personal.linkedin}</span>}
              {personal.github && <span>🐙 github: {personal.github}</span>}
            </div>
          </div>

          {/* Technical Skills - Compact Tag List */}
          {hasSkills(skills) && (
            <div className="resume-section">
              <h3 mix={sidebarHeadingStyle}>Expertise</h3>
              <div mix={css({ display: 'flex', flexDirection: 'column', gap: '8px' })}>
                {Object.entries(skills).map(([category, items]) => {
                  if (!items || items.length === 0) return null
                  return (
                    <div key={category} className="resume-block">
                      <span mix={css({ fontSize: '8px', textTransform: 'uppercase', fontWeight: '700', color: '#64748b', letterSpacing: '0.04em', display: 'block', marginBottom: '2px' })}>
                        {camelCaseToWords(category)}
                      </span>
                      <div mix={css({ display: 'flex', flexWrap: 'wrap', gap: '3px' })}>
                        {items.map((item) => (
                          <span
                            key={item}
                            mix={css({
                              fontSize: '8.5px',
                              fontWeight: '600',
                              background: 'white',
                              border: '1px solid #e2e8f0',
                              color: '#0f172a',
                              padding: '1px 5px',
                              borderRadius: '4px'
                            })}
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Certifications */}
          {certifications.length > 0 && (
            <div className="resume-section">
              <h3 mix={sidebarHeadingStyle}>Certificates</h3>
              <div mix={css({ display: 'flex', flexDirection: 'column', gap: '6px' })}>
                {certifications.map((cert) => (
                  <div key={cert.id} className="resume-block" mix={css({ fontSize: '9px' })}>
                    <strong mix={css({ fontWeight: '600', color: '#0f172a' })}>{cert.name}</strong>
                    <div mix={css({ color: '#64748b' })}>{cert.organization} ({cert.date})</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Languages */}
          {languages.length > 0 && (
            <div className="resume-section">
              <h3 mix={sidebarHeadingStyle}>Languages</h3>
              <div mix={css({ display: 'flex', flexDirection: 'column', gap: '4px' })}>
                {languages.map((lang) => (
                  <div key={lang.id} className="resume-block" mix={css({ display: 'flex', justifyContent: 'space-between', fontSize: '9px' })}>
                    <strong mix={css({ fontWeight: '600', color: '#0f172a' })}>{lang.name}</strong>
                    <span mix={css({ color: '#64748b' })}>{lang.proficiency}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Main Content (68% width) */}
        <div mix={css({ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' })}>
          {/* Header */}
          <div mix={css({ marginBottom: '4px' })}>
            <h1 mix={css({ fontSize: '26px', fontWeight: '800', color: '#0f172a', margin: '0 0 2px 0', letterSpacing: '-0.025em' })}>
              {personal.fullName || 'Your Name'}
            </h1>
            <div mix={css({ fontSize: '13px', fontWeight: '700', color: '#0369a1', textTransform: 'uppercase', letterSpacing: '0.04em' })}>
              {personal.title || 'Professional Title'}
            </div>
          </div>

          {/* Summary */}
          {summary && (
            <div className="resume-section" mix={css({ marginBottom: '4px' })}>
              <p mix={css({ margin: 0, fontSize: '10.5px', color: '#334155', textAlign: 'justify', lineHeight: '1.4' })}>{summary}</p>
            </div>
          )}

          {/* Experience */}
          {experience.length > 0 && (
            <div className="resume-section">
              <h2 mix={executiveSectionHeadingStyle}>Professional Experience</h2>
              <div mix={css({ display: 'flex', flexDirection: 'column', gap: '8px' })}>
                {experience.map((exp) => (
                  <div key={exp.id} className="resume-block">
                    <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                      <strong mix={css({ fontWeight: '700', fontSize: '11.5px', color: '#0f172a' })}>
                        {exp.title} <span mix={css({ fontWeight: '500', color: '#0369a1' })}>{exp.company && `| ${exp.company}`}</span>
                      </strong>
                      <span mix={css({ fontSize: '9px', color: '#64748b', fontFamily: 'monospace' })}>{exp.startDate} – {exp.current ? 'Present' : exp.endDate}</span>
                    </div>
                    {exp.location && <div mix={css({ fontSize: '9px', color: '#64748b', fontStyle: 'italic', marginBottom: '2px' })}>{exp.location}</div>}
                    <ul mix={executiveBulletListStyle}>
                      {exp.bullets.map((bullet, idx) => (
                        <li key={idx} mix={executiveBulletItemStyle}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {projects.length > 0 && (
            <div className="resume-section">
              <h2 mix={executiveSectionHeadingStyle}>Key Projects</h2>
              <div mix={css({ display: 'flex', flexDirection: 'column', gap: '8px' })}>
                {projects.map((proj) => (
                  <div key={proj.id} className="resume-block">
                    <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                      <strong mix={css({ fontWeight: '700', fontSize: '11.5px', color: '#0f172a' })}>{proj.name}</strong>
                      <div mix={css({ fontSize: '9px', display: 'flex', gap: '8px' })}>
                        {proj.githubUrl && <a href={`https://${proj.githubUrl}`} mix={executiveLinkStyle}>GitHub</a>}
                        {proj.liveUrl && <a href={`https://${proj.liveUrl}`} mix={executiveLinkStyle}>Live</a>}
                      </div>
                    </div>
                    {proj.technologies && <div mix={css({ fontSize: '9px', color: '#64748b', marginBottom: '2px' })}>Tech: {proj.technologies}</div>}
                    {proj.description && <p mix={css({ margin: '2px 0 0 0', fontSize: '10px', color: '#334155' })}>{proj.description}</p>}
                    {proj.bullets && proj.bullets.length > 0 && (
                      <ul mix={executiveBulletListStyle}>
                        {proj.bullets.map((bullet, idx) => (
                          <li key={idx} mix={executiveBulletItemStyle}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {education.length > 0 && (
            <div className="resume-section">
              <h2 mix={executiveSectionHeadingStyle}>Education</h2>
              <div mix={css({ display: 'flex', flexDirection: 'column', gap: '6px' })}>
                {education.map((edu) => (
                  <div key={edu.id} className="resume-block">
                    <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                      <strong mix={css({ fontWeight: '700', fontSize: '11px', color: '#0f172a' })}>{edu.degree}{edu.major && ` in ${edu.major}`}</strong>
                      <span mix={css({ fontSize: '9.5px', color: '#64748b' })}>{edu.startDate} – {edu.endDate}</span>
                    </div>
                    <div mix={css({ fontSize: '9.5px', color: '#475569', fontWeight: '500' })}>{edu.school} {edu.location && `| ${edu.location}`}</div>
                    {edu.description && <p mix={css({ margin: '2px 0 0 0', fontSize: '9.5px', color: '#475569' })}>{edu.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Achievements & Custom */}
          {achievements.length > 0 && (
            <div className="resume-section">
              <h2 mix={executiveSectionHeadingStyle}>Honors & Awards</h2>
              <div mix={css({ display: 'flex', flexDirection: 'column', gap: '4px' })}>
                {achievements.map((ach) => (
                  <div key={ach.id} className="resume-block" mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                    <span>
                      <strong mix={css({ fontWeight: '600', color: '#0f172a' })}>{ach.title}</strong>
                      {ach.description && <span mix={css({ color: '#475569', marginLeft: '6px' })}>– {ach.description}</span>}
                    </span>
                    <span mix={css({ fontSize: '9px', color: '#64748b' })}>{ach.date}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {customSections.map((sec) => {
            if (!sec.items || sec.items.length === 0) return null
            return (
              <div key={sec.id} className="resume-section">
                <h2 mix={executiveSectionHeadingStyle}>{sec.title}</h2>
                <div mix={css({ display: 'flex', flexDirection: 'column', gap: '6px' })}>
                  {sec.items.map((item) => (
                    <div key={item.id} className="resume-block">
                      <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' })}>
                        <strong mix={css({ fontWeight: '600', color: '#0f172a' })}>{item.title}</strong>
                        <span mix={css({ fontSize: '9px', color: '#64748b' })}>{item.date}</span>
                      </div>
                      {item.subtitle && <div mix={css({ fontStyle: 'italic', fontSize: '9px', color: '#475569' })}>{item.subtitle}</div>}
                      {item.description && <p mix={css({ margin: '2px 0 0 0', fontSize: '9.5px', color: '#475569' })}>{item.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }
}

const sidebarHeadingStyle = css({
  fontSize: '9.5px',
  fontWeight: '700',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: '#0369a1', // Sky-700
  borderBottom: '1.5px solid #e2e8f0',
  paddingBottom: '3px',
  margin: '0 0 6px 0'
})

const executiveSectionHeadingStyle = css({
  fontSize: '11px',
  fontWeight: '700',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: '#0369a1',
  borderBottom: '1.5px solid #f1f5f9',
  paddingBottom: '2px',
  margin: '8px 0 4px 0'
})

const executiveBulletListStyle = css({
  margin: '1px 0 0 0',
  paddingLeft: '14px',
  listStyleType: 'disc',
  color: '#334155'
})

const executiveBulletItemStyle = css({
  fontSize: '10px',
  lineHeight: '1.3',
  color: '#334155',
  margin: '1px 0'
})

const executiveLinkStyle = css({
  color: '#0369a1',
  textDecoration: 'none',
  borderBottom: '1px solid #7dd3fc',
  '&:hover': {
    color: '#0284c7',
    borderColor: '#0284c7'
  }
})

function hasSkills(skills: ResumeData['skills']): boolean {
  return Object.values(skills).some((items) => items && items.length > 0)
}

