import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { papers, papersByStage, papersRepo, papersTotal } from '../papers'
import { Rows, Row } from '../components/home/ui'
import Sheet from '../components/paper/Sheet'
import { PageHeader, CellFigure, Ref, Caption, EASE } from '../components/paper/page'

export default function PapersPage() {
  const groups = papersByStage()
  const total = papersTotal || 103

  return (
    <div>
      <Helmet>
        <title>Paper Implementations · Sai Sridhar Tarra</title>
        <meta
          name="description"
          content="AI research papers rebuilt from scratch by Sai Sridhar Tarra, each with an explanation, the math, results and a notebook."
        />
      </Helmet>

      <PageHeader
        crumbs={[{ to: '/', label: 'home' }, { label: 'papers' }]}
        n={3}
        kicker="Reproductions"
        title="Paper Implementations"
        lede="AI research papers rebuilt from scratch in code, in the order they were published. Each one has my explanation, the math, my results, and links to the original paper and my notebook."
        meta={
          <>
            <span>
              {papers.length} of {total} papers
            </span>
            <Ref href={papersRepo} label="code">
              on GitHub
            </Ref>
          </>
        }
      >
        <CellFigure done={papers.length} total={total} label="Figure 1.">
          Progress so far. Each square is one paper, filled when it&apos;s reproduced.
        </CellFigure>
      </PageHeader>

      <div className="flex flex-col gap-10">
        <Sheet id="timeline" n="3.0" z={1} kicker="Overview" title="Eighty years of ideas" page="3.0">
          <Timeline />
        </Sheet>
        {groups.map((stage, si) => (
          <Sheet key={stage.number} id={`stage-${stage.number}`} n={`3.${stage.number}`} z={si + 2} kicker={`Stage ${stage.number}`} title={stage.name} page={`3.${stage.number}`}>
            {stage.intro && <p className="-mt-3 mb-6 font-display text-lg italic text-ink/75">{stage.intro}</p>}
            <Rows>
              {stage.papers.map((p, i) => (
                <Row key={p.slug} i={i} href={`/papers/${p.slug}`} meta={`${p.number} · ${p.year}`} name={p.authors} description={p.idea} />
              ))}
            </Rows>
          </Sheet>
        ))}
      </div>
    </div>
  )
}

// Figure 2: every reproduced paper on a timeline from 1943 to today.
function Timeline() {
  const reduce = useReducedMotion()
  const [hover, setHover] = useState(null)
  const start = 1940
  const end = Math.max(2030, ...papers.map((p) => Number(p.year) + 4))
  const pos = (y) => ((y - start) / (end - start)) * 100
  const decades = []
  for (let d = start; d <= end; d += 10) decades.push(d)
  // stack papers from the same year so they don't overlap
  const seen = {}
  const dots = papers.map((p) => {
    const y = Number(p.year)
    seen[y] = (seen[y] || 0) + 1
    return { p, x: pos(y), lift: seen[y] - 1 }
  })

  return (
    <figure className="pt-8">
      <div className="relative h-24">
        {/* axis */}
        <motion.span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-6 h-px origin-left bg-ink"
          initial={reduce ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: EASE }}
        />
        {decades.map((d) => (
          <span key={d} className="absolute bottom-0 -translate-x-1/2 font-mono text-[10px] text-ink/45" style={{ left: `${pos(d)}%` }}>
            <span className="mx-auto mb-1 block h-2 w-px bg-ink/40" />
            {String(d).slice(2)}s
          </span>
        ))}
        {dots.map(({ p, x, lift }, i) => (
          <motion.div
            key={p.slug}
            className="absolute bottom-6 -translate-x-1/2"
            style={{ left: `${x}%` }}
            initial={reduce ? false : { opacity: 0, y: -30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 380, damping: 16, delay: 0.5 + i * 0.08 }}
          >
            <Link
              to={`/papers/${p.slug}`}
              onMouseEnter={() => setHover(p)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(p)}
              onBlur={() => setHover(null)}
              aria-label={`${p.number}: ${p.authors} (${p.year})`}
              className="group flex flex-col items-center"
              style={{ marginBottom: lift * 14 }}
            >
              <span className="block h-3 w-3 rounded-full border-2 border-accent bg-sheet transition group-hover:scale-150 group-hover:bg-accent" />
              <span className="block w-px bg-accent/40" style={{ height: 8 }} />
            </Link>
          </motion.div>
        ))}
        <div className="pointer-events-none absolute left-0 top-[-1.6rem] font-mono text-xs text-ink/70">
          {hover ? (
            <span>
              <span className="text-accent">{hover.number}</span> · {hover.authors} ({hover.year}): {hover.idea}
            </span>
          ) : (
            <span className="text-ink/45">hover a dot</span>
          )}
        </div>
      </div>
      <Caption label="Figure 2." className="mt-5">
        Every paper reproduced so far, placed by the year it was published.
      </Caption>
    </figure>
  )
}
