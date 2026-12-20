import React, { useEffect, useId, useState } from 'react'

// Renders a ```mermaid block as a diagram. mermaid is loaded on demand, only
// on pages that have a diagram, and re-renders when the theme switches.
export default function Mermaid({ code }) {
  const id = `mmd-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const [svg, setSvg] = useState('')
  const [failed, setFailed] = useState(false)
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  useEffect(() => {
    const obs = new MutationObserver(() => setDark(document.documentElement.classList.contains('dark')))
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    let cancelled = false
    import('mermaid')
      .then(async ({ default: mermaid }) => {
        mermaid.initialize({ startOnLoad: false, theme: dark ? 'dark' : 'neutral', securityLevel: 'strict' })
        const { svg } = await mermaid.render(`${id}-${dark ? 'd' : 'l'}`, code)
        if (!cancelled) setSvg(svg)
      })
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
    }
  }, [code, dark, id])

  if (failed) {
    return (
      <pre>
        <code>{code}</code>
      </pre>
    )
  }
  return (
    <div
      className="not-prose my-6 flex justify-center overflow-x-auto rounded-xl border border-zinc-200 bg-white/60 p-4 dark:border-zinc-800 dark:bg-zinc-900/60 [&_svg]:max-w-full"
      role="img"
      aria-label="Diagram"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
