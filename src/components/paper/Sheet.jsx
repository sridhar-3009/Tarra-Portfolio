import React, { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

// The look of one sheet of paper: number, kicker, title, body, page number.
export function PaperChrome({ id, n, kicker, title, children, page, className = '', dashed = false }) {
  return (
    <div
      className={`relative rounded-[4px] border bg-sheet px-5 py-10 shadow-[0_1px_0_rgb(var(--c-ink)/0.06),0_30px_70px_-30px_rgb(var(--c-ink)/0.5)] sm:px-12 sm:py-12 ${
        dashed ? 'border-dashed border-ink/40' : 'border-ink/15'
      } ${className}`}
    >
      {(kicker || title) && (
        <header className="mb-7">
          {kicker && (
            <p className="mb-2 font-mono text-xs uppercase tracking-[0.18em] text-ink/60">
              <span className="text-accent">§{n}</span>
              <span className="mx-2 text-ink/30">/</span>
              {kicker}
            </p>
          )}
          {title && (
            <h2 id={id ? `${id}-title` : undefined} className="font-display text-[clamp(1.9rem,1.2rem+2.6vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.015em] text-ink [text-wrap:balance]">
              {title}
            </h2>
          )}
        </header>
      )}
      <div className="relative">{children}</div>
      {page != null && (
        <footer className="mt-10 flex items-center justify-center gap-3 font-mono text-xs text-ink/40">
          <span className="h-px w-10 bg-ink/20" />
          {page}
          <span className="h-px w-10 bg-ink/20" />
        </footer>
      )}
    </div>
  )
}

// Flat mode (phones, reduced motion): sheets in a column. Each lifts in as you
// reach it and tilts back into the stack as you scroll past.
export default function Sheet({ id, n, kicker, title, children, page, className = '', z = 1, dashed }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ['start end', 'start 0.45'] })
  const { scrollYProgress: leave } = useScroll({ target: ref, offset: ['end 0.85', 'end 0.05'] })

  const y = useTransform(enter, [0, 1], [90, 0])
  const rotateX = useTransform([enter, leave], ([e, l]) => (1 - e) * -10 + l * 9)
  const scale = useTransform(leave, [0, 1], [1, 0.93])
  const shade = useTransform(leave, [0, 1], [0, 0.55])
  const tilt = useTransform(enter, [0, 1], [z % 2 ? 1.2 : -1.2, 0])

  return (
    <section id={id} aria-labelledby={id && title ? `${id}-title` : undefined} className="relative scroll-mt-24 [perspective:1400px]" style={{ zIndex: z }}>
      <motion.div ref={ref} style={reduce ? undefined : { y, rotateX, scale, rotate: tilt, transformOrigin: '50% 0%' }} className="relative">
        <span aria-hidden="true" className="absolute inset-x-2 -bottom-1.5 top-1.5 rounded-[4px] border border-ink/10 bg-sheet" />
        <span aria-hidden="true" className="absolute inset-x-4 -bottom-3 top-3 rounded-[4px] border border-ink/10 bg-sheet" />
        <PaperChrome id={id} n={n} kicker={kicker} title={title} page={page} className={className} dashed={dashed}>
          {children}
        </PaperChrome>
        {!reduce && <motion.span aria-hidden="true" style={{ opacity: shade }} className="pointer-events-none absolute inset-0 rounded-[4px] bg-paper" />}
      </motion.div>
    </section>
  )
}
