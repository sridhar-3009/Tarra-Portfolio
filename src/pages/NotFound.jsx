import { useLocation } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion, useReducedMotion } from 'framer-motion'
import { Decode } from '../components/paper/text'
import { Ref, EASE } from '../components/paper/page'

export default function NotFound() {
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  return (
    <div className="mx-auto max-w-3xl py-12 text-center sm:py-20">
      <Helmet>
        <title>404 — Page Not Found | Sai Sridhar Tarra</title>
      </Helmet>

      <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink/55">
        <span className="text-accent">Error</span> <span className="mx-1 text-ink/30">/</span> out of distribution
      </p>
      <h1 className="mt-4 font-display text-[clamp(6rem,3rem+14vw,12rem)] font-medium leading-none tracking-[-0.03em] text-ink">
        <Decode text="404" speed={70} />
      </h1>

      <LossCurve reduce={reduce} />

      <p className="mt-6 font-display text-[clamp(1.3rem,1rem+1vw,1.8rem)] italic leading-snug text-ink/85">
        This page isn&apos;t in the training data. The loss went up, and then it kept going.
      </p>
      <p className="mt-3 break-all font-mono text-xs text-ink/50">
        p(page | <span className="text-accent">{pathname}</span>) ≈ 0
      </p>

      <motion.div
        className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-3"
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.6, duration: 0.6, ease: EASE }}
      >
        <Ref to="/" label="home">back to the surface</Ref>
        <Ref onClick={() => window.history.back()} label="back">previous page</Ref>
        <Ref to="/papers" label="read">some papers instead</Ref>
      </motion.div>
    </div>
  )
}

// A training loss that falls nicely, then diverges right at the end.
function LossCurve({ reduce }) {
  const d = 'M10 30 C 60 80, 110 112, 170 120 S 260 128, 300 126 S 350 118, 372 92 S 392 40, 398 8'
  return (
    <figure className="mx-auto mt-6 w-full max-w-md">
      <svg viewBox="0 0 410 150" className="w-full" aria-hidden="true">
        <line x1="10" y1="140" x2="402" y2="140" stroke="rgb(var(--c-ink) / 0.5)" strokeWidth="1" />
        <line x1="10" y1="140" x2="10" y2="4" stroke="rgb(var(--c-ink) / 0.5)" strokeWidth="1" />
        {[1, 2, 3].map((k) => (
          <line key={k} x1="10" x2="402" y1={140 - k * 34} y2={140 - k * 34} stroke="rgb(var(--c-ink) / 0.08)" strokeDasharray="3 4" />
        ))}
        <motion.path
          d={d}
          fill="none"
          stroke="rgb(var(--c-accent))"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.6, ease: [0.5, 0, 0.6, 1], delay: 0.3 }}
        />
        <motion.circle
          cx="398"
          cy="8"
          r="4"
          fill="rgb(var(--c-accent))"
          initial={reduce ? false : { scale: 0 }}
          animate={reduce ? { scale: 1 } : { scale: [0, 1.6, 1] }}
          transition={{ delay: 1.9, duration: 0.5 }}
        />
        <text x="16" y="14" className="fill-current font-mono text-[10px]" style={{ fill: 'rgb(var(--c-ink) / 0.5)' }}>
          loss
        </text>
        <text x="360" y="136" className="font-mono text-[10px]" style={{ fill: 'rgb(var(--c-ink) / 0.5)' }}>
          steps
        </text>
      </svg>
      <figcaption className="mt-1 text-sm italic text-ink/65">
        <span className="font-semibold not-italic text-ink">Figure 404.</span> Training loss on the way to this page.
      </figcaption>
    </figure>
  )
}
