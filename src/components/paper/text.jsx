import React, { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'

const GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789∑∂λσμθ∇≈'

// Text that "decodes": each letter flickers through random glyphs, then settles,
// left to right, like a model sampling the right token.
export function Decode({ text, start = true, speed = 28, className = '' }) {
  const reduce = useReducedMotion()
  const [out, setOut] = useState(reduce ? text : text.replace(/\S/g, '\u00a0'))
  useEffect(() => {
    if (reduce || !start) return undefined
    let frame
    const t0 = performance.now()
    const tick = (now) => {
      const settled = Math.floor((now - t0) / speed)
      let s = ''
      for (let i = 0; i < text.length; i++) {
        const ch = text[i]
        if (ch === ' ' || i < settled) s += ch
        else if (i < settled + 6) s += GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        else s += '\u00a0'
      }
      setOut(s)
      if (settled < text.length) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [text, start, speed, reduce])
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{out}</span>
    </span>
  )
}

// Words appear one at a time with a caret, the way an LLM streams a reply.
export function StreamText({ text, start = true, wpm = 900, className = '', as: Tag = 'p' }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const words = text.split(/(\s+)/)
  const total = words.filter((w) => w.trim()).length
  const [n, setN] = useState(reduce ? total : 0)
  useEffect(() => {
    if (reduce || !start || !inView) return undefined
    const ms = 60000 / wpm
    const id = setInterval(() => {
      setN((v) => {
        if (v >= total) {
          clearInterval(id)
          return v
        }
        return v + 1
      })
    }, ms)
    return () => clearInterval(id)
  }, [start, inView, wpm, total, reduce])
  let k = 0
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      <span aria-hidden="true">
        {words.map((w, i) => {
          if (!w.trim()) return w
          const idx = k++
          return (
            <span key={i} className="relative transition-[opacity,filter] duration-300" style={{ opacity: idx < n ? 1 : 0, filter: idx < n ? 'none' : 'blur(4px)' }}>
              {w}
              {idx === n - 1 && n < total && (
                <span className="absolute -right-[0.7em] top-[0.2em] inline-block h-[1em] w-[0.5em] animate-pulse bg-accent" style={{ opacity: 1 }} />
              )}
            </span>
          )
        })}
      </span>
    </Tag>
  )
}

// A handwritten red-pen note in the margin, with an optional arrow.
export function MarginNote({ children, className = '', arrow = 'left', delay = 0.3, rotate = -4 }) {
  const reduce = useReducedMotion()
  const arrows = {
    left: 'M44 10C30 12 16 16 4 26M4 26l9-2M4 26l3-8',
    down: 'M10 2c4 12 4 22-2 34M8 36l-4-8M8 36l7-6',
    up: 'M10 38c4-12 4-22-2-34M8 4l-4 8M8 4l7 6',
    none: '',
  }
  return (
    <motion.span
      className={`pointer-events-none absolute flex select-none items-center gap-1 font-hand text-[1.35rem] leading-none text-accent ${className}`}
      style={{ rotate }}
      initial={reduce ? false : { opacity: 0, y: 6 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay }}
      aria-hidden="true"
    >
      {arrow === 'left' && <Squiggle d={arrows.left} delay={delay} />}
      <span>{children}</span>
      {(arrow === 'down' || arrow === 'up') && <Squiggle d={arrows[arrow]} delay={delay} w={20} h={40} />}
    </motion.span>
  )
}

function Squiggle({ d, delay, w = 48, h = 30 }) {
  const reduce = useReducedMotion()
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" className="shrink-0">
      <motion.path
        d={d}
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: delay + 0.2 }}
      />
    </svg>
  )
}

// A hand-drawn red underline that draws itself when it comes into view.
export function InkUnderline({ children, className = '', delay = 0.2 }) {
  const reduce = useReducedMotion()
  return (
    <span className={`relative inline-block ${className}`}>
      {children}
      <svg className="pointer-events-none absolute -bottom-2 left-0 h-3 w-full overflow-visible" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
        <motion.path
          d="M1 6C20 3 40 8 60 5S90 4 99 6"
          fill="none"
          stroke="rgb(var(--c-accent))"
          strokeWidth="2.4"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay, ease: [0.6, 0, 0.3, 1] }}
        />
      </svg>
    </span>
  )
}

// A highlighter stroke that sweeps across the text, even across line breaks.
export function Highlight({ children, delay = 0.2 }) {
  const reduce = useReducedMotion()
  return (
    <motion.span
      className="[box-decoration-break:clone] [-webkit-box-decoration-break:clone]"
      style={{
        backgroundImage: 'linear-gradient(rgb(var(--c-highlight) / 0.85), rgb(var(--c-highlight) / 0.85))',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: '0 85%',
        padding: '0 0.1em',
      }}
      initial={reduce ? false : { backgroundSize: '0% 62%' }}
      whileInView={{ backgroundSize: '100% 62%' }}
      viewport={{ once: true }}
      transition={{ duration: 0.9, delay, ease: [0.6, 0, 0.3, 1] }}
    >
      {children}
    </motion.span>
  )
}
