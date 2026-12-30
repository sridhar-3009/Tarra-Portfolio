import React, { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { Decode } from './text'

// Shared research-paper building blocks for the inner pages.

export const EASE = [0.2, 0.8, 0.2, 1]

// Rises into place the first time it scrolls into view.
export function Rise({ children, i = 0, className = '', as = 'div', y = 18 }) {
  const reduce = useReducedMotion()
  const M = motion[as]
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.7, ease: EASE, delay: Math.min(i, 8) * 0.06 }}
    >
      {children}
    </M>
  )
}

// A path-like breadcrumb: ~/ home / papers / 010
function Crumbs({ crumbs }) {
  const reduce = useReducedMotion()
  return (
    <motion.nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-x-1.5 font-mono text-xs text-ink/55"
      initial={reduce ? false : { opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <span className="text-accent">~/</span>
      {crumbs.map((c, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="text-ink/30">/</span>}
          {c.to ? (
            <Link to={c.to} className="underline decoration-ink/20 underline-offset-4 transition hover:text-accent hover:decoration-accent">
              {c.label}
            </Link>
          ) : (
            <span className="text-ink/80" aria-current="page">
              {c.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </motion.nav>
  )
}

// Page header: breadcrumb, "§n / kicker", a decoding serif title, a rule that
// draws itself, an italic lede and a mono meta line. A big outlined ghost
// number drifts behind it as you scroll.
export function PageHeader({ crumbs = [], n, kicker, title, lede, meta, children, size = 'lg', ghost }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const ghostY = useTransform(scrollYProgress, [0, 1], [0, 120])
  const ghostO = useTransform(scrollYProgress, [0, 1], [1, 0])
  const rise = (i) =>
    reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, ease: EASE, delay: 0.25 + i * 0.1 } }
  const big = size === 'lg'
  const g = ghost ?? (n != null ? `§${n}` : null)

  return (
    <header ref={ref} className="relative pb-10 pt-2 sm:pt-6">
      {g && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 right-0 select-none font-display text-[clamp(7rem,4rem+12vw,15rem)] font-semibold italic leading-none text-transparent [-webkit-text-stroke:1px_rgb(var(--c-ink)/0.12)]"
          style={reduce ? undefined : { y: ghostY, opacity: ghostO }}
          initial={reduce ? false : { opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.1, ease: EASE }}
        >
          {g}
        </motion.span>
      )}
      <div className="relative">
        {crumbs.length > 0 && <Crumbs crumbs={crumbs} />}
        {kicker && (
          <motion.p {...rise(0)} className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-ink/60">
            {n != null && (
              <>
                <span className="text-accent">§{n}</span>
                <span className="mx-2 text-ink/30">/</span>
              </>
            )}
            {kicker}
          </motion.p>
        )}
        <h1
          className={`mt-3 max-w-4xl font-display font-medium leading-[1.02] tracking-[-0.02em] text-ink [text-wrap:balance] ${
            big ? 'text-[clamp(2.6rem,1.6rem+4vw,5rem)]' : 'text-[clamp(2rem,1.3rem+2.8vw,3.4rem)] leading-[1.08]'
          }`}
        >
          {typeof title === 'string' ? <Decode text={title} speed={big ? 30 : 18} /> : title}
        </h1>
        <motion.div
          aria-hidden="true"
          className="mt-6 h-[2px] w-full origin-left bg-ink"
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.35 }}
        />
        <motion.div
          aria-hidden="true"
          className="mt-[3px] h-px w-full origin-left bg-ink/40"
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.5 }}
        />
        {lede && (
          <motion.p {...rise(2)} className="mt-6 max-w-3xl font-display text-[clamp(1.15rem,1rem+0.6vw,1.45rem)] italic leading-relaxed text-ink/85">
            {lede}
          </motion.p>
        )}
        {meta && (
          <motion.div {...rise(3)} className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-ink/60">
            {meta}
          </motion.div>
        )}
        {children && <motion.div {...rise(4)}>{children}</motion.div>}
      </div>
    </header>
  )
}

// Filter chips; the active one is inked in, and the ink slides between them.
export function Chips({ options, value, onChange, label = 'Filter', id = 'chips' }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((opt) => {
        const on = opt === value
        return (
          <button
            key={opt}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(opt)}
            className={`relative rounded-[3px] border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
              on ? 'border-ink text-paper' : 'border-ink/20 text-ink/70 hover:border-ink hover:text-ink'
            }`}
          >
            {on && (
              <motion.span
                layoutId={`${id}-ink`}
                className="absolute inset-0 -z-0 rounded-[2px] bg-ink"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{opt}</span>
          </button>
        )
      })}
    </div>
  )
}

// A query line, like typing into a REPL.
export function SearchField({ value, onChange, placeholder, label = 'Search' }) {
  return (
    <label className="group flex items-center gap-3 border-b-2 border-ink/25 pb-2 font-mono text-sm transition-colors focus-within:border-accent">
      <span className="text-accent" aria-hidden="true">
        &gt;&gt;&gt;
      </span>
      <span className="sr-only">{label}</span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-ink placeholder:text-ink/35 focus:outline-none"
      />
    </label>
  )
}

// A sheet of paper used as a card. Two sheets peek out underneath and fan out
// on hover; the corner folds over.
export function SheetCard({ to, href, children, className = '', i = 0, label }) {
  const reduce = useReducedMotion()
  const inner = (
    <>
      <span aria-hidden="true" className="absolute inset-0 rounded-[4px] border border-ink/10 bg-paper transition-transform duration-500 ease-out group-hover:translate-x-1.5 group-hover:translate-y-2 group-hover:rotate-[1.2deg]" />
      <span aria-hidden="true" className="absolute inset-0 rounded-[4px] border border-ink/10 bg-paper transition-transform duration-500 ease-out group-hover:-translate-x-1 group-hover:translate-y-1 group-hover:-rotate-[0.8deg]" />
      <span className="relative flex h-full flex-col rounded-[4px] border border-ink/15 bg-paper p-6 shadow-[0_1px_0_rgb(var(--c-ink)/0.05),0_22px_50px_-30px_rgb(var(--c-ink)/0.45)] transition duration-500 ease-out group-hover:-translate-y-1 group-hover:border-ink/40 sm:p-7">
        {/* folded corner */}
        <span
          aria-hidden="true"
          className="absolute right-[-1px] top-[-1px] h-0 w-0 rounded-bl-[4px] transition-all duration-300 ease-out group-hover:h-[26px] group-hover:w-[26px]"
          style={{ background: 'linear-gradient(225deg, rgb(var(--c-sheet)) 50%, rgb(var(--c-ink) / 0.16) 50%)' }}
        />
        {children}
      </span>
    </>
  )
  const cls = `group relative block h-full ${className}`
  return (
    <motion.div
      className="h-full"
      initial={reduce ? false : { opacity: 0, y: 26, rotateX: -12 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: '0px 0px -6% 0px' }}
      transition={{ duration: 0.7, ease: EASE, delay: Math.min(i % 6, 5) * 0.07 }}
      style={{ transformPerspective: 900, transformOrigin: '50% 0%' }}
    >
      {to ? (
        <Link to={to} className={cls} aria-label={label}>
          {inner}
        </Link>
      ) : href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={cls} aria-label={label}>
          {inner}
        </a>
      ) : (
        <div className={cls}>{inner}</div>
      )}
    </motion.div>
  )
}

// [label] text, the paper's link style.
export function Ref({ to, href, label, children, download, onClick }) {
  const body = (
    <>
      [<span className="underline decoration-accent decoration-2 underline-offset-4">{label}</span>]{children ? <> {children}</> : null}
    </>
  )
  const cls = 'whitespace-nowrap font-mono text-sm text-ink transition-colors hover:text-accent'
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cls}>
        {body}
      </button>
    )
  }
  if (to) {
    return (
      <Link to={to} className={cls}>
        {body}
      </Link>
    )
  }
  const external = /^https?:/.test(href || '')
  return (
    <a href={href} download={download} className={cls} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {body}
    </a>
  )
}

// "Figure 3." style caption label.
export function Caption({ label, children, className = '' }) {
  return (
    <p className={`text-sm italic text-ink/70 ${className}`}>
      <span className="font-semibold not-italic text-ink">{label}</span> {children}
    </p>
  )
}

// A red-pen bar across the top that fills as you read, with a mono % readout.
export function ReadingProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 })
  const pct = useTransform(scrollYProgress, (v) => `${Math.round(v * 100)}%`)
  return (
    <>
      <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-accent" style={{ scaleX }} />
      <motion.span
        aria-hidden="true"
        className="fixed bottom-5 right-5 z-[60] hidden rounded-[3px] border border-ink/15 bg-sheet/90 px-2 py-1 font-mono text-[11px] tabular-nums text-ink/60 backdrop-blur md:block"
      >
        read <motion.span>{pct}</motion.span>
      </motion.span>
    </>
  )
}

// Square progress cells, one per item, filled as they're done.
export function CellFigure({ done, total, label, children, cols = 52 }) {
  const reduce = useReducedMotion()
  return (
    <figure className="mt-8">
      <div
        className="grid gap-[3px]"
        style={{ gridTemplateColumns: `repeat(${Math.min(cols, total)}, minmax(0, 1fr))` }}
        aria-label={`${done} of ${total}`}
        role="img"
      >
        {Array.from({ length: total }, (_, i) => (
          <motion.span
            key={i}
            className={`aspect-square rounded-[2px] border ${i < done ? 'border-accent bg-accent' : 'border-ink/20'}`}
            initial={reduce ? false : { scale: 0, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.008, duration: 0.25 }}
          />
        ))}
      </div>
      {(label || children) && (
        <Caption label={label} className="mt-3">
          {children}
        </Caption>
      )}
    </figure>
  )
}

// "4.1 / Built" subsection heading with a rule that draws in.
export function SubHead({ id, n, children, className = '' }) {
  const reduce = useReducedMotion()
  return (
    <div className={`mb-6 flex items-center gap-4 ${className}`}>
      <motion.h2
        id={id}
        className="shrink-0 font-mono text-xs uppercase tracking-[0.2em] text-ink/70"
        initial={reduce ? false : { opacity: 0, x: -10 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        {n && <span className="text-accent">{n}</span>}
        {n && <span className="mx-2 text-ink/30">/</span>}
        {children}
      </motion.h2>
      <motion.span
        aria-hidden="true"
        className="h-px grow origin-left bg-ink/20"
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.15 }}
      />
    </div>
  )
}

// Previous / next cards at the bottom of a paper or article.
export function PrevNext({ prev, next }) {
  if (!prev && !next) return null
  const card = (c, right) => (
    <Link
      to={c.to}
      className={`group block rounded-[4px] border border-ink/15 bg-sheet p-5 transition duration-300 hover:-translate-y-1 hover:border-ink hover:shadow-[4px_4px_0_rgb(var(--c-accent))] ${right ? 'text-right' : ''}`}
    >
      <span className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{c.kicker}</span>
      <span className="mt-1 block font-display text-xl text-ink group-hover:text-accent">{c.title}</span>
      {c.sub && <span className="mt-0.5 block text-sm text-ink/70">{c.sub}</span>}
    </Link>
  )
  return (
    <nav aria-label="More" className="grid gap-4 sm:grid-cols-2">
      <div>{prev && card(prev, false)}</div>
      <div>{next && card(next, true)}</div>
    </nav>
  )
}
