/* Hallmark · component: resume-builder · genre: playful · theme: hum */
import { clientEntry, css, on, type Handle, type SerializableProps } from 'remix/ui'
import { animateEntrance, spring } from 'remix/ui/animation'
import { ClassicTemplate, PlayfulTemplate, ModernTemplate, ExecutiveTemplate, type ResumeData } from './resume-templates.tsx'

type TemplateName = 'classic' | 'modern' | 'executive' | 'playful'

const TABS = [
  { id: 'personal', label: 'Profile', title: 'Personal Information', icon: '👤' },
  { id: 'summary', label: 'Summary', title: 'Professional Summary', icon: '✍' },
  { id: 'experience', label: 'Work', title: 'Work Experience', icon: '💼' },
  { id: 'education', label: 'Education', title: 'Education History', icon: '🎓' },
  { id: 'projects', label: 'Projects', title: 'Projects Done', icon: '🛠' },
  { id: 'skills', label: 'Skills', title: 'Skills & Tech Stack', icon: '⚡' },
  { id: 'certifications', label: 'Certs', title: 'Certifications', icon: '📜' },
  { id: 'languages', label: 'Languages', title: 'Languages Known', icon: '🗣' },
  { id: 'achievements', label: 'Awards', title: 'Achievements & Awards', icon: '🏆' },
  { id: 'customSections', label: 'Custom', title: 'Custom Sections', icon: '➕' }
]

export const ResumeBuilder = clientEntry(
  import.meta.url,
  function ResumeBuilder(handle: Handle<SerializableProps>) {
    // Initial mock data
    const initialResume: ResumeData = {
      personal: {
        fullName: 'Alex Morgan',
        title: 'Full Stack Engineer',
        email: 'alex.morgan@example.com',
        phone: '+1 (555) 019-2834',
        location: 'San Francisco, CA',
        linkedin: 'alex-morgan',
        github: 'alexm',
        portfolio: 'alexm.dev',
        website: 'alexm.dev'
      },
      summary: 'Versatile Full Stack Engineer with 4+ years of experience building high-quality web applications. Expert in TypeScript, React, and Node.js with a commitment to clean design and user experience.',
      education: [
        {
          id: 'edu-1',
          school: 'State University',
          degree: 'Bachelor of Science',
          major: 'Computer Science',
          minor: '',
          location: 'San Francisco, CA',
          startDate: 'Sept 2018',
          endDate: 'May 2022',
          description: 'Focused on software design patterns and web technologies.'
        }
      ],
      experience: [
        {
          id: 'exp-1',
          company: 'TechCorp Solutions',
          title: 'Software Engineer',
          type: 'Full-time',
          location: 'San Francisco, CA',
          startDate: 'Jun 2022',
          endDate: 'Present',
          current: true,
          bullets: [
            'Developed and optimized core React-based user dashboards.',
            'Collaborated with designers to implement clean, reusable component libraries.',
            'Improved web performance score by 25% through asset optimization.'
          ]
        }
      ],
      projects: [
        {
          id: 'proj-1',
          name: 'TaskFlow App',
          technologies: 'React, Node.js, PostgreSQL',
          githubUrl: 'github.com/alexm/taskflow',
          liveUrl: 'taskflow.alexm.dev',
          description: 'A modern, drag-and-drop workflow planner with real-time status updates.',
          bullets: [
            'Built real-time state sync and offline capabilities.',
            'Designed clean, responsive interfaces matching executive standards.'
          ]
        }
      ],
      skills: {
        languages: ['TypeScript', 'JavaScript', 'HTML/CSS', 'Python'],
        frameworks: ['React', 'Next.js', 'Express.js'],
        libraries: ['Zustand', 'Tailwind CSS'],
        databases: ['PostgreSQL', 'SQLite'],
        cloud: ['Vercel', 'AWS'],
        devops: ['GitHub Actions'],
        tools: ['Figma', 'Git', 'VS Code'],
        softSkills: ['Problem Solving', 'Teamwork']
      },
      certifications: [
        {
          id: 'cert-1',
          name: 'AWS Certified Cloud Practitioner',
          organization: 'Amazon Web Services',
          date: 'Mar 2024',
          url: ''
        }
      ],
      languages: [
        {
          id: 'lang-1',
          name: 'English',
          proficiency: 'Native'
        }
      ],
      achievements: [
        {
          id: 'ach-1',
          title: 'Outstanding Team Impact Award',
          description: 'Recognized for top performance during the core platform rewrite.',
          date: 'Dec 2024'
        }
      ],
      customSections: [
        {
          id: 'custom-1',
          title: 'Volunteering',
          items: [
            {
              id: 'item-1',
              title: 'Programming Mentor',
              subtitle: 'Code For Kids',
              date: '2023 – Present',
              description: 'Taught foundational web development to middle school students.'
            }
          ]
        }
      ]
    }

    // State Variables (Setup Scope)
    let resume = initialResume
    let selectedTemplate: TemplateName = 'classic'
    let expandedAccordion = 'personal'
    let undoStack: string[] = []
    let redoStack: string[] = []
    let toastMessage = ''
    let toastType: 'info' | 'success' | 'warn' = 'success'
    let toastTimeout: NodeJS.Timeout | null = null
    let activeAiField: string | null = null

    // Restore from localStorage if present
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cute_vitae_resume')
      if (saved) {
        try {
          resume = JSON.parse(saved)
        } catch {
          // Fall back to initial mock if corrupted
        }
      }
      const savedTemplate = localStorage.getItem('cute_vitae_template') as TemplateName
      if (savedTemplate === 'classic' || savedTemplate === 'playful' || savedTemplate === 'modern' || savedTemplate === 'executive') {
        selectedTemplate = savedTemplate
      }
    }

    // History & State Helpers
    function saveHistory() {
      // Avoid pushing duplicates
      const serialized = JSON.stringify(resume)
      if (undoStack.length === 0 || undoStack[undoStack.length - 1] !== serialized) {
        undoStack.push(serialized)
        // Keep stack size capped
        if (undoStack.length > 50) undoStack.shift()
        redoStack = []
      }
    }

    function undo() {
      if (undoStack.length === 0) {
        showToast('Nothing to undo', 'warn')
        return
      }
      const current = JSON.stringify(resume)
      redoStack.push(current)
      const prev = undoStack.pop()!
      resume = JSON.parse(prev)
      showToast('Undone changes', 'info')
      handle.update()
    }

    function redo() {
      if (redoStack.length === 0) {
        showToast('Nothing to redo', 'warn')
        return
      }
      const current = JSON.stringify(resume)
      undoStack.push(current)
      const next = redoStack.pop()!
      resume = JSON.parse(next)
      showToast('Redone changes', 'info')
      handle.update()
    }

    function saveToLocalStorage() {
      if (typeof window !== 'undefined') {
        localStorage.setItem('cute_vitae_resume', JSON.stringify(resume))
        localStorage.setItem('cute_vitae_template', selectedTemplate)
        showToast('Resume saved successfully!', 'success')
      }
    }

    function showToast(msg: string, type: 'info' | 'success' | 'warn' = 'success') {
      toastMessage = msg
      toastType = type
      if (toastTimeout) clearTimeout(toastTimeout)
      handle.update()

      toastTimeout = setTimeout(() => {
        toastMessage = ''
        handle.update()
      }, 3000)
    }

    // AI Improve Simulation Callbacks (Signature Move #7 Starburst celebration!)
    function simulateAiImprove(section: string, callback: (improvedText: string) => void, originalText: string) {
      activeAiField = section
      handle.update()

      setTimeout(() => {
        let improved = originalText
        if (section === 'summary') {
          improved = 'Driven Senior Frontend Architect with 6+ years of experience leading UI initiatives, optimizing load times by 42%, and engineering responsive component architectures using modern design tokens.'
        } else if (originalText.includes('design system')) {
          improved = 'Architected and standardized modular design tokens using perceptually uniform OKLCH color spaces, increasing design alignment across product engineering.'
        } else if (originalText.includes('LCP')) {
          improved = 'Optimized critical rendering path and progressive asset preloading, reducing Largest Contentful Paint (LCP) by 42%.'
        } else {
          improved = `Enhanced professional description: ${originalText.replace(/^(?:Led|Did|Designed|Optimized)/, 'Spearheaded the design and delivery of')} with an emphasis on performance indicators.`
        }

        saveHistory()
        callback(improved)
        activeAiField = null
        showToast('AI optimization complete!', 'success')
        handle.update()
      }, 1000)
    }

    // Accordion Toggle
    function toggleAccordion(name: string) {
      expandedAccordion = expandedAccordion === name ? '' : name
      handle.update()
    }

    // Print Export
    function triggerPrint() {
      if (typeof window !== 'undefined') {
        // Simple direct trigger
        window.print()
      }
    }

    // Item Actions (Education)
    function addEducation() {
      saveHistory()
      resume.education.push({
        id: `edu-${Date.now()}`,
        school: '',
        degree: '',
        major: '',
        minor: '',
        location: '',
        startDate: '',
        endDate: '',
        description: ''
      })
      expandedAccordion = 'education'
      handle.update()
    }

    function removeEducation(id: string) {
      saveHistory()
      resume.education = resume.education.filter(item => item.id !== id)
      handle.update()
    }

    function moveEducation(index: number, dir: 'up' | 'down') {
      const targetIndex = dir === 'up' ? index - 1 : index + 1
      if (targetIndex < 0 || targetIndex >= resume.education.length) return
      saveHistory()
      const temp = resume.education[index]
      resume.education[index] = resume.education[targetIndex]
      resume.education[targetIndex] = temp
      handle.update()
    }

    // Item Actions (Experience)
    function addExperience() {
      saveHistory()
      resume.experience.push({
        id: `exp-${Date.now()}`,
        company: '',
        title: '',
        type: 'Full-time',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        bullets: ['']
      })
      expandedAccordion = 'experience'
      handle.update()
    }

    function removeExperience(id: string) {
      saveHistory()
      resume.experience = resume.experience.filter(item => item.id !== id)
      handle.update()
    }

    function moveExperience(index: number, dir: 'up' | 'down') {
      const targetIndex = dir === 'up' ? index - 1 : index + 1
      if (targetIndex < 0 || targetIndex >= resume.experience.length) return
      saveHistory()
      const temp = resume.experience[index]
      resume.experience[index] = resume.experience[targetIndex]
      resume.experience[targetIndex] = temp
      handle.update()
    }

    function addExperienceBullet(expIdx: number) {
      saveHistory()
      resume.experience[expIdx].bullets.push('')
      handle.update()
    }

    function removeExperienceBullet(expIdx: number, bulletIdx: number) {
      saveHistory()
      resume.experience[expIdx].bullets = resume.experience[expIdx].bullets.filter((_, idx) => idx !== bulletIdx)
      handle.update()
    }

    function moveExperienceBullet(expIdx: number, bulletIdx: number, dir: 'up' | 'down') {
      const targetIndex = dir === 'up' ? bulletIdx - 1 : bulletIdx + 1
      const bullets = resume.experience[expIdx].bullets
      if (targetIndex < 0 || targetIndex >= bullets.length) return
      saveHistory()
      const temp = bullets[bulletIdx]
      bullets[bulletIdx] = bullets[targetIndex]
      bullets[targetIndex] = temp
      handle.update()
    }

    // Item Actions (Projects)
    function addProject() {
      saveHistory()
      resume.projects.push({
        id: `proj-${Date.now()}`,
        name: '',
        technologies: '',
        githubUrl: '',
        liveUrl: '',
        description: '',
        bullets: ['']
      })
      expandedAccordion = 'projects'
      handle.update()
    }

    function removeProject(id: string) {
      saveHistory()
      resume.projects = resume.projects.filter(item => item.id !== id)
      handle.update()
    }

    function moveProject(index: number, dir: 'up' | 'down') {
      const targetIndex = dir === 'up' ? index - 1 : index + 1
      if (targetIndex < 0 || targetIndex >= resume.projects.length) return
      saveHistory()
      const temp = resume.projects[index]
      resume.projects[index] = resume.projects[targetIndex]
      resume.projects[targetIndex] = temp
      handle.update()
    }

    function addProjectBullet(projIdx: number) {
      saveHistory()
      resume.projects[projIdx].bullets.push('')
      handle.update()
    }

    function removeProjectBullet(projIdx: number, bulletIdx: number) {
      saveHistory()
      resume.projects[projIdx].bullets = resume.projects[projIdx].bullets.filter((_, idx) => idx !== bulletIdx)
      handle.update()
    }

    function moveProjectBullet(projIdx: number, bulletIdx: number, dir: 'up' | 'down') {
      const targetIndex = dir === 'up' ? bulletIdx - 1 : bulletIdx + 1
      const bullets = resume.projects[projIdx].bullets
      if (targetIndex < 0 || targetIndex >= bullets.length) return
      saveHistory()
      const temp = bullets[bulletIdx]
      bullets[bulletIdx] = bullets[targetIndex]
      bullets[targetIndex] = temp
      handle.update()
    }

    // Skills handling
    function addSkillChip(category: keyof ResumeData['skills'], value: string) {
      const val = value.trim()
      if (val && !resume.skills[category].includes(val)) {
        saveHistory()
        resume.skills[category].push(val)
        handle.update()
      }
    }

    function removeSkillChip(category: keyof ResumeData['skills'], index: number) {
      saveHistory()
      resume.skills[category] = resume.skills[category].filter((_, idx) => idx !== index)
      handle.update()
    }

    // Certifications
    function addCertification() {
      saveHistory()
      resume.certifications.push({
        id: `cert-${Date.now()}`,
        name: '',
        organization: '',
        date: '',
        url: ''
      })
      expandedAccordion = 'certifications'
      handle.update()
    }

    function removeCertification(id: string) {
      saveHistory()
      resume.certifications = resume.certifications.filter(item => item.id !== id)
      handle.update()
    }

    function moveCertification(index: number, dir: 'up' | 'down') {
      const targetIndex = dir === 'up' ? index - 1 : index + 1
      if (targetIndex < 0 || targetIndex >= resume.certifications.length) return
      saveHistory()
      const temp = resume.certifications[index]
      resume.certifications[index] = resume.certifications[targetIndex]
      resume.certifications[targetIndex] = temp
      handle.update()
    }

    // Languages
    function addLanguage() {
      saveHistory()
      resume.languages.push({
        id: `lang-${Date.now()}`,
        name: '',
        proficiency: 'Conversational'
      })
      expandedAccordion = 'languages'
      handle.update()
    }

    function removeLanguage(id: string) {
      saveHistory()
      resume.languages = resume.languages.filter(item => item.id !== id)
      handle.update()
    }

    // Achievements
    function addAchievement() {
      saveHistory()
      resume.achievements.push({
        id: `ach-${Date.now()}`,
        title: '',
        description: '',
        date: ''
      })
      expandedAccordion = 'achievements'
      handle.update()
    }

    function removeAchievement(id: string) {
      saveHistory()
      resume.achievements = resume.achievements.filter(item => item.id !== id)
      handle.update()
    }

    // Custom Section
    function addCustomSection() {
      saveHistory()
      resume.customSections.push({
        id: `custom-${Date.now()}`,
        title: 'New Section',
        items: [
          {
            id: `item-${Date.now()}`,
            title: '',
            subtitle: '',
            date: '',
            description: ''
          }
        ]
      })
      expandedAccordion = 'customSections'
      handle.update()
    }

    function removeCustomSection(id: string) {
      saveHistory()
      resume.customSections = resume.customSections.filter(sec => sec.id !== id)
      handle.update()
    }

    function addCustomSectionItem(secIdx: number) {
      saveHistory()
      resume.customSections[secIdx].items.push({
        id: `item-${Date.now()}`,
        title: '',
        subtitle: '',
        date: '',
        description: ''
      })
      handle.update()
    }

    function removeCustomSectionItem(secIdx: number, itemId: string) {
      saveHistory()
      resume.customSections[secIdx].items = resume.customSections[secIdx].items.filter(item => item.id !== itemId)
      handle.update()
    }

    return () => {
      return (
        <div
          className="resume-builder-root"
          mix={css({
            display: 'flex',
            flexDirection: 'column',
            height: '100dvh',
            background: 'var(--color-paper)',
            overflow: 'hidden'
          })}
        >
          {/* Printable Styles Overrides */}
          <style>{`
            @media print {
              @page {
                margin: 0;
                size: ${selectedTemplate === 'classic' || selectedTemplate === 'modern' ? 'letter' : 'A4'};
              }
              html, body, .resume-builder-root, .resume-builder-pane, .print-full {
                height: auto !important;
                min-height: 0 !important;
                max-height: none !important;
                overflow: visible !important;
                background: white !important;
                color: black !important;
                margin: 0 !important;
                padding: 0 !important;
                display: block !important;
                float: none !important;
                flex: none !important;
                box-sizing: border-box !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              .no-print {
                display: none !important;
              }
              .resume-sheet {
                width: ${selectedTemplate === 'classic' || selectedTemplate === 'modern' ? '8.5in' : '210mm'} !important;
                min-height: ${selectedTemplate === 'classic' || selectedTemplate === 'modern' ? '11in' : '297mm'} !important;
                height: auto !important;
                box-shadow: none !important;
                padding: ${selectedTemplate === 'classic' || selectedTemplate === 'modern' ? '0.5in' : '15mm 20mm'} !important;
                margin: 0 auto !important;
                border: none !important;
                border-radius: 0 !important;
                box-sizing: border-box !important;
                display: block !important;
                overflow: visible !important;
                page-break-after: auto !important;
                page-break-inside: auto !important;
              }
              .resume-sheet > div {
                height: auto !important;
                min-height: 0 !important;
                display: block !important;
                overflow: visible !important;
              }
              .resume-two-column {
                display: grid !important;
                grid-template-columns: 1.2fr 0.8fr !important;
                gap: 20px !important;
                height: auto !important;
                overflow: visible !important;
              }
              .resume-two-column-exec {
                display: flex !important;
                flex-direction: row !important;
                gap: 16px !important;
                height: auto !important;
                overflow: visible !important;
              }
              /* Prevent breaking elements awkwardly */
              h1, h2, h3, h4, h5, h6 {
                page-break-after: avoid !important;
                break-after: avoid !important;
                page-break-inside: avoid !important;
                break-inside: avoid !important;
              }
              .resume-block, .resume-section, ul, li {
                page-break-inside: avoid !important;
                break-inside: avoid !important;
              }
              p {
                orphans: 2;
                widows: 2;
              }
            }
          `}</style>

          {/* Sticky Toolbar (no-print) */}
          <div
            className="no-print"
            mix={css({
              height: '64px',
              borderBottom: '1.5px solid oklch(20% 0.012 250 / 0.06)',
              background: 'color-mix(in oklch, var(--color-paper) 85%, transparent)',
              backdropFilter: 'blur(12px)',
              paddingInline: 'var(--page-gutter)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              zIndex: 100
            })}
          >
            {/* Back Button and Logo */}
            <div mix={css({ display: 'flex', alignItems: 'center', gap: '12px' })}>
              <a
                href="/"
                className="btn"
                mix={css({
                  padding: '0.4rem 0.8rem',
                  fontSize: '11px',
                  '--btn-face': 'var(--color-paper-2)',
                  '--btn-edge': 'oklch(20% 0.012 250 / 0.12)',
                  '--btn-ink': 'var(--color-ink)',
                  '--btn-cast': 'transparent',
                  textDecoration: 'none'
                } as any)}
              >
                ← Back
              </a>
              <div mix={css({ width: '1.5px', height: '16px', background: 'oklch(20% 0.012 250 / 0.1)' })} />
              
              <div mix={css({ display: 'flex', alignItems: 'center', gap: '8px' })}>
                <svg viewBox="0 0 100 100" width="24" height="24">
                  <circle cx="50" cy="50" r="45" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="4.5" />
                  <circle cx="35" cy="45" r="5" fill="var(--color-ink)" />
                  <circle cx="65" cy="45" r="5" fill="var(--color-ink)" />
                  <path d="M 45 58 Q 50 63 55 58" stroke="var(--color-ink)" strokeWidth="4.5" fill="none" strokeLinecap="round" />
                </svg>
                <span mix={css({ fontFamily: 'var(--font-display)', fontWeight: '700', fontSize: '13px', color: 'var(--color-ink)', '@media (max-width: 600px)': { display: 'none' } })}>
                  cute vitae
                </span>
              </div>
            </div>

            {/* Middle Toolbar Controls */}
            <div mix={css({ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' })}>
              {/* Template selector */}
              <div mix={css({ display: 'flex', alignItems: 'center', gap: '8px' })}>
                <label mix={css({ fontFamily: 'var(--font-label)', fontSize: '10px', textTransform: 'uppercase', color: 'var(--color-ink-2)', fontWeight: '600' })}>
                  Template:
                </label>
                <select
                  value={selectedTemplate}
                  mix={[
                    css({
                      padding: '4px 10px',
                      borderRadius: '8px',
                      border: '1.5px solid var(--color-rule)',
                      background: 'var(--color-paper)',
                      fontFamily: 'var(--font-body)',
                      fontSize: '12px',
                      color: 'var(--color-ink)',
                      cursor: 'pointer',
                      outline: 'none',
                      '&:hover': {
                        borderColor: 'var(--color-accent-2)'
                      }
                    }),
                    on('change', (e) => {
                      selectedTemplate = e.currentTarget.value as TemplateName
                      if (typeof window !== 'undefined') {
                        localStorage.setItem('cute_vitae_template', selectedTemplate)
                      }
                      handle.update()
                    })
                  ]}
                >
                  <option value="classic">Classic Professional</option>
                  <option value="modern">Modern Minimalist</option>
                  <option value="executive">Two-Column Executive</option>
                  <option value="playful">Creative Playful (Hum)</option>
                </select>
              </div>

              <div mix={css({ width: '1.5px', height: '24px', background: 'oklch(20% 0.012 250 / 0.1)' })} />

              {/* Undo / Redo */}
              <button
                type="button"
                title="Undo (⌘Z)"
                className="btn"
                mix={[
                  css({ 
                    padding: '0.4rem 0.8rem', 
                    fontSize: '11px', 
                    '--btn-face': 'var(--color-paper-2)', 
                    '--btn-edge': 'oklch(20% 0.012 250 / 0.12)', 
                    '--btn-ink': 'var(--color-ink)',
                    '--btn-cast': 'transparent'
                  } as any),
                  on('click', undo)
                ]}
              >
                ↩ Undo
              </button>
              <button
                type="button"
                title="Redo (⌘Y)"
                className="btn"
                mix={[
                  css({ 
                    padding: '0.4rem 0.8rem', 
                    fontSize: '11px', 
                    '--btn-face': 'var(--color-paper-2)', 
                    '--btn-edge': 'oklch(20% 0.012 250 / 0.12)', 
                    '--btn-ink': 'var(--color-ink)',
                    '--btn-cast': 'transparent'
                  } as any),
                  on('click', redo)
                ]}
              >
                ↪ Redo
              </button>
            </div>

            {/* Right Action buttons */}
            <div mix={css({ display: 'flex', gap: '8px' })}>
              <button
                type="button"
                className="btn"
                mix={[
                  css({
                    padding: '0.4rem 1rem',
                    fontSize: '12px',
                    '--btn-face': 'var(--color-accent)',
                    '--btn-edge': 'var(--color-accent-deep)',
                    '--btn-ink': 'var(--color-ink)',
                    '--btn-cast': 'oklch(76% 0.20 95 / 0.35)'
                  } as any),
                  on('click', saveToLocalStorage)
                ]}
              >
                💾 Save
              </button>
              <button
                type="button"
                className="btn"
                mix={[
                  css({
                    padding: '0.4rem 1rem',
                    fontSize: '12px',
                    '--btn-face': 'var(--color-accent-3)',
                    '--btn-edge': 'oklch(58% 0.24 18)',
                    '--btn-ink': 'white',
                    '--btn-cast': 'oklch(68% 0.24 18 / 0.35)'
                  } as any),
                  on('click', triggerPrint)
                ]}
              >
                📄 Export PDF
              </button>
            </div>
          </div>

          {/* Form / Preview Content Pane */}
          <div
            className="resume-builder-pane"
            mix={css({
              display: 'flex',
              flex: 1,
              height: 'calc(100vh - 64px)',
              overflow: 'hidden',
              boxSizing: 'border-box',
              '@media (max-width: 900px)': {
                flexDirection: 'column',
                height: 'auto'
              }
            })}
          >
            {/* Left Panel: Navigation Tabs + Active Form Container (no-print) */}
            <div
              className="no-print"
              mix={css({
                width: '490px',
                height: '100%',
                maxHeight: '100%',
                flexShrink: 0,
                borderRight: '1.5px solid oklch(20% 0.012 250 / 0.06)',
                background: 'var(--color-paper-2)',
                display: 'flex',
                overflow: 'hidden',
                boxSizing: 'border-box',
                '@media (max-width: 900px)': {
                  width: '100%',
                  height: '50dvh',
                  maxHeight: '50dvh',
                  borderRight: 'none',
                  borderBottom: '1.5px solid oklch(20% 0.012 250 / 0.06)',
                  flexDirection: 'column'
                }
              })}
            >
              {/* Tab Navigation Strip */}
              <div
                mix={css({
                  width: '85px',
                  background: 'var(--color-paper)',
                  borderRight: '1.5px solid oklch(20% 0.012 250 / 0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  paddingBlock: '12px',
                  gap: '8px',
                  overflowY: 'auto',
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                  '::-webkit-scrollbar': { display: 'none' },
                  flexShrink: 0,
                  '@media (max-width: 900px)': {
                    width: '100%',
                    height: '60px',
                    borderRight: 'none',
                    borderBottom: '1.5px solid oklch(20% 0.012 250 / 0.05)',
                    flexDirection: 'row',
                    paddingInline: '12px',
                    paddingBlock: 0,
                    overflowX: 'auto',
                    overflowY: 'hidden'
                  }
                })}
              >
                {TABS.map((tab) => {
                  const isActive = expandedAccordion === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      mix={[
                        css({
                          width: '68px',
                          height: '60px',
                          borderRadius: '12px',
                          border: 'none',
                          background: isActive ? 'var(--color-paper-2)' : 'transparent',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px',
                          cursor: 'pointer',
                          transition: 'all 200ms ease',
                          color: isActive ? 'var(--color-accent-2)' : 'var(--color-ink-2)',
                          position: 'relative',
                          '&::after': isActive ? {
                            content: '""',
                            position: 'absolute',
                            left: 0,
                            top: '12px',
                            bottom: '12px',
                            width: '4px',
                            backgroundColor: 'var(--color-accent-2)',
                            borderRadius: '0 4px 4px 0'
                          } : undefined,
                          '&:hover': {
                            background: 'var(--color-paper-2)',
                            color: 'var(--color-ink)',
                            transform: 'scale(1.02)'
                          },
                          '&:active': {
                            transform: 'scale(0.98)'
                          },
                          '@media (max-width: 900px)': {
                            width: '80px',
                            height: '50px',
                            flexShrink: 0,
                            '&::after': isActive ? {
                              left: '12px',
                              right: '12px',
                              bottom: 0,
                              top: 'auto',
                              width: 'auto',
                              height: '4px',
                              borderRadius: '4px 4px 0 0'
                            } : undefined
                          }
                        }),
                        on('click', () => {
                          expandedAccordion = tab.id
                          handle.update()
                        })
                      ]}
                    >
                      <span mix={css({ fontSize: '18px' })}>{tab.icon}</span>
                      <span mix={css({ fontFamily: 'var(--font-label)', fontSize: '9px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.02em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%', textAlign: 'center' })}>{tab.label}</span>
                    </button>
                  )
                })}
              </div>

              {/* Form Content Pane */}
              <div
                mix={css({
                  flex: 1,
                  overflowY: 'auto',
                  padding: '24px 20px 180px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px',
                  boxSizing: 'border-box',
                  scrollbarWidth: 'thin'
                })}
              >
                {/* Active Section Header */}
                <div mix={css({ borderBottom: '1.5px solid oklch(20% 0.012 250 / 0.05)', paddingBottom: '12px', marginBottom: '4px' })}>
                  <div mix={css({ fontFamily: 'var(--font-label)', fontSize: '10px', fontWeight: '700', letterSpacing: '0.08em', color: 'var(--color-accent-2)', textTransform: 'uppercase' })}>
                    Section Editor
                  </div>
                  <h2 mix={css({ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: '700', color: 'var(--color-ink)', margin: '4px 0 0 0' })}>
                    {TABS.find(t => t.id === expandedAccordion)?.title ?? 'Edit Profile'}
                  </h2>
                </div>

                {/* Personal Information Form */}
                {expandedAccordion === 'personal' && (
                  <div mix={css({ display: 'flex', flexDirection: 'column', gap: '16px' })}>
                    <div mix={grid2Style}>
                      <div mix={inputWrapperStyle}>
                        <label>Full Name</label>
                        <input type="text" value={resume.personal.fullName} mix={on('input', (e) => { resume.personal.fullName = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Maya Okonkwo" />
                      </div>
                      <div mix={inputWrapperStyle}>
                        <label>Professional Title</label>
                        <input type="text" value={resume.personal.title} mix={on('input', (e) => { resume.personal.title = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Senior Frontend Engineer" />
                      </div>
                    </div>
                    <div mix={grid2Style}>
                      <div mix={inputWrapperStyle}>
                        <label>Email</label>
                        <input type="email" value={resume.personal.email} mix={on('input', (e) => { resume.personal.email = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. maya@example.com" />
                      </div>
                      <div mix={inputWrapperStyle}>
                        <label>Phone</label>
                        <input type="text" value={resume.personal.phone} mix={on('input', (e) => { resume.personal.phone = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. +1 (555) 019-2834" />
                      </div>
                    </div>
                    <div mix={grid2Style}>
                      <div mix={inputWrapperStyle}>
                        <label>Location</label>
                        <input type="text" value={resume.personal.location} mix={on('input', (e) => { resume.personal.location = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Brooklyn, NY" />
                      </div>
                      <div mix={inputWrapperStyle}>
                        <label>LinkedIn Username</label>
                        <input type="text" value={resume.personal.linkedin} mix={on('input', (e) => { resume.personal.linkedin = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. username" />
                      </div>
                    </div>
                    <div mix={grid2Style}>
                      <div mix={inputWrapperStyle}>
                        <label>GitHub Username</label>
                        <input type="text" value={resume.personal.github} mix={on('input', (e) => { resume.personal.github = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. username" />
                      </div>
                      <div mix={inputWrapperStyle}>
                        <label>Website URL</label>
                        <input type="text" value={resume.personal.website} mix={on('input', (e) => { resume.personal.website = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. mysite.com" />
                      </div>
                    </div>
                  </div>
                )}

                {/* Summary Form */}
                {expandedAccordion === 'summary' && (
                  <div mix={css({ display: 'flex', flexDirection: 'column', gap: '16px' })}>
                    <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center' })}>
                      <span mix={css({ fontSize: '12px', color: 'var(--color-ink-2)' })}>Write a brief overview of your professional profile</span>
                      <button
                        type="button"
                        mix={[
                          aiButtonStyle,
                          on('click', () => {
                            simulateAiImprove('summary', (val) => {
                              resume.summary = val
                            }, resume.summary)
                          })
                        ]}
                      >
                        {activeAiField === 'summary' ? '⌛ Improving...' : '✨ AI Improve'}
                      </button>
                    </div>
                    <div mix={inputWrapperStyle}>
                      <textarea
                        rows={8}
                        value={resume.summary}
                        mix={on('input', (e) => {
                          resume.summary = e.currentTarget.value
                          saveHistory()
                          handle.update()
                        })}
                        placeholder="Write a brief, punchy professional summary..."
                      />
                    </div>
                  </div>
                )}

                {/* Experience Form */}
                {expandedAccordion === 'experience' && (
                  <div mix={css({ display: 'flex', flexDirection: 'column', gap: '20px' })}>
                    {resume.experience.map((exp, idx) => (
                      <div key={exp.id} mix={nestedCardStyle}>
                        <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', borderBottom: '1.5px solid oklch(20% 0.012 250 / 0.05)', paddingBottom: '8px' })}>
                          <div mix={css({ display: 'flex', gap: '6px' })}>
                            <button type="button" mix={[cardControlStyle, on('click', () => moveExperience(idx, 'up'))]} disabled={idx === 0}>▲</button>
                            <button type="button" mix={[cardControlStyle, on('click', () => moveExperience(idx, 'down'))]} disabled={idx === resume.experience.length - 1}>▼</button>
                          </div>
                          <button type="button" mix={[css({ background: 'transparent', border: 'none', color: 'var(--color-accent-3)', cursor: 'pointer', fontFamily: 'var(--font-label)', fontSize: '10px', fontWeight: 'bold' }), on('click', () => removeExperience(exp.id))]}>✕ DELETE ENTRY</button>
                        </div>

                        <div mix={grid2Style}>
                          <div mix={inputWrapperStyle}>
                            <label>Company</label>
                            <input type="text" value={exp.company} mix={on('input', (e) => { exp.company = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Vercel" />
                          </div>
                          <div mix={inputWrapperStyle}>
                            <label>Job Title</label>
                            <input type="text" value={exp.title} mix={on('input', (e) => { exp.title = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Lead Developer" />
                          </div>
                        </div>

                        <div mix={grid2Style}>
                          <div mix={inputWrapperStyle}>
                            <label>Employment Type</label>
                            <input type="text" value={exp.type} mix={on('input', (e) => { exp.type = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Full-time, Contract" />
                          </div>
                          <div mix={inputWrapperStyle}>
                            <label>Location</label>
                            <input type="text" value={exp.location} mix={on('input', (e) => { exp.location = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Remote / New York" />
                          </div>
                        </div>

                        <div mix={grid2Style}>
                          <div mix={inputWrapperStyle}>
                            <label>Start Date</label>
                            <input type="text" value={exp.startDate} mix={on('input', (e) => { exp.startDate = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Jan 2023" />
                          </div>
                          <div mix={inputWrapperStyle}>
                            <label>End Date</label>
                            <input type="text" value={exp.endDate} disabled={exp.current} mix={on('input', (e) => { exp.endDate = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Dec 2024" />
                          </div>
                        </div>

                        <div mix={css({ display: 'flex', alignItems: 'center', gap: '8px', marginBlock: '4px' })}>
                          <input type="checkbox" id={`current-${exp.id}`} checked={exp.current} mix={on('change', (e) => { exp.current = e.currentTarget.checked; saveHistory(); handle.update(); })} />
                          <label htmlFor={`current-${exp.id}`} mix={css({ fontSize: '11px', fontWeight: '500', color: 'var(--color-ink)' })}>Currently working here</label>
                        </div>

                        {/* Bullet Points */}
                        <div mix={css({ marginTop: '12px' })}>
                          <label mix={css({ fontSize: '10px', textTransform: 'uppercase', color: 'var(--color-ink-2)', fontWeight: '700', display: 'block', marginBottom: '8px', letterSpacing: '0.04em' })}>
                            Key Bullet Points
                          </label>
                          
                          <div mix={css({ display: 'flex', flexDirection: 'column', gap: '8px' })}>
                            {exp.bullets.map((bullet, bulletIdx) => (
                              <div key={bulletIdx} mix={css({ display: 'flex', gap: '6px', alignItems: 'center' })}>
                                <input
                                  type="text"
                                  value={bullet}
                                  mix={on('input', (e) => {
                                    exp.bullets[bulletIdx] = e.currentTarget.value
                                    saveHistory()
                                    handle.update()
                                  })}
                                  placeholder="Enter descriptive job outcome..."
                                  style={{ flex: 1 }}
                                />
                                <div mix={css({ display: 'flex', gap: '4px' })}>
                                  <button type="button" mix={[cardControlStyle, on('click', () => moveExperienceBullet(idx, bulletIdx, 'up'))]} disabled={bulletIdx === 0}>▲</button>
                                  <button type="button" mix={[cardControlStyle, on('click', () => moveExperienceBullet(idx, bulletIdx, 'down'))]} disabled={bulletIdx === exp.bullets.length - 1}>▼</button>
                                  <button
                                    type="button"
                                    title="AI Improve Bullet"
                                    mix={[
                                      cardControlStyle,
                                      css({ color: 'var(--color-accent-2)' }),
                                      on('click', () => {
                                        simulateAiImprove(`exp-bullet-${idx}-${bulletIdx}`, (text) => {
                                          exp.bullets[bulletIdx] = text
                                        }, bullet)
                                      })
                                    ]}
                                  >
                                    ✨
                                  </button>
                                  <button type="button" mix={[cardControlStyle, css({ color: 'var(--color-accent-3)' }), on('click', () => removeExperienceBullet(idx, bulletIdx))]} >✕</button>
                                </div>
                              </div>
                            ))}
                          </div>
                          <button
                            type="button"
                            mix={[
                              css({ marginTop: '10px', padding: '6px 12px', fontSize: '11px', fontWeight: '600', border: '1.5px dashed var(--color-rule)', borderRadius: '8px', color: 'var(--color-ink-2)', background: 'transparent', cursor: 'pointer', '&:hover': { background: 'var(--color-paper)', color: 'var(--color-ink)' }, transition: 'all 150ms' }),
                              on('click', () => addExperienceBullet(idx))
                            ]}
                          >
                            + Add Bullet Point
                          </button>
                        </div>
                      </div>
                    ))}
                    <button type="button" mix={[css({ alignSelf: 'start', padding: '10px 16px' }), on('click', addExperience)]} className="btn">+ Add Work Experience</button>
                  </div>
                )}

                {/* Education Form */}
                {expandedAccordion === 'education' && (
                  <div mix={css({ display: 'flex', flexDirection: 'column', gap: '20px' })}>
                    {resume.education.map((edu, idx) => (
                      <div key={edu.id} mix={nestedCardStyle}>
                        <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', borderBottom: '1.5px solid oklch(20% 0.012 250 / 0.05)', paddingBottom: '8px' })}>
                          <div mix={css({ display: 'flex', gap: '6px' })}>
                            <button type="button" mix={[cardControlStyle, on('click', () => moveEducation(idx, 'up'))]} disabled={idx === 0}>▲</button>
                            <button type="button" mix={[cardControlStyle, on('click', () => moveEducation(idx, 'down'))]} disabled={idx === resume.education.length - 1}>▼</button>
                          </div>
                          <button type="button" mix={[css({ background: 'transparent', border: 'none', color: 'var(--color-accent-3)', cursor: 'pointer', fontFamily: 'var(--font-label)', fontSize: '10px', fontWeight: 'bold' }), on('click', () => removeEducation(edu.id))]}>✕ DELETE ENTRY</button>
                        </div>

                        <div mix={grid2Style}>
                          <div mix={inputWrapperStyle}>
                            <label>School</label>
                            <input type="text" value={edu.school} mix={on('input', (e) => { edu.school = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. University of Rochester" />
                          </div>
                          <div mix={inputWrapperStyle}>
                            <label>Degree</label>
                            <input type="text" value={edu.degree} mix={on('input', (e) => { edu.degree = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Bachelor of Science" />
                          </div>
                        </div>

                        <div mix={grid2Style}>
                          <div mix={inputWrapperStyle}>
                            <label>Major</label>
                            <input type="text" value={edu.major} mix={on('input', (e) => { edu.major = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Computer Science" />
                          </div>
                          <div mix={inputWrapperStyle}>
                            <label>Minor</label>
                            <input type="text" value={edu.minor} mix={on('input', (e) => { edu.minor = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Digital Media Studies" />
                          </div>
                        </div>

                        <div mix={grid2Style}>
                          <div mix={inputWrapperStyle}>
                            <label>Location</label>
                            <input type="text" value={edu.location} mix={on('input', (e) => { edu.location = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Rochester, NY" />
                          </div>
                          <div mix={inputWrapperStyle}>
                            <div mix={css({ display: 'flex', gap: '8px' })}>
                              <div mix={css({ flex: 1 })}>
                                <label>Start Date</label>
                                <input type="text" value={edu.startDate} mix={on('input', (e) => { edu.startDate = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="Sept 2016" />
                              </div>
                              <div mix={css({ flex: 1 })}>
                                <label>End Date</label>
                                <input type="text" value={edu.endDate} mix={on('input', (e) => { edu.endDate = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="May 2020" />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div mix={inputWrapperStyle}>
                          <label>Description / Honors</label>
                          <input type="text" value={edu.description} mix={on('input', (e) => { edu.description = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Graduated Magna Cum Laude" />
                        </div>
                      </div>
                    ))}
                    <button type="button" mix={[css({ alignSelf: 'start', padding: '10px 16px' }), on('click', addEducation)]} className="btn">+ Add Education</button>
                  </div>
                )}

                {/* Projects Form */}
                {expandedAccordion === 'projects' && (
                  <div mix={css({ display: 'flex', flexDirection: 'column', gap: '20px' })}>
                    {resume.projects.map((proj, idx) => (
                      <div key={proj.id} mix={nestedCardStyle}>
                        <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', borderBottom: '1.5px solid oklch(20% 0.012 250 / 0.05)', paddingBottom: '8px' })}>
                          <div mix={css({ display: 'flex', gap: '6px' })}>
                            <button type="button" mix={[cardControlStyle, on('click', () => moveProject(idx, 'up'))]} disabled={idx === 0}>▲</button>
                            <button type="button" mix={[cardControlStyle, on('click', () => moveProject(idx, 'down'))]} disabled={idx === resume.projects.length - 1}>▼</button>
                          </div>
                          <button type="button" mix={[css({ background: 'transparent', border: 'none', color: 'var(--color-accent-3)', cursor: 'pointer', fontFamily: 'var(--font-label)', fontSize: '10px', fontWeight: 'bold' }), on('click', () => removeProject(proj.id))]}>✕ DELETE ENTRY</button>
                        </div>

                        <div mix={grid2Style}>
                          <div mix={inputWrapperStyle}>
                            <label>Project Name</label>
                            <input type="text" value={proj.name} mix={on('input', (e) => { proj.name = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Tactile Canvas" />
                          </div>
                          <div mix={inputWrapperStyle}>
                            <label>Technologies Used</label>
                            <input type="text" value={proj.technologies} mix={on('input', (e) => { proj.technologies = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. React, D3.js" />
                          </div>
                        </div>

                        <div mix={grid2Style}>
                          <div mix={inputWrapperStyle}>
                            <label>GitHub URL</label>
                            <input type="text" value={proj.githubUrl} mix={on('input', (e) => { proj.githubUrl = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. github.com/user/project" />
                          </div>
                          <div mix={inputWrapperStyle}>
                            <label>Live URL</label>
                            <input type="text" value={proj.liveUrl} mix={on('input', (e) => { proj.liveUrl = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. project.dev" />
                          </div>
                        </div>

                        <div mix={inputWrapperStyle}>
                          <label>Short Description</label>
                          <input type="text" value={proj.description} mix={on('input', (e) => { proj.description = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="Write a short summary..." />
                        </div>

                        {/* Bullet Points */}
                        <div mix={css({ marginTop: '12px' })}>
                          <label mix={css({ fontSize: '10px', textTransform: 'uppercase', color: 'var(--color-ink-2)', fontWeight: '700', display: 'block', marginBottom: '8px', letterSpacing: '0.04em' })}>
                            Project Bullets
                          </label>
                          
                          <div mix={css({ display: 'flex', flexDirection: 'column', gap: '8px' })}>
                            {proj.bullets.map((bullet, bulletIdx) => (
                              <div key={bulletIdx} mix={css({ display: 'flex', gap: '6px', alignItems: 'center' })}>
                                <input
                                  type="text"
                                  value={bullet}
                                  mix={on('input', (e) => {
                                    proj.bullets[bulletIdx] = e.currentTarget.value
                                    saveHistory()
                                    handle.update()
                                  })}
                                  placeholder="Enter descriptive project outcome..."
                                  style={{ flex: 1 }}
                                />
                                <div mix={css({ display: 'flex', gap: '4px' })}>
                                  <button type="button" mix={[cardControlStyle, on('click', () => moveProjectBullet(idx, bulletIdx, 'up'))]} disabled={bulletIdx === 0}>▲</button>
                                  <button type="button" mix={[cardControlStyle, on('click', () => moveProjectBullet(idx, bulletIdx, 'down'))]} disabled={bulletIdx === proj.bullets.length - 1}>▼</button>
                                  <button
                                    type="button"
                                    title="AI Improve Bullet"
                                    mix={[
                                      cardControlStyle,
                                      css({ color: 'var(--color-accent-2)' }),
                                      on('click', () => {
                                        simulateAiImprove(`proj-bullet-${idx}-${bulletIdx}`, (text) => {
                                          proj.bullets[bulletIdx] = text
                                        }, bullet)
                                      })
                                    ]}
                                  >
                                    ✨
                                  </button>
                                  <button type="button" mix={[cardControlStyle, css({ color: 'var(--color-accent-3)' }), on('click', () => removeProjectBullet(idx, bulletIdx))]} >✕</button>
                                </div>
                              </div>
                            ))}
                          </div>
                          <button
                            type="button"
                            mix={[
                              css({ marginTop: '10px', padding: '6px 12px', fontSize: '11px', fontWeight: '600', border: '1.5px dashed var(--color-rule)', borderRadius: '8px', color: 'var(--color-ink-2)', background: 'transparent', cursor: 'pointer', '&:hover': { background: 'var(--color-paper)', color: 'var(--color-ink)' }, transition: 'all 150ms' }),
                              on('click', () => addProjectBullet(idx))
                            ]}
                          >
                            + Add Bullet Point
                          </button>
                        </div>
                      </div>
                    ))}
                    <button type="button" mix={[css({ alignSelf: 'start', padding: '10px 16px' }), on('click', addProject)]} className="btn">+ Add Project</button>
                  </div>
                )}

                {/* Skills Form */}
                {expandedAccordion === 'skills' && (
                  <div mix={css({ display: 'flex', flexDirection: 'column', gap: '20px' })}>
                    {(Object.keys(resume.skills) as Array<keyof ResumeData['skills']>).map((category) => (
                      <div key={category} mix={css({ display: 'flex', flexDirection: 'column', gap: '8px', background: 'var(--color-paper-2)', padding: '14px', borderRadius: '12px', border: '1px solid oklch(20% 0.012 250 / 0.04)' })}>
                        <label mix={css({ fontSize: '10px', textTransform: 'uppercase', color: 'var(--color-accent-2)', fontWeight: '700', letterSpacing: '0.06em', marginBottom: '4px' })}>
                          {category.replace(/([A-Z])/g, ' $1')}
                        </label>

                        {/* Existing Skill chips */}
                        <div mix={css({ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' })}>
                          {resume.skills[category].map((skill, chipIdx) => (
                            <span
                              key={skill}
                              mix={css({
                                fontSize: '11px',
                                fontWeight: '600',
                                background: 'var(--color-paper)',
                                color: 'var(--color-ink)',
                                padding: '4px 10px',
                                borderRadius: 'var(--radius-pill)',
                                border: '1.5px solid var(--color-rule)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                transition: 'all 150ms ease',
                                '&:hover': {
                                  borderColor: 'var(--color-accent-3)',
                                  transform: 'translateY(-1px)'
                                }
                              })}
                            >
                              {skill}
                              <button
                                type="button"
                                mix={[
                                  css({ background: 'transparent', border: 'none', padding: 0, color: 'var(--color-accent-3)', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '12px', height: '12px' }),
                                  on('click', () => removeSkillChip(category, chipIdx))
                                ]}
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>

                        {/* Add Skill Field */}
                        <input
                          type="text"
                          placeholder="Type skill & press Enter..."
                          mix={[
                            css({
                              height: '36px',
                              paddingInline: '12px',
                              fontSize: '12px',
                              border: '1.5px solid var(--color-rule)',
                              borderRadius: 'var(--radius-input)',
                              background: 'var(--color-paper)',
                              outline: 'none',
                              '&:focus': {
                                borderColor: 'var(--color-accent-2)',
                                boxShadow: '0 0 0 3px oklch(66% 0.18 235 / 0.15)'
                              }
                            }),
                            on('keydown', (e) => {
                              if (e.key === 'Enter' || e.key === ',') {
                                e.preventDefault()
                                const input = e.currentTarget
                                if (input.value.trim()) {
                                  addSkillChip(category, input.value)
                                  input.value = ''
                                }
                              }
                            })
                          ]}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Certifications Form */}
                {expandedAccordion === 'certifications' && (
                  <div mix={css({ display: 'flex', flexDirection: 'column', gap: '20px' })}>
                    {resume.certifications.map((cert, idx) => (
                      <div key={cert.id} mix={nestedCardStyle}>
                        <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', borderBottom: '1.5px solid oklch(20% 0.012 250 / 0.05)', paddingBottom: '8px' })}>
                          <div mix={css({ display: 'flex', gap: '6px' })}>
                            <button type="button" mix={[cardControlStyle, on('click', () => moveCertification(idx, 'up'))]} disabled={idx === 0}>▲</button>
                            <button type="button" mix={[cardControlStyle, on('click', () => moveCertification(idx, 'down'))]} disabled={idx === resume.certifications.length - 1}>▼</button>
                          </div>
                          <button type="button" mix={[css({ background: 'transparent', border: 'none', color: 'var(--color-accent-3)', cursor: 'pointer', fontFamily: 'var(--font-label)', fontSize: '10px', fontWeight: 'bold' }), on('click', () => removeCertification(cert.id))]}>✕ DELETE ENTRY</button>
                        </div>

                        <div mix={grid2Style}>
                          <div mix={inputWrapperStyle}>
                            <label>Certification Name</label>
                            <input type="text" value={cert.name} mix={on('input', (e) => { cert.name = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="AWS Developer Associate" />
                          </div>
                          <div mix={inputWrapperStyle}>
                            <label>Organization</label>
                            <input type="text" value={cert.organization} mix={on('input', (e) => { cert.organization = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="Amazon Web Services" />
                          </div>
                        </div>

                        <div mix={grid2Style}>
                          <div mix={inputWrapperStyle}>
                            <label>Issue Date</label>
                            <input type="text" value={cert.date} mix={on('input', (e) => { cert.date = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Mar 2024" />
                          </div>
                          <div mix={inputWrapperStyle}>
                            <label>Credential URL</label>
                            <input type="text" value={cert.url} mix={on('input', (e) => { cert.url = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. verification link" />
                          </div>
                        </div>
                      </div>
                    ))}
                    <button type="button" mix={[css({ alignSelf: 'start', padding: '10px 16px' }), on('click', addCertification)]} className="btn">+ Add Certification</button>
                  </div>
                )}

                {/* Languages Form */}
                {expandedAccordion === 'languages' && (
                  <div mix={css({ display: 'flex', flexDirection: 'column', gap: '16px' })}>
                    <div mix={css({ display: 'flex', flexDirection: 'column', gap: '12px' })}>
                      {resume.languages.map((lang) => (
                        <div key={lang.id} mix={css({ display: 'flex', gap: '12px', alignItems: 'center', background: 'var(--color-paper-2)', padding: '12px', borderRadius: '12px', border: '1px solid oklch(20% 0.012 250 / 0.04)' })}>
                          <div mix={[inputWrapperStyle, css({ flex: 1, gap: '2px' })]}>
                            <label>Language</label>
                            <input type="text" value={lang.name} mix={on('input', (e) => { lang.name = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="Language (e.g. Spanish)" />
                          </div>
                          <div mix={[inputWrapperStyle, css({ flex: 1, gap: '2px' })]}>
                            <label>Proficiency</label>
                            <input type="text" value={lang.proficiency} mix={on('input', (e) => { lang.proficiency = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="Proficiency (e.g. Native)" />
                          </div>
                          <button type="button" mix={[cardControlStyle, css({ color: 'var(--color-accent-3)', width: '28px', height: '28px', marginTop: '14px' }), on('click', () => removeLanguage(lang.id))]} >✕</button>
                        </div>
                      ))}
                    </div>
                    <button type="button" mix={[css({ alignSelf: 'start', padding: '10px 16px' }), on('click', addLanguage)]} className="btn">+ Add Language</button>
                  </div>
                )}

                {/* Achievements Form */}
                {expandedAccordion === 'achievements' && (
                  <div mix={css({ display: 'flex', flexDirection: 'column', gap: '20px' })}>
                    {resume.achievements.map((ach) => (
                      <div key={ach.id} mix={nestedCardStyle}>
                        <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', borderBottom: '1.5px solid oklch(20% 0.012 250 / 0.05)', paddingBottom: '8px' })}>
                          <span mix={css({ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-ink-2)' })}>Award / Honor</span>
                          <button type="button" mix={[css({ background: 'transparent', border: 'none', color: 'var(--color-accent-3)', cursor: 'pointer', fontFamily: 'var(--font-label)', fontSize: '10px', fontWeight: 'bold' }), on('click', () => removeAchievement(ach.id))]}>✕ DELETE ENTRY</button>
                        </div>

                        <div mix={grid2Style}>
                          <div mix={inputWrapperStyle}>
                            <label>Achievement Title</label>
                            <input type="text" value={ach.title} mix={on('input', (e) => { ach.title = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Best Developer Award" />
                          </div>
                          <div mix={inputWrapperStyle}>
                            <label>Date</label>
                            <input type="text" value={ach.date} mix={on('input', (e) => { ach.date = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Oct 2025" />
                          </div>
                        </div>

                        <div mix={inputWrapperStyle}>
                          <label>Brief Description</label>
                          <input type="text" value={ach.description} mix={on('input', (e) => { ach.description = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="Write a short summary of this achievement..." />
                        </div>
                      </div>
                    ))}
                    <button type="button" mix={[css({ alignSelf: 'start', padding: '10px 16px' }), on('click', addAchievement)]} className="btn">+ Add Achievement</button>
                  </div>
                )}

                {/* Custom Sections Form */}
                {expandedAccordion === 'customSections' && (
                  <div mix={css({ display: 'flex', flexDirection: 'column', gap: '20px' })}>
                    {resume.customSections.map((sec, secIdx) => (
                      <div key={sec.id} mix={nestedCardStyle}>
                        <div mix={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '2px solid var(--color-rule)', paddingBottom: '6px' })}>
                          <input
                            type="text"
                            value={sec.title}
                            mix={on('input', (e) => { sec.title = e.currentTarget.value; handle.update(); })}
                            placeholder="Section Title"
                            style={{ fontWeight: 'bold', fontSize: '13px', border: 'none', background: 'transparent', outline: 'none', padding: 0 }}
                          />
                          <button type="button" mix={[css({ background: 'transparent', border: 'none', color: 'var(--color-accent-3)', cursor: 'pointer', fontFamily: 'var(--font-label)', fontSize: '10px', fontWeight: 'bold' }), on('click', () => removeCustomSection(sec.id))]}>✕ DELETE SECTION</button>
                        </div>

                        <div mix={css({ display: 'flex', flexDirection: 'column', gap: '12px' })}>
                          {sec.items.map((item) => (
                            <div key={item.id} mix={css({ background: 'var(--color-paper)', border: '1.5px solid var(--color-rule)', borderRadius: '12px', padding: '14px', position: 'relative', display: 'flex', flexDirection: 'column', gap: '12px' })}>
                              <button type="button" mix={[css({ position: 'absolute', top: '8px', right: '8px', background: 'transparent', border: 'none', color: 'var(--color-accent-3)', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }), on('click', () => removeCustomSectionItem(secIdx, item.id))]} >✕</button>

                              <div mix={grid2Style}>
                                <div mix={inputWrapperStyle}>
                                  <label>Title</label>
                                  <input type="text" value={item.title} mix={on('input', (e) => { item.title = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Volunteer" />
                                </div>
                                <div mix={inputWrapperStyle}>
                                  <label>Subtitle</label>
                                  <input type="text" value={item.subtitle} mix={on('input', (e) => { item.subtitle = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. Red Cross" />
                                </div>
                              </div>
                              <div mix={grid2Style}>
                                <div mix={inputWrapperStyle}>
                                  <label>Date</label>
                                  <input type="text" value={item.date} mix={on('input', (e) => { item.date = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="e.g. 2023" />
                                </div>
                                <div mix={inputWrapperStyle}>
                                  <label>Description</label>
                                  <input type="text" value={item.description} mix={on('input', (e) => { item.description = e.currentTarget.value; saveHistory(); handle.update(); })} placeholder="Details..." />
                                </div>
                              </div>
                            </div>
                          ))}
                          <button
                            type="button"
                            mix={[
                              css({ marginTop: '4px', padding: '6px 12px', fontSize: '11px', fontWeight: '600', border: '1.5px dashed var(--color-rule)', borderRadius: '8px', color: 'var(--color-ink-2)', background: 'transparent', cursor: 'pointer', '&:hover': { background: 'var(--color-paper-2)', color: 'var(--color-ink)' }, transition: 'all 150ms' }),
                              on('click', () => addCustomSectionItem(secIdx))
                            ]}
                          >
                            + Add Item
                          </button>
                        </div>
                      </div>
                    ))}
                    <button type="button" mix={[css({ alignSelf: 'start', padding: '10px 16px' }), on('click', addCustomSection)]} className="btn">+ Add Custom Section</button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Panel: Live Resume Preview */}
            <div
              className="print-full"
              mix={css({
                flex: 1,
                overflowY: 'auto',
                padding: 'var(--space-lg) var(--space-md)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-start',
                background: 'oklch(20% 0.012 250 / 0.03)',
                scrollbarWidth: 'thin',
                '@media (max-width: 900px)': {
                  height: '50dvh'
                }
              })}
            >
              {/* Aspect Ratio A4 paper sheet */}
              <div
                className="resume-sheet"
                mix={css({
                  width: '100%',
                  maxWidth: (selectedTemplate === 'classic' || selectedTemplate === 'modern') ? '816px' : '794px',
                  minHeight: (selectedTemplate === 'classic' || selectedTemplate === 'modern') ? '1056px' : '1123px',
                  background: 'white',
                  boxShadow: (selectedTemplate === 'classic' || selectedTemplate === 'modern') ? 'none' : '0 16px 48px -20px oklch(20% 0.012 250 / 0.15)',
                  border: (selectedTemplate === 'classic' || selectedTemplate === 'modern') ? '1px solid #ddd' : '1px solid oklch(20% 0.012 250 / 0.04)',
                  padding: (selectedTemplate === 'classic' || selectedTemplate === 'modern') ? '0.5in' : '40px 48px',
                  display: 'flex',
                  flexDirection: 'column'
                })}
              >
                {(() => {
                  switch (selectedTemplate) {
                    case 'classic':
                      return <ClassicTemplate resume={resume} />
                    case 'modern':
                      return <ModernTemplate resume={resume} />
                    case 'executive':
                      return <ExecutiveTemplate resume={resume} />
                    case 'playful':
                      return <PlayfulTemplate resume={resume} />
                    default:
                      return <ClassicTemplate resume={resume} />
                  }
                })()}
              </div>
            </div>
          </div>

          {/* Toast Notification Container (no-print) */}
          {toastMessage && (
            <div
              className="no-print"
              mix={[
                css({
                  position: 'fixed',
                  bottom: '24px',
                  right: '24px',
                  padding: '10px 20px',
                  borderRadius: '12px',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: 'white',
                  boxShadow: '0 8px 24px -6px rgba(0,0,0,0.18)',
                  zIndex: 1000,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }),
                animateEntrance({ opacity: 0, transform: 'translateY(16px)', duration: 180 })
              ]}
              style={{
                background: toastType === 'success' ? 'var(--color-mint)' : toastType === 'warn' ? 'var(--color-accent-3)' : 'var(--color-accent-2)',
                color: toastType === 'success' ? 'var(--color-ink)' : 'white'
              }}
            >
              <span>{toastType === 'success' ? '✓' : toastType === 'warn' ? '⚠' : 'ℹ'}</span>
              {toastMessage}
            </div>
          )}
        </div>
      )
    }
  }
)

// ------------------------------------------------------------
// REUSABLE SUB-STYLES
// ------------------------------------------------------------
const accordionStyle = css({
  background: 'var(--color-paper)',
  border: '1.5px solid oklch(20% 0.012 250 / 0.05)',
  borderLeft: '4px solid var(--accent-color, var(--color-rule))',
  borderRadius: 'var(--radius-card)',
  overflow: 'hidden',
  boxShadow: '0 4px 12px -8px oklch(20% 0.012 250 / 0.06)'
})

const accordionHeaderStyle = css({
  width: '100%',
  padding: '14px 16px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  background: 'transparent',
  border: 'none',
  fontFamily: 'var(--font-body)',
  fontSize: 'var(--text-base)',
  fontWeight: '600',
  color: 'var(--color-ink)',
  cursor: 'pointer',
  textAlign: 'left',
  transition: 'background-color 150ms ease',
  '&:hover': {
    background: 'var(--color-paper-2)'
  }
})

const accordionBodyStyle = css({
  padding: '16px',
  borderTop: '1px solid oklch(20% 0.012 250 / 0.05)',
  background: 'var(--color-paper)',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px'
})

const nestedCardStyle = css({
  background: 'var(--color-paper-2)',
  border: '1px solid oklch(20% 0.012 250 / 0.04)',
  borderRadius: '12px',
  padding: '14px',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px'
})

const grid2Style = css({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '12px',
  '@media (max-width: 500px)': {
    gridTemplateColumns: '1fr'
  }
})

const inputWrapperStyle = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  '& label': {
    fontFamily: 'var(--font-body)',
    fontSize: '10px',
    fontWeight: '600',
    color: 'var(--color-ink-2)',
    textTransform: 'uppercase',
    letterSpacing: '0.04em'
  },
  '& input, & textarea, & select': {
    width: '100%',
    padding: '8px 12px',
    fontSize: '13px',
    fontFamily: 'var(--font-body)',
    color: 'var(--color-ink)',
    border: '1.5px solid var(--color-rule)',
    borderRadius: 'var(--radius-input)',
    background: 'var(--color-paper)',
    outline: 'none',
    transition: 'all 150ms ease',
    '&::placeholder': {
      color: 'var(--color-ink-2)',
      opacity: 0.5
    },
    '&:focus': {
      borderColor: 'var(--color-accent-2)',
      boxShadow: '0 0 0 3px oklch(66% 0.18 235 / 0.15)'
    }
  }
})

const cardControlStyle = css({
  width: '20px',
  height: '20px',
  borderRadius: '4px',
  border: '1px solid var(--color-rule)',
  background: 'var(--color-paper)',
  color: 'var(--color-ink-2)',
  fontSize: '8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  padding: 0,
  '&:hover:not([disabled])': {
    background: 'var(--color-paper-3)',
    color: 'var(--color-ink)'
  },
  '&[disabled]': {
    opacity: 0.4,
    cursor: 'not-allowed'
  }
})

const aiButtonStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  background: 'oklch(86% 0.18 95 / 0.2)',
  color: 'oklch(20% 0.012 250)',
  border: '1px solid var(--color-accent)',
  borderRadius: '8px',
  padding: '4px 10px',
  fontSize: '11px',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 150ms ease',
  '&:hover': {
    background: 'var(--color-accent)',
    transform: 'translateY(-1px)'
  },
  '&:active': {
    transform: 'translateY(1px)'
  }
})
