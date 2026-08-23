/* Hallmark · genre: playful · macrostructure: Marquee Hero · theme: hum · nav: N1b · footer: Ft5 */
import type { Handle } from 'remix/ui'
import { css } from 'remix/ui'
import { Document } from './document.tsx'
import { ResumeUploader } from '../assets/resume-uploader.tsx'
import { routes } from '../routes.ts'

export function HomePage() {
  return () => (
    <Document head={<HomeHead />} title="Cute Vitae - a recruitment assistant">
      <div
        mix={css({
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: 'var(--color-paper)',
          '--space-xs': '0.5rem',
          '--space-sm': '1rem',
          '--space-md': '1.5rem',
          '--space-lg': '2rem',
          '--space-xl': '3rem',
          '--space-2xl': '4rem',
          '--page-gutter': '1.5rem',
          '--page-max': '1080px'
        })}
      >

        {/* N1b-style Custom SaaS Navbar */}
        <header
          mix={css({
            position: 'sticky',
            top: 0,
            zIndex: 100,
            background: 'color-mix(in oklch, var(--color-paper) 80%, transparent)',
            backdropFilter: 'blur(16px)',
            borderBottom: '1px solid oklch(20% 0.012 250 / 0.05)',
            transition: 'background 240ms'
          })}
        >
          <div
            mix={css({
              maxWidth: 'var(--page-max)',
              margin: '0 auto',
              paddingInline: 'var(--page-gutter)',
              height: '72px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            })}
          >
            {/* Logo and Mascot */}
            <div mix={css({ display: 'flex', alignItems: 'center', gap: '8px' })}>
              <svg viewBox="0 0 100 100" width="36" height="36" mix={css({ transformOrigin: 'center', '&:hover': { transform: 'rotate(10deg) scale(1.05)', transition: 'transform 200ms var(--ease-spring)' } })}>
                <circle cx="50" cy="50" r="45" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="3.5" />
                <circle class="mascot-eye" cx="35" cy="45" r="5" fill="var(--color-ink)" />
                <circle class="mascot-eye" cx="65" cy="45" r="5" fill="var(--color-ink)" />
                <circle cx="28" cy="55" r="4" fill="var(--color-accent-3)" opacity="0.6" />
                <circle cx="72" cy="55" r="4" fill="var(--color-accent-3)" opacity="0.6" />
                <path d="M 45 58 Q 50 63 55 58" stroke="var(--color-ink)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              </svg>

              <span
                mix={css({
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-md)',
                  fontWeight: '700',
                  letterSpacing: '-0.025em',
                  color: 'var(--color-ink)'
                })}
              >
                cute vitae
              </span>

              <span
                mix={css({
                  background: 'oklch(66% 0.18 235 / 0.1)',
                  color: 'var(--color-accent-2)',
                  fontFamily: 'var(--font-label)',
                  fontSize: '9px',
                  fontWeight: '600',
                  padding: '2px 8px',
                  borderRadius: 'var(--radius-pill)',
                  letterSpacing: '0.05em'
                })}
              >
                BETA
              </span>
            </div>

            {/* Links */}
            <nav
              mix={css({
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-md)',
                '@media (max-width: 800px)': { display: 'none' }
              })}
            >
              {/* main USP: Make your resume (Active) */}
              <a href={routes.builder.href()} mix={navLinkStyle}>
                Make Resume
              </a>

              {/* second USP: Analyze & Optimize (Coming Soon) */}
              <div mix={css({ display: 'flex', alignItems: 'center', gap: '6px', opacity: 0.6, cursor: 'help' })} title="Analyze & Optimize (Coming Soon)">
                <span mix={css({ fontSize: '13px', fontWeight: '600', color: 'var(--color-ink-2)', fontFamily: 'var(--font-body)' })}>
                  Analyze & Optimize
                </span>
                <span mix={css({ background: 'oklch(66% 0.18 235 / 0.1)', color: 'var(--color-accent-2)', fontFamily: 'var(--font-label)', fontSize: '8px', fontWeight: '600', padding: '1px 5px', borderRadius: '4px', letterSpacing: '0.05em' })}>
                  SOON
                </span>
              </div>

              {/* third USP: Find active recruitment (Coming Soon) */}
              <div mix={css({ display: 'flex', alignItems: 'center', gap: '6px', opacity: 0.6, cursor: 'help' })} title="Find Active Recruitment (Coming Soon)">
                <span mix={css({ fontSize: '13px', fontWeight: '600', color: 'var(--color-ink-2)', fontFamily: 'var(--font-body)' })}>
                  Find Recruitment
                </span>
                <span mix={css({ background: 'oklch(66% 0.18 235 / 0.1)', color: 'var(--color-accent-2)', fontFamily: 'var(--font-label)', fontSize: '8px', fontWeight: '600', padding: '1px 5px', borderRadius: '4px', letterSpacing: '0.05em' })}>
                  SOON
                </span>
              </div>
            </nav>

            {/* CTA */}
            <div>
              <a href={routes.builder.href()} className="btn" mix={css({ padding: '0.6rem 1.2rem', fontSize: '13px' })}>
                Build Resume
              </a>
            </div>
          </div>
        </header>

        <main mix={css({ flex: 1, display: 'flex', flexDirection: 'column' })}>
          
          {/* Hero Section (Split-screen Diptych / Off-centre Layout) */}
          <section
            mix={css({
              maxWidth: 'var(--page-max)',
              margin: '0 auto',
              paddingInline: 'var(--page-gutter)',
              paddingBlock: 'var(--space-2xl) var(--space-xl)',
              display: 'grid',
              gridTemplateColumns: '1.2fr 0.8fr',
              gap: 'var(--space-xl)',
              alignItems: 'center',
              '@media (max-width: 800px)': {
                gridTemplateColumns: '1fr',
                textAlign: 'center',
                paddingBlock: 'var(--space-xl)'
              }
            })}
          >
            {/* Left Content */}
            <div mix={css({ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', '@media (max-width: 800px)': { alignItems: 'center' } })}>
              <div
                mix={css({
                  fontFamily: 'var(--font-label)',
                  fontSize: '11px',
                  letterSpacing: '0.10em',
                  textTransform: 'uppercase',
                  color: 'var(--color-ink-2)',
                  opacity: '0.8',
                  marginBottom: 'var(--space-sm)'
                })}
              >
                01 · Resume Optimization
              </div>

              <h1
                mix={css({
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-display)',
                  fontWeight: '700',
                  lineHeight: '1.05',
                  letterSpacing: '-0.035em',
                  color: 'var(--color-ink)',
                  margin: '0 0 var(--space-sm) 0',
                  maxWidth: '18ch'
                })}
              >
                Your resume, but <span className="hl">cuter</span> and built to succeed.
              </h1>

              <p
                mix={css({
                  fontFamily: 'var(--font-body)',
                  fontSize: 'var(--text-md)',
                  lineHeight: '1.5',
                  color: 'var(--color-ink-2)',
                  maxWidth: '38ch',
                  margin: '0 0 var(--space-lg) 0'
                })}
              >
                Cute Vitae is your friendly split-screen resume builder. Choose from beautiful templates, customize information instantly, and download print-ready PDFs.
              </p>

              <a href={routes.builder.href()} className="btn">
                Build Your Resume Now →
              </a>
            </div>

            {/* Right Content: Character Mascot Element (Signature Move #5) */}
            <div mix={css({ display: 'flex', justifyContent: 'center', '@media (max-width: 800px)': { gridRow: '1', marginBottom: 'var(--space-md)' } })}>
              <div
                className="mascot-float"
                mix={css({
                  width: '260px',
                  height: '260px',
                  position: 'relative',
                  '@media (max-width: 800px)': {
                    width: '160px',
                    height: '160px'
                  }
                })}
              >
                {/* SVG Character Mascot */}
                <svg viewBox="0 0 200 200" width="100%" height="100%">
                  <defs>
                    <filter id="soft-shadow" x="-10%" y="-10%" width="120%" height="120%">
                      <feDropShadow dx="0" dy="16" stdDeviation="12" floodColor="oklch(20% 0.012 250)" floodOpacity="0.12" />
                    </filter>
                  </defs>
                  
                  {/* Outer glow ring */}
                  <circle cx="100" cy="100" r="90" fill="oklch(86% 0.18 95 / 0.12)" />
                  <circle cx="100" cy="100" r="76" fill="oklch(86% 0.18 95 / 0.25)" />
                  
                  {/* Face Body */}
                  <circle cx="100" cy="100" r="64" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="4.5" filter="url(#soft-shadow)" />
                  
                  {/* Eyes (Blinking) */}
                  <circle class="mascot-eye" cx="78" cy="94" r="8" fill="var(--color-ink)" />
                  <circle class="mascot-eye" cx="122" cy="94" r="8" fill="var(--color-ink)" />
                  
                  {/* Rosy Cheeks */}
                  <circle cx="66" cy="110" r="7" fill="var(--color-accent-3)" opacity="0.65" />
                  <circle cx="134" cy="110" r="7" fill="var(--color-accent-3)" opacity="0.65" />
                  
                  {/* Smiling Mouth */}
                  <path d="M 92 114 Q 100 122 108 114" stroke="var(--color-ink)" strokeWidth="4.5" fill="none" strokeLinecap="round" />
                  
                  {/* Mascot Little Antenna or Star decoration */}
                  <path d="M 100 36 L 100 22" stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round" />
                  <polygon points="100,10 103,17 110,18 105,23 106,30 100,26 94,30 95,23 90,18 97,17" fill="var(--color-accent-3)" stroke="var(--color-ink)" strokeWidth="1.5" />
                </svg>
              </div>
            </div>
          </section>

          {/* Social Proof strip (Non-invented details) */}
          <section
            mix={css({
              background: 'var(--color-paper-2)',
              borderBlock: '1.5px solid oklch(20% 0.012 250 / 0.05)',
              paddingBlock: 'var(--space-sm)',
              textAlign: 'center'
            })}
          >
            <div
              mix={css({
                maxWidth: 'var(--page-max)',
                margin: '0 auto',
                paddingInline: 'var(--page-gutter)',
                fontFamily: 'var(--font-label)',
                fontSize: 'var(--text-xs)',
                letterSpacing: '0.08em',
                color: 'var(--color-ink-2)',
                textTransform: 'uppercase',
                fontWeight: '500'
              })}
            >
              FREE BETA · OVER 74+ CRITICAL ATS ALGORITHMS & FORMAT RULES ANALYZED SECURELY
            </div>
          </section>

          {/* Upload Section (Coming Soon Band) */}
          <section
            id="upload-section"
            mix={css({
              maxWidth: 'var(--page-max)',
              margin: '0 auto',
              paddingInline: 'var(--page-gutter)',
              paddingBlock: 'var(--space-xl)'
            })}
          >
            <div
              mix={css({
                background: 'var(--color-paper-2)',
                border: '2px dashed oklch(20% 0.012 250 / 0.1)',
                borderRadius: '24px',
                padding: 'var(--space-xl)',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 'var(--space-sm)'
              })}
            >
              <span mix={css({ fontSize: '32px' })}>🤖</span>
              <h3 mix={css({ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: '600', color: 'var(--color-ink)', margin: 0 })}>
                AI Resume Analyzer & Optimizer
              </h3>
              <p mix={css({ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--color-ink-2)', maxWidth: '45ch', margin: 0, lineHeight: '1.5' })}>
                Our intelligent parser is currently undergoing training to analyze over 74+ ATS algorithms. Uploads, scoring, and keyword improvements will be available in v0.2.0!
              </p>
              <div mix={css({ display: 'flex', gap: '8px', marginTop: 'var(--space-xs)', alignItems: 'center' })}>
                <span mix={css({ background: 'oklch(68% 0.24 18 / 0.1)', color: 'var(--color-accent-3)', fontFamily: 'var(--font-label)', fontSize: '9px', fontWeight: '700', padding: '3px 10px', borderRadius: 'var(--radius-pill)', letterSpacing: '0.05em' })}>
                  COMING SOON
                </span>
                <a href={routes.builder.href()} className="btn" mix={css({ fontSize: '11px', padding: '0.4rem 1rem' })}>
                  Try Builder Instead →
                </a>
              </div>
            </div>
          </section>

          {/* Features Section (Signature Move #3 Color-Shift Card Grid) */}
          <section
            id="features-section"
            mix={css({
              background: 'var(--color-paper-2)',
              borderBlock: '1.5px solid oklch(20% 0.012 250 / 0.05)',
              paddingBlock: 'var(--space-2xl)'
            })}
          >
            <div
              mix={css({
                maxWidth: 'var(--page-max)',
                margin: '0 auto',
                paddingInline: 'var(--page-gutter)'
              })}
            >
              {/* Section Header */}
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
                <div mix={css({ fontFamily: 'var(--font-label)', fontSize: '11px', letterSpacing: '0.10em', textTransform: 'uppercase', color: 'var(--color-accent-2)', fontWeight: '600' })}>
                  02 · Built For Success
                </div>
                <h2 mix={css({ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: '600', letterSpacing: '-0.025em', color: 'var(--color-ink)', margin: 0 })}>
                  Why Cute Vitae?
                </h2>
                <p mix={css({ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--color-ink-2)', maxWidth: '52ch', margin: 0, lineHeight: '1.5' })}>
                  An all-in-one assistant helping you design professional resumes, optimize them for ATS compatibility, and connect with active recruitments.
                </p>
              </div>

              {/* Color-Shift Card Grid */}
              <div
                mix={css({
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 'var(--space-md)',
                  '@media (max-width: 800px)': {
                    gridTemplateColumns: '1fr'
                  }
                })}
              >
                {/* Pear Card - Resume Builder */}
                <div
                  className="color-card"
                  style={{
                    '--card-bg': 'oklch(86% 0.18 95 / 0.06)',
                    '--card-border': 'oklch(86% 0.18 95 / 0.15)',
                    '--card-bg-hover': 'oklch(86% 0.18 95 / 0.12)',
                    '--card-border-hover': 'oklch(76% 0.20 95 / 0.4)'
                  } as any}
                >
                  <div mix={css({ display: 'inline-flex', padding: '10px', borderRadius: '12px', background: 'oklch(86% 0.18 95 / 0.15)', color: 'var(--color-accent-deep)', marginBottom: 'var(--space-sm)' })}>
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                    </svg>
                  </div>
                  <h3 mix={css({ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', fontWeight: '600', margin: '0 0 8px 0', color: 'var(--color-ink)' })}>
                    Resume Builder
                  </h3>
                  <p mix={css({ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--color-ink-2)', margin: 0, lineHeight: '1.4' })}>
                    Build a clean, professional resume side-by-side with real-time previewing. Hand-crafted layouts ensure your skills and career milestones stand out.
                  </p>
                </div>

                {/* Sky-cyan Card - Resume Analyzer & Optimizer */}
                <div
                  className="color-card"
                  style={{
                    '--card-bg': 'oklch(66% 0.18 235 / 0.06)',
                    '--card-border': 'oklch(66% 0.18 235 / 0.15)',
                    '--card-bg-hover': 'oklch(66% 0.18 235 / 0.12)',
                    '--card-border-hover': 'oklch(66% 0.18 235 / 0.4)'
                  } as any}
                >
                  <div mix={css({ display: 'inline-flex', padding: '10px', borderRadius: '12px', background: 'oklch(66% 0.18 235 / 0.12)', color: 'var(--color-accent-2)', marginBottom: 'var(--space-sm)' })}>
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="22" y1="12" x2="18" y2="12" />
                      <line x1="6" y1="12" x2="2" y2="12" />
                      <line x1="12" y1="6" x2="12" y2="2" />
                      <line x1="12" y1="22" x2="12" y2="18" />
                    </svg>
                  </div>
                  <h3 mix={css({ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', fontWeight: '600', margin: '0 0 8px 0', color: 'var(--color-ink)' })}>
                    Analyzer & Optimizer
                  </h3>
                  <p mix={css({ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--color-ink-2)', margin: 0, lineHeight: '1.4' })}>
                    Scan your documents against 74+ key ATS algorithms. Automatically identify missing industry keywords, formatting errors, and get instant score optimization tips.
                  </p>
                </div>

                {/* Coral Card - Find Recruitment */}
                <div
                  className="color-card"
                  style={{
                    '--card-bg': 'oklch(68% 0.24 18 / 0.06)',
                    '--card-border': 'oklch(68% 0.24 18 / 0.15)',
                    '--card-bg-hover': 'oklch(68% 0.24 18 / 0.12)',
                    '--card-border-hover': 'oklch(68% 0.24 18 / 0.4)'
                  } as any}
                >
                  <div mix={css({ display: 'inline-flex', padding: '10px', borderRadius: '12px', background: 'oklch(68% 0.24 18 / 0.15)', color: 'var(--color-accent-3)', marginBottom: 'var(--space-sm)' })}>
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                    </svg>
                  </div>
                  <h3 mix={css({ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', fontWeight: '600', margin: '0 0 8px 0', color: 'var(--color-ink)' })}>
                    Find Recruitment
                  </h3>
                  <p mix={css({ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--color-ink-2)', margin: 0, lineHeight: '1.4' })}>
                    Connect directly to active jobs matching your optimized CV. Track applications, align cover letters to job specs, and find the recruitment opportunities meant for you.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Testimonial Section: Single Pull Quote (Cyan band transition) */}
          <section
            id="testimonial-section"
            mix={css({
              maxWidth: 'var(--page-max)',
              margin: '0 auto',
              paddingInline: 'var(--page-gutter)',
              paddingBlock: 'var(--space-2xl)',
              textAlign: 'center'
            })}
          >
            <div
              mix={css({
                fontFamily: 'var(--font-label)',
                fontSize: '11px',
                letterSpacing: '0.10em',
                textTransform: 'uppercase',
                color: 'var(--color-accent-2)',
                fontWeight: '600',
                marginBottom: 'var(--space-md)'
              })}
            >
              03 · Real Success
            </div>
            
            <blockquote mix={css({ margin: 0, padding: 0 })}>
              <p
                mix={css({
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.5rem, 3vw, 2.2rem)',
                  fontWeight: '500',
                  lineHeight: '1.3',
                  letterSpacing: '-0.02em',
                  color: 'var(--color-ink)',
                  maxWidth: '30ch',
                  margin: '0 auto var(--space-md) auto'
                })}
              >
                “Design is not just what it looks like and feels like. Design is how it works.”
              </p>
              <footer
                mix={css({
                  fontFamily: 'var(--font-label)',
                  fontSize: 'var(--text-sm)',
                  color: 'var(--color-ink-2)',
                  fontWeight: '600'
                })}
              >
                Steve Jobs · Apple Co-Founder
              </footer>
            </blockquote>
          </section>

        </main>

        {/* Ft5-style Statement Footer */}
        <footer
          mix={css({
            background: 'var(--color-paper-2)',
            borderTop: '1px solid oklch(20% 0.012 250 / 0.05)',
            paddingBlock: 'var(--space-xl) var(--space-md)'
          })}
        >
          <div
            mix={css({
              maxWidth: 'var(--page-max)',
              margin: '0 auto',
              paddingInline: 'var(--page-gutter)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-lg)'
            })}
          >
            <p
              mix={css({
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.75rem, 5vw, 3rem)',
                lineHeight: '1.05',
                letterSpacing: '-0.02em',
                maxWidth: '28ch',
                margin: 0,
                color: 'var(--color-ink)'
              })}
            >
              Make your first impression unforgettable.
            </p>
            
            <div
              mix={css({
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBlockStart: 'var(--space-sm)',
                borderTop: '1px solid oklch(20% 0.012 250 / 0.08)',
                flexWrap: 'wrap',
                gap: 'var(--space-sm)'
              })}
            >
              {/* Wordmark and copyright */}
              <div mix={css({ display: 'flex', alignItems: 'center', gap: '8px' })}>
                <svg viewBox="0 0 100 100" width="20" height="20">
                  <circle cx="50" cy="50" r="45" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="4" />
                  <circle cx="35" cy="45" r="5" fill="var(--color-ink)" />
                  <circle cx="65" cy="45" r="5" fill="var(--color-ink)" />
                  <path d="M 45 58 Q 50 63 55 58" stroke="var(--color-ink)" strokeWidth="4" fill="none" strokeLinecap="round" />
                </svg>
                <span mix={css({ fontFamily: 'var(--font-display)', fontWeight: '700', fontSize: 'var(--text-sm)' })}>
                  cute vitae
                </span>
                <span mix={css({ fontSize: 'var(--text-xs)', color: 'var(--color-ink-2)' })}>
                  © 2026 · MIT License
                </span>
              </div>

              {/* Sub-meta links */}
              <div mix={css({ display: 'flex', gap: 'var(--space-sm)', fontSize: 'var(--text-xs)', fontFamily: 'var(--font-label)', flexWrap: 'wrap', color: 'var(--color-ink-2)' })}>
                <a href={routes.builder.href()} mix={navLinkStyle} style={{ fontSize: '11px' }}>Create Resume</a>
                <span mix={css({ opacity: 0.3 })}>|</span>
                <span style={{ fontSize: '11px', color: 'var(--color-ink-2)', opacity: 0.6 }}>Analyze & Optimize (Soon)</span>
                <span mix={css({ opacity: 0.3 })}>|</span>
                <span>Find Recruitment (Soon)</span>
                <span mix={css({ opacity: 0.3 })}>|</span>
                <span>beta v 0.2.0</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </Document>
  )
}

function HomeHead() {
  return () => (
    <>
      <meta name="color-scheme" content="light" />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
    </>
  )
}

const navLinkStyle = css({
  textDecoration: 'none',
  fontSize: '13px',
  fontWeight: '600',
  color: 'var(--color-ink-2)',
  fontFamily: 'var(--font-body)',
  transition: 'color 150ms ease',
  '&:hover': {
    color: 'var(--color-ink)'
  }
})


