import type { Handle, RemixNode } from 'remix/ui'
import { css } from 'remix/ui'

import { routes } from '../routes.ts'

export interface DocumentProps {
  children?: RemixNode
  head?: RemixNode
  title?: string
}

const DEFAULT_TITLE = readAppDisplayName('My%20Remix%20App')

export function Document(handle: Handle<DocumentProps>) {
  return () => {
    let { children, head, title = DEFAULT_TITLE } = handle.props

    return (
      <html lang="en">
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2" />
          <title>{title}</title>
          
          {/* Global Stylesheet Injection */}
          <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

            :root {
              --color-paper: oklch(97% 0.012 95);
              --color-paper-2: oklch(94% 0.016 95);
              --color-paper-3: oklch(91% 0.020 95);
              --color-ink: oklch(20% 0.012 250);
              --color-ink-2: oklch(40% 0.012 250);
              --color-accent: oklch(86% 0.18 95);
              --color-accent-deep: oklch(76% 0.20 95);
              --color-accent-2: oklch(66% 0.18 235);
              --color-accent-3: oklch(68% 0.24 18);
              --color-mint: oklch(80% 0.16 150);
              --color-lavender: oklch(74% 0.16 305);
              --color-focus: oklch(66% 0.18 235);
              --color-rule: oklch(20% 0.012 250 / 0.08);
              
              --radius-card: 20px;
              --radius-pill: 999px;
              --radius-input: 12px;
              
              --font-body: 'Plus Jakarta Sans', system-ui, sans-serif;
              --font-display: 'Plus Jakarta Sans', system-ui, sans-serif;
              --font-label: 'JetBrains Mono', monospace;
              
              --text-xs: 0.64rem;
              --text-sm: 0.8rem;
              --text-base: 1rem;
              --text-md: 1.25rem;
              --text-lg: 1.5625rem;
              --text-xl: 1.9531rem;
              --text-2xl: 2.4414rem;
              --text-3xl: 3.0518rem;
              --text-4xl: 3.8147rem;
              --text-display: clamp(2.5rem, 4vw + 1rem, 4.5rem);
              
              --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
              --ease-snap: cubic-bezier(0.22, 1, 0.36, 1);

              --space-xs: 4px;
              --space-sm: 8px;
              --space-md: 16px;
              --space-lg: 24px;
              --space-xl: 32px;
              --space-2xl: 48px;
              
              --page-max: 1200px;
              --page-gutter: 24px;
            }

            * {
              box-sizing: border-box;
            }
            
            html {
              scroll-behavior: smooth;
              background: var(--color-paper);
            }

            body {
              margin: 0;
              padding: 0;
              background: var(--color-paper);
              color: var(--color-ink);
              font-family: var(--font-body);
              font-feature-settings: "ss01" on, "cv11" on;
              font-variant-numeric: tabular-nums;
              -webkit-font-smoothing: antialiased;
            }

            /* Chunky push button system */
            .btn {
              --btn-face: var(--color-accent);
              --btn-ink: var(--color-ink);
              --btn-edge: var(--color-accent-deep);
              --btn-cast: oklch(76% 0.20 95 / 0.45);
              
              display: inline-flex;
              align-items: center;
              justify-content: center;
              gap: 0.5em;
              padding: 0.8rem 1.6rem;
              font-family: var(--font-body);
              font-size: var(--text-sm);
              font-weight: 600;
              border: 0;
              border-radius: var(--radius-pill);
              color: var(--btn-ink);
              background: var(--btn-face);
              cursor: pointer;
              text-decoration: none;
              position: relative;
              isolation: isolate;
              box-shadow: 0 4px 0 0 var(--btn-edge), 0 6px 12px -3px var(--btn-cast);
              transform: translateY(0);
              transition: transform 140ms cubic-bezier(0.2,0.7,0.3,1), box-shadow 140ms cubic-bezier(0.2,0.7,0.3,1), background-color 160ms;
            }
            .btn:hover {
              transform: translateY(-2px);
              box-shadow: 0 6px 0 0 var(--btn-edge), 0 12px 22px -4px var(--btn-cast);
            }
            .btn:active {
              transform: translateY(3px);
              box-shadow: 0 1px 0 0 var(--btn-edge), 0 2px 6px -2px var(--btn-cast);
              transition-duration: 70ms;
            }
            .btn:focus-visible {
              outline: 3px solid color-mix(in oklch, var(--btn-edge) 70%, var(--color-focus));
              outline-offset: 3px;
            }

            /* Color-shift cards */
            .color-card {
              background: var(--card-bg);
              border: 1.5px solid var(--card-border);
              border-radius: var(--radius-card);
              padding: var(--space-lg);
              box-shadow: 0 12px 32px -16px oklch(20% 0.012 250 / 0.08);
              transition: transform 220ms var(--ease-spring), box-shadow 220ms, background-color 220ms, border-color 220ms;
            }
            .color-card:hover {
              transform: translateY(-4px);
              background: var(--card-bg-hover);
              border-color: var(--card-border-hover);
              box-shadow: 0 16px 36px -16px oklch(20% 0.012 250 / 0.16);
            }

            /* Highlight styling */
            em.hl, span.hl {
              font-style: normal;
              color: inherit;
              background-image: linear-gradient(var(--hl, oklch(86% 0.18 95 / 0.55)) 0 0);
              background-repeat: no-repeat;
              background-size: 100% 0.32em;
              background-position: 0 85%;
              -webkit-box-decoration-break: clone;
              box-decoration-break: clone;
              padding-bottom: 0.02em;
              font-weight: 600;
            }

            /* Animations */
            @keyframes float {
              0% { transform: translateY(0px) rotate(0deg); }
              50% { transform: translateY(-8px) rotate(3deg); }
              100% { transform: translateY(0px) rotate(0deg); }
            }
            .mascot-float {
              animation: float 5s ease-in-out infinite;
            }

            @keyframes blink {
              0%, 90%, 100% { transform: scaleY(1); }
              95% { transform: scaleY(0.1); }
            }
            .mascot-eye {
              animation: blink 4s infinite;
              transform-origin: center;
            }

            .star-burst {
              position: absolute;
              width: 32px; height: 32px;
              background:
                linear-gradient(90deg, transparent 47%, var(--color-accent-3) 47% 53%, transparent 53%),
                linear-gradient(0deg,  transparent 47%, var(--color-accent-3) 47% 53%, transparent 53%);
              animation: star-burst 600ms ease-out forwards;
              pointer-events: none;
            }
            @keyframes star-burst {
              0%   { transform: scale(0) rotate(0deg);   opacity: 1; }
              60%  { transform: scale(1.3) rotate(35deg); opacity: 0.9; }
              100% { transform: scale(1.5) rotate(45deg); opacity: 0; }
            }
          `}</style>

          {head}
        </head>
        <body mix={css({ margin: 0 })}>
          {children}
          <script type="module" src={routes.assets.href({ path: 'app/assets/entry.ts' })}></script>
        </body>
      </html>
    )
  }
}

function readAppDisplayName(value: string): string {
  return value.startsWith('%%') ? 'Remix App' : decodeURIComponent(value)
}
