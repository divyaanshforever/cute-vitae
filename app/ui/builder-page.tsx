/* Hallmark · genre: playful · macrostructure: Split Layout · theme: hum · nav: N1b · footer: none */
import type { Handle } from 'remix/ui'
import { Document } from './document.tsx'
import { ResumeBuilder } from '../assets/resume-builder.tsx'

export function BuilderPage() {
  return () => (
    <Document head={<BuilderHead />} title="Cute Vitae — Premium Resume Builder">
      <ResumeBuilder />
    </Document>
  )
}

function BuilderHead() {
  return () => (
    <>
      <meta name="color-scheme" content="light" />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
    </>
  )
}
