import {
  ArrowRight,
  ArrowUpRight,
  LockKeyhole,
  Download,
  UserRoundCheck,
  Upload,
  Star,
} from 'lucide-react'
import { Brand } from '../ui/Brand'
import { Paper, example } from '../templates/Paper'
export function Home() {
  return (
    <div className="home">
      <header className="wrap">
        <Brand />
        <nav>
          <a href="/builder?view=templates">Templates</a>
          <a href="#how">How it works</a>
          <a href="#privacy">Privacy</a>
        </nav>
        <a className="primary" href="/builder">
          Create résumé <ArrowUpRight />
        </a>
      </header>
      <main>
        <section className="hero wrap">
          <div className="pitch">
            <span className="kicker">
              <span>✳</span> Free résumé builder
            </span>
            <h1>
              Your résumé,
              <br />
              <em>
                your way.
                <svg viewBox="0 0 360 24" preserveAspectRatio="none" aria-hidden="true">
                  <path
                    d="M6 19Q153 -2 354 10"
                    fill="none"
                    stroke="#ffcd2e"
                    strokeWidth="11"
                    strokeLinecap="round"
                  />
                </svg>
              </em>
            </h1>
            <p>
              Bring your story to life with a beautiful résumé.
              <br /> No sign-up, no watermarks, just a free PDF.
            </p>
            <div className="actions">
              <a className="primary big" href="/builder">
                Start creating <ArrowRight />
              </a>
              <a className="textLink" href="/builder?view=import">
                <Upload /> Import résumé
              </a>
            </div>
          </div>
          <div className="art" aria-hidden="true">
            <div className="stack">
              <Paper links={false} doc={example} />
              <img src="/favicon.svg" alt="" />
              <span className="sticker">✓　PDF ready</span>
              <Star className="star" />
            </div>
          </div>
        </section>
        <div className="benefits wrap">
          <span>
            <UserRoundCheck />
            No account needed
          </span>
          <span>
            <LockKeyhole />
            Saved on your device
          </span>
          <span>
            <Download />
            Free PDF export
          </span>
        </div>
        <section className="wrap explain" id="how">
          <h2>From first draft to PDF</h2>
          <div className="cards">
            {[
              [
                '01',
                'Start your way',
                'Pick a template, start fresh or import a PDF with selectable text, a DOCX or a TXT file.',
              ],
              [
                '02',
                'Make it yours',
                'Select any section to edit it. Change the layout and color without retyping a word.',
              ],
              [
                '03',
                'Take it with you',
                'Review your résumé and choose Save as PDF in your browser’s print dialog.',
              ],
            ].map(([n, h, p]) => (
              <div key={n}>
                <small>{n}</small>
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </section>
        <section id="privacy" className="wrap explain">
          <h2>Your work stays here.</h2>
          <p>
            We read your files in this browser. Drafts stay on this device and don’t sync across
            browsers. Clearing site data removes them. Export a PDF before leaving a shared device.
          </p>
          <a href="/builder" className="primary">
            Create my résumé <ArrowRight />
          </a>
        </section>
      </main>
      <footer className="wrap">
        <Brand />
        <a href="https://github.com/divyaanshforever/cute-vitae">GitHub ↗</a>
      </footer>
    </div>
  )
}
