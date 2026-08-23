/* Hallmark · component: resume-uploader · genre: playful · theme: hum */
import { clientEntry, css, on, type Handle, type SerializableProps } from 'remix/ui'
import { animateEntrance, spring } from 'remix/ui/animation'

type UploadState = 'idle' | 'has-file' | 'analyzing' | 'success'

interface Star {
  id: number
  x: number
  y: number
}

export const ResumeUploader = clientEntry(
  import.meta.url,
  function ResumeUploader(handle: Handle<SerializableProps>) {
    let file: File | null = null
    let dragging = false
    let uploadState: UploadState = 'idle'
    let analyzeProgress = 0
    let matchScore = 0
    let currentStepText = 'Initializing analyzer...'
    let stars: Star[] = []
    let starIdCounter = 0

    const progressSteps = [
      'Reading file metadata & content...',
      'Decompressing text structure...',
      'Identifying applicant details & roles...',
      'Parsing career chronology...',
      'Cross-referencing core competencies...',
      'Running semantic ATS algorithms...',
      'Calculating ATS match index...',
      'Generating final report...'
    ]

    function startAnalysis() {
      if (!file) return
      uploadState = 'analyzing'
      analyzeProgress = 0
      currentStepText = progressSteps[0]
      handle.update()

      // Progress step timer
      let stepIndex = 0
      const stepInterval = setInterval(() => {
        stepIndex++
        if (stepIndex < progressSteps.length) {
          currentStepText = progressSteps[stepIndex]
          handle.update()
        }
      }, 350)

      // Overall progress timer
      const progressInterval = setInterval(() => {
        analyzeProgress += 5
        if (analyzeProgress >= 100) {
          clearInterval(progressInterval)
          clearInterval(stepInterval)
          triggerSuccess()
        }
        handle.update()
      }, 150)
    }

    function triggerSuccess() {
      uploadState = 'success'
      matchScore = 0
      handle.update()

      // Count up match score
      const targetScore = 92
      const counterInterval = setInterval(() => {
        matchScore += 2
        if (matchScore >= targetScore) {
          matchScore = targetScore
          clearInterval(counterInterval)
          burstStars()
        }
        handle.update()
      }, 25)
    }

    function burstStars() {
      // Create 12 starbursts around the score
      const numStars = 12
      const newStars: Star[] = []
      for (let i = 0; i < numStars; i++) {
        // distribute them in a circle
        const angle = (i * 2 * Math.PI) / numStars
        const distance = 40 + Math.random() * 30
        newStars.push({
          id: starIdCounter++,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance
        })
      }
      stars = newStars
      handle.update()

      // Clear stars after animation finishes
      setTimeout(() => {
        stars = []
        handle.update()
      }, 600)
    }

    function resetUploader() {
      file = null
      uploadState = 'idle'
      matchScore = 0
      analyzeProgress = 0
      stars = []
      handle.update()
    }

    return () => {
      return (
        <div
          id="upload-section"
          mix={css({
            width: '100%',
            maxWidth: '960px',
            marginInline: 'auto',
            paddingBlock: 'var(--space-2xl)',
            scrollMarginTop: '80px'
          })}
        >
          {/* Section Head: Single Column Vertical Stack */}
          <div
            mix={css({
              textAlign: 'center',
              marginBottom: 'var(--space-xl)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 'var(--space-xs)'
            })}
          >
            <div
              mix={css({
                fontFamily: 'var(--font-label)',
                fontSize: '11px',
                letterSpacing: '0.10em',
                textTransform: 'uppercase',
                color: 'var(--color-accent-3)',
                fontWeight: '600'
              })}
            >
              01 · Interactive Optimizer
            </div>
            <h2
              mix={css({
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-3xl)',
                fontWeight: '600',
                letterSpacing: '-0.025em',
                color: 'var(--color-ink)',
                margin: 0
              })}
            >
              Analyze Your Resume
            </h2>
            <p
              mix={css({
                fontFamily: 'var(--font-body)',
                fontSize: 'var(--text-base)',
                color: 'var(--color-ink-2)',
                maxWidth: '52ch',
                margin: 0,
                lineHeight: '1.5'
              })}
            >
              Drag your file below. We will parse it instantly and check its design, keyword depth, and match score.
            </p>
          </div>

          <div
            mix={[
              css({
                background: 'var(--color-paper-2)',
                borderRadius: 'var(--radius-card)',
                border: '1.5px solid oklch(20% 0.012 250 / 0.06)',
                padding: 'var(--space-xl)',
                boxShadow: '0 12px 32px -16px oklch(20% 0.012 250 / 0.08)',
                position: 'relative'
              }),
              animateEntrance({ opacity: 0, transform: 'translateY(16px)', duration: 300 })
            ]}
          >
            {/* Beta Stamp */}
            <div
              mix={css({
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: 'var(--color-accent-3)',
                color: 'var(--color-paper)',
                fontFamily: 'var(--font-label)',
                fontSize: '10px',
                fontWeight: '700',
                padding: '0.2rem 0.6rem',
                borderRadius: 'var(--radius-pill)',
                letterSpacing: '0.05em',
                boxShadow: '0 4px 10px oklch(68% 0.24 18 / 0.2)'
              })}
            >
              BETA VERSION
            </div>

            {uploadState === 'idle' && (
              <label
                mix={[
                  css({
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px dashed var(--color-accent-2)',
                    borderRadius: '16px',
                    padding: 'var(--space-2xl) var(--space-xl)',
                    background: dragging ? 'oklch(66% 0.18 235 / 0.06)' : 'var(--color-paper)',
                    cursor: 'pointer',
                    transition: 'all 200ms ease',
                    textAlign: 'center',
                    '&:hover': {
                      borderColor: 'var(--color-accent)',
                      background: 'oklch(86% 0.18 95 / 0.04)'
                    }
                  }),
                  on('dragover', (e) => {
                    e.preventDefault()
                    dragging = true
                    handle.update()
                  }),
                  on('dragleave', () => {
                    dragging = false
                    handle.update()
                  }),
                  on('drop', (e) => {
                    e.preventDefault()
                    dragging = false
                    let files = e.dataTransfer?.files
                    if (files && files.length > 0) {
                      file = files[0]
                      uploadState = 'has-file'
                    }
                    handle.update()
                  }),
                  on('change', (e) => {
                    let files = (e.target as HTMLInputElement).files
                    if (files && files.length > 0) {
                      file = files[0]
                      uploadState = 'has-file'
                    }
                    handle.update()
                  })
                ]}
              >
                <input type="file" accept=".pdf,.doc,.docx,.txt" style={{ display: 'none' }} />

                <div
                  mix={css({
                    width: '64px',
                    height: '64px',
                    borderRadius: 'var(--radius-pill)',
                    background: 'oklch(86% 0.18 95 / 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 'var(--space-md)',
                    color: 'var(--color-accent-deep)'
                  })}
                >
                  <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                </div>

                <div mix={css({ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', fontWeight: '600', color: 'var(--color-ink)', marginBottom: 'var(--space-xs)' })}>
                  Drag & drop your resume here
                </div>
                <div mix={css({ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--color-ink-2)', marginBottom: 'var(--space-md)' })}>
                  or click to browse your computer
                </div>
                <div mix={css({ display: 'inline-flex', gap: '0.4rem', fontSize: '11px', color: 'var(--color-ink-2)', opacity: '0.8', background: 'var(--color-paper-2)', padding: '4px 12px', borderRadius: 'var(--radius-pill)', fontFamily: 'var(--font-label)' })}>
                  PDF, DOCX, DOC OR TXT UP TO 8MB
                </div>
              </label>
            )}

            {uploadState === 'has-file' && file && (
              <div
                mix={[
                  css({
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'var(--color-paper)',
                    borderRadius: '16px',
                    padding: 'var(--space-2xl) var(--space-xl)',
                    textAlign: 'center'
                  }),
                  animateEntrance({ opacity: 0, transform: 'scale(0.98)', ...spring('smooth') })
                ]}
              >
                <div
                  mix={css({
                    width: '64px',
                    height: '64px',
                    borderRadius: '16px',
                    background: 'oklch(66% 0.18 235 / 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 'var(--space-md)',
                    color: 'var(--color-accent-2)'
                  })}
                >
                  <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                </div>

                <div mix={css({ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', fontWeight: '600', color: 'var(--color-ink)', marginBottom: 'var(--space-xs)', overflowWrap: 'anywhere', maxWidth: '100%' })}>
                  {file.name}
                </div>
                <div mix={css({ fontFamily: 'var(--font-label)', fontSize: 'var(--text-xs)', color: 'var(--color-ink-2)', marginBottom: 'var(--space-xl)' })}>
                  {(file.size / 1024).toFixed(1)} KB · READY TO ANALYZE
                </div>

                <div mix={css({ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap', justifyContent: 'center' })}>
                  <button
                    type="button"
                    mix={[
                      css({
                        background: 'var(--color-paper-2)',
                        border: '1.5px solid var(--color-rule)',
                        color: 'var(--color-ink)',
                        boxShadow: 'none',
                        '&:hover': {
                          background: 'var(--color-paper-3)',
                          transform: 'translateY(-1px)',
                          boxShadow: 'none'
                        },
                        '&:active': {
                          transform: 'translateY(1px)'
                        }
                      }),
                      on('click', resetUploader)
                    ]}
                    className="btn"
                  >
                    Choose Different File
                  </button>
                  <button
                    type="button"
                    mix={[
                      css({
                        background: 'var(--color-accent)',
                        color: 'var(--color-ink)',
                        borderColor: 'var(--color-accent-deep)'
                      }),
                      on('click', startAnalysis)
                    ]}
                    className="btn"
                  >
                    Analyze Resume →
                  </button>
                </div>
              </div>
            )}

            {uploadState === 'analyzing' && (
              <div
                mix={css({
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--color-paper)',
                  borderRadius: '16px',
                  padding: 'var(--space-2xl) var(--space-xl)',
                  textAlign: 'center'
                })}
              >
                {/* Circular Loader */}
                <div
                  mix={css({
                    position: 'relative',
                    width: '90px',
                    height: '90px',
                    marginBottom: 'var(--space-lg)'
                  })}
                >
                  <svg viewBox="0 0 36 36" width="90" height="90">
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="oklch(20% 0.012 250 / 0.05)"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="var(--color-accent-2)"
                      strokeWidth="2.5"
                      strokeDasharray={`${analyzeProgress}, 100`}
                      strokeLinecap="round"
                      style={{ transition: 'stroke-dasharray 150ms ease' }}
                    />
                  </svg>
                  <div
                    mix={css({
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: 'var(--font-label)',
                      fontSize: 'var(--text-sm)',
                      fontWeight: '600',
                      color: 'var(--color-ink)'
                    })}
                  >
                    {analyzeProgress}%
                  </div>
                </div>

                <div
                  mix={css({
                    fontFamily: 'var(--font-label)',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-accent-2)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    fontWeight: '600',
                    marginBottom: 'var(--space-xs)'
                  })}
                >
                  Running AI Diagnostics
                </div>
                <div
                  mix={css({
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-md)',
                    color: 'var(--color-ink)',
                    fontWeight: '500',
                    height: '24px',
                    transition: 'all 200ms ease'
                  })}
                >
                  {currentStepText}
                </div>
              </div>
            )}

            {uploadState === 'success' && (
              <div
                mix={[
                  css({
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-xl)'
                  }),
                  animateEntrance({ opacity: 0, transform: 'translateY(16px)', duration: 400 })
                ]}
              >
                {/* Result Top Panel */}
                <div
                  mix={css({
                    display: 'flex',
                    flexDirection: 'row',
                    gap: 'var(--space-xl)',
                    alignItems: 'center',
                    background: 'var(--color-paper)',
                    padding: 'var(--space-lg)',
                    borderRadius: '16px',
                    border: '1px solid oklch(20% 0.012 250 / 0.04)',
                    '@media (max-width: 680px)': {
                      flexDirection: 'column',
                      textAlign: 'center'
                    }
                  })}
                >
                  {/* Circular Score Badge with Starburst */}
                  <div
                    mix={css({
                      position: 'relative',
                      width: '120px',
                      height: '120px',
                      flexShrink: 0
                    })}
                  >
                    {/* Starburst Elements */}
                    {stars.map((star) => (
                      <div
                        key={star.id}
                        className="star-burst"
                        style={{
                          left: `calc(50% - 16px + ${star.x}px)`,
                          top: `calc(50% - 16px + ${star.y}px)`
                        }}
                      />
                    ))}

                    <div
                      mix={css({
                        width: '120px',
                        height: '120px',
                        borderRadius: 'var(--radius-pill)',
                        background: 'oklch(86% 0.18 95 / 0.15)',
                        border: '3px solid var(--color-accent)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: matchScore === 92 ? '0 0 20px oklch(86% 0.18 95 / 0.6)' : 'none',
                        transform: matchScore === 92 ? 'scale(1.06)' : 'scale(1)',
                        transition: 'transform 250ms var(--ease-spring), box-shadow 250ms ease'
                      })}
                    >
                      <div
                        mix={css({
                          fontFamily: 'var(--font-label)',
                          fontSize: 'var(--text-3xl)',
                          fontWeight: '700',
                          lineHeight: '1',
                          color: 'var(--color-ink)',
                          fontVariantNumeric: 'tabular-nums'
                        })}
                      >
                        {matchScore}%
                      </div>
                      <div
                        mix={css({
                          fontFamily: 'var(--font-label)',
                          fontSize: '9px',
                          letterSpacing: '0.08em',
                          color: 'var(--color-ink-2)',
                          textTransform: 'uppercase',
                          fontWeight: '600',
                          marginTop: '4px'
                        })}
                      >
                        ATS MATCH
                      </div>
                    </div>
                  </div>

                  {/* Score Description */}
                  <div mix={css({ flex: 1 })}>
                    <div
                      mix={css({
                        display: 'inline-block',
                        background: 'var(--color-mint)',
                        color: 'var(--color-ink)',
                        fontFamily: 'var(--font-label)',
                        fontSize: '10px',
                        fontWeight: '600',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-pill)',
                        marginBottom: '8px'
                      })}
                    >
                      EXCELLENT COMPATIBILITY
                    </div>
                    <h3
                      mix={css({
                        fontFamily: 'var(--font-display)',
                        fontSize: 'var(--text-lg)',
                        fontWeight: '600',
                        margin: 0,
                        color: 'var(--color-ink)',
                        marginBottom: '4px'
                      })}
                    >
                      Outstanding Resume Foundation!
                    </h3>
                    <p
                      mix={css({
                        fontFamily: 'var(--font-body)',
                        fontSize: 'var(--text-sm)',
                        color: 'var(--color-ink-2)',
                        margin: 0,
                        lineHeight: '1.4'
                      })}
                    >
                      Your resume matches 92% of general applicant tracking requirements. We identified a few key areas where you can optimize formatting and keyword density to hit a perfect 100%.
                    </p>
                  </div>

                  <button
                    type="button"
                    mix={[
                      css({
                        background: 'var(--color-paper-2)',
                        color: 'var(--color-ink)',
                        border: '1.5px solid var(--color-rule)',
                        boxShadow: 'none',
                        '&:hover': {
                          background: 'var(--color-paper-3)',
                          transform: 'translateY(-1px)',
                          boxShadow: 'none'
                        },
                        '&:active': {
                          transform: 'translateY(1px)'
                        }
                      }),
                      on('click', resetUploader)
                    ]}
                    className="btn"
                  >
                    Scan Another
                  </button>
                </div>

                {/* Asymmetric Detailed Review Cards (Signature Move #3 Color-Shift Card Grid) */}
                <div
                  mix={css({
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 'var(--space-md)',
                    '@media (max-width: 800px)': {
                      gridTemplateColumns: '1fr'
                    }
                  })}
                >
                  {/* Left Card: Top ATS Keywords (Pear Accent) */}
                  <div
                    className="color-card"
                    style={{
                      '--card-bg': 'oklch(86% 0.18 95 / 0.05)',
                      '--card-border': 'oklch(86% 0.18 95 / 0.15)',
                      '--card-bg-hover': 'oklch(86% 0.18 95 / 0.12)',
                      '--card-border-hover': 'oklch(76% 0.20 95 / 0.4)'
                    } as any}
                  >
                    <div mix={css({ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 'var(--space-sm)' })}>
                      <div mix={css({ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-accent)' })} />
                      <h4 mix={css({ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', fontWeight: '600', margin: 0 })}>Matched Competencies</h4>
                    </div>
                    <p mix={css({ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--color-ink-2)', margin: '0 0 var(--space-md) 0' })}>
                      Strong keyword matches found for senior development roles.
                    </p>
                    <div mix={css({ display: 'flex', flexDirection: 'column', gap: '8px' })}>
                      {['React & Frontend Architecture', 'TypeScript development', 'RESTful API Integration', 'State Management (Redux/Zustand)'].map((kw) => (
                        <div key={kw} mix={css({ display: 'flex', alignItems: 'center', gap: '8px', fontSize: 'var(--text-sm)', fontFamily: 'var(--font-body)', color: 'var(--color-ink)' })}>
                          <span mix={css({ color: 'var(--color-mint)', fontWeight: 'bold' })}>✓</span>
                          {kw}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Card: Keyword Gaps (Coral Pop Accent) */}
                  <div
                    className="color-card"
                    style={{
                      '--card-bg': 'oklch(68% 0.24 18 / 0.05)',
                      '--card-border': 'oklch(68% 0.24 18 / 0.15)',
                      '--card-bg-hover': 'oklch(68% 0.24 18 / 0.12)',
                      '--card-border-hover': 'oklch(68% 0.24 18 / 0.4)'
                    } as any}
                  >
                    <div mix={css({ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 'var(--space-sm)' })}>
                      <div mix={css({ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-accent-3)' })} />
                      <h4 mix={css({ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', fontWeight: '600', margin: 0 })}>Identified Gaps</h4>
                    </div>
                    <p mix={css({ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--color-ink-2)', margin: '0 0 var(--space-md) 0' })}>
                      Add these industry terms to align closer with modern recruiter searches:
                    </p>
                    <div mix={css({ display: 'flex', flexDirection: 'column', gap: '8px' })}>
                      {['System Design & Architecture', 'CI/CD Pipelines (GitHub Actions)', 'Kubernetes / Containerization'].map((gap) => (
                        <div key={gap} mix={css({ display: 'flex', alignItems: 'center', gap: '8px', fontSize: 'var(--text-sm)', fontFamily: 'var(--font-body)', color: 'var(--color-ink)' })}>
                          <span mix={css({ color: 'var(--color-accent-3)', fontWeight: 'bold' })}>⚠</span>
                          {gap}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Full Width Formatting Card (Sky-cyan Accent) */}
                  <div
                    className="color-card"
                    style={{
                      gridColumn: '1 / -1',
                      '--card-bg': 'oklch(66% 0.18 235 / 0.05)',
                      '--card-border': 'oklch(66% 0.18 235 / 0.15)',
                      '--card-bg-hover': 'oklch(66% 0.18 235 / 0.12)',
                      '--card-border-hover': 'oklch(66% 0.18 235 / 0.4)',
                      '@media (max-width: 800px)': {
                        gridColumn: 'auto'
                      }
                    } as any}
                  >
                    <div mix={css({ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 'var(--space-sm)' })}>
                      <div mix={css({ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-accent-2)' })} />
                      <h4 mix={css({ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', fontWeight: '600', margin: 0 })}>Design & Format Audits</h4>
                    </div>
                    <p mix={css({ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--color-ink-2)', margin: '0 0 var(--space-sm) 0' })}>
                      Our visual analyzer scanned your page metrics and hierarchy:
                    </p>
                    <ul mix={css({ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--color-ink)', paddingLeft: '20px', margin: 0, '& li': { marginBottom: '6px' } })}>
                      <li><strong>Marginal Spacing:</strong> Your left/right margins are 0.8 inches. Modern ATS parser systems scan best at 1.0 inch. We recommend expanding the gutters.</li>
                      <li><strong>Typography:</strong> Plus Jakarta Sans is a friendly, rounded-sans typography with closed apertures. It is highly readable for human eyes and parsed cleanly by digital crawlers.</li>
                      <li><strong>Structure:</strong> The single-column chronological layout matches professional standards. Avoid table-based nested blocks.</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )
    }
  }
)
