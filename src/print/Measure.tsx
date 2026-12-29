import { useLayoutEffect, useRef, useState } from 'react'
import type { Resume } from '../resume/model'
import { Paper } from '../templates/Paper'

export function usePageFit(doc: Resume) {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ normal: 0, compact: 0, limit: 0 })
  useLayoutEffect(() => {
    const container = ref.current
    if (!container) return
    const [normal, compact, limit] = Array.from(container.children)
    const measure = () =>
      setSize({
        normal: normal.getBoundingClientRect().height,
        compact: compact.getBoundingClientRect().height,
        limit: limit.getBoundingClientRect().height,
      })
    const observer = new ResizeObserver(measure)
    for (const el of [normal, compact, limit]) observer.observe(el)
    measure()
    return () => observer.disconnect()
  }, [])
  return {
    size,
    probe: (
      <div className="printProbe" ref={ref} aria-hidden="true" inert>
        <Paper doc={{ ...doc, compact: false }} />
        <Paper doc={{ ...doc, compact: true }} />
        <div className="pageLimit" />
      </div>
    ),
  }
}
