import React from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { papers, papersByStage, papersRepo, papersTotal } from '../papers'
import { Rows, Row, SectionTitle, Bouncy, Sparkle, Reveal } from '../components/home/ui'

export default function PapersPage() {
  const groups = papersByStage()

  return (
    <div className="space-y-16">
      <Helmet>
        <title>Paper Implementations · Sai Sridhar Tarra</title>
        <meta
          name="description"
          content="AI research papers rebuilt from scratch by Sai Sridhar Tarra, each with an explanation, the math, results and a notebook."
        />
      </Helmet>

      <header>
        <Link to="/" className="text-ink/70 hover:text-ink">← Home</Link>
        <h1 className="mt-4 font-display font-extrabold text-ink text-[clamp(2.75rem,1.6rem+3.6vw,4.5rem)] leading-[1.02] tracking-[-0.01em]">
          <span className="relative inline-block">
            <Sparkle className="-left-5 -top-2 text-highlight" size={18} />
            <Sparkle className="-right-6 top-0 text-accent" size={13} delay={1.1} />
            <Bouncy text="Paper Implementations" step={0.025} />
          </span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink">
          AI research papers, rebuilt from scratch in code, in the order they were published. Each one has its own page with
          my explanation, the math, my results and links to the original paper and my notebook.
        </p>
        <p className="mt-3 text-ink/70">
          {papers.length}
          {papersTotal ? ` of ${papersTotal}` : ''} papers so far ·{' '}
          <a href={papersRepo} target="_blank" rel="noopener noreferrer" className="underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
            code on GitHub
          </a>
        </p>
      </header>

      {groups.map((stage) => (
        <section key={stage.number} aria-labelledby={`stage-${stage.number}`}>
          <Reveal slide={false}>
            <SectionTitle id={`stage-${stage.number}`} className="mb-2">
              Stage {stage.number}: {stage.name}
            </SectionTitle>
          </Reveal>
          {stage.intro && <p className="mb-6 text-ink/80">{stage.intro}</p>}
          <Rows>
            {stage.papers.map((p, i) => (
              <Row
                key={p.slug}
                i={i}
                href={`/papers/${p.slug}`}
                meta={`${p.number} · ${p.year}`}
                name={p.authors}
                description={p.idea}
              />
            ))}
          </Rows>
        </section>
      ))}
    </div>
  )
}
