import { createRoot } from 'react-dom/client'
import { lazy, Suspense } from 'react'
import { Home } from './routes/Home'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/bricolage-grotesque'
import './ui/style.css'
import './ui/theme'
import './print/paper.css'
const Builder = lazy(() => import('./routes/Builder'))
const root = document.getElementById('root')!
if (!root.hasChildNodes() || location.pathname.startsWith('/builder'))
  createRoot(root).render(
    location.pathname.replace(/\/$/, '') === '/builder' ? (
      <Suspense fallback={<p>Opening workspace…</p>}>
        <Builder />
      </Suspense>
    ) : (
      <Home />
    ),
  )
