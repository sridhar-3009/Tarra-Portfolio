import React from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { projects } from '../data/projects'
import { agentSkills } from '../data/agentSkills'
import { papers, papersTotal } from '../papers'
import { Rows, Row, SectionTitle, Bouncy, Sparkle } from '../components/home/ui'

export default function ProjectsPage() {
  return (
    <div className="space-y-16">
      <Helmet>
        <title>Projects · Sai Sridhar Tarra</title>
        <meta name="description" content="Everything Sai Sridhar Tarra has built: backend systems, ML projects, and skills for AI agents." />
      </Helmet>

      <header>
        <Link to="/" className="text-ink/70 hover:text-ink">← Home</Link>
        <h1 className="mt-4 font-display font-extrabold text-ink text-[clamp(2.75rem,1.6rem+3.6vw,4.5rem)] leading-[1.02] tracking-[-0.01em]">
          <span className="relative inline-block">
            <Sparkle className="-left-5 -top-2 text-highlight" size={18} /><Sparkle className="-right-6 top-0 text-accent" size={13} delay={1.1} />
            <Bouncy text="Projects" />
          </span>
        </h1>
      </header>

      <Link
        to="/papers"
        className="group block rounded-2xl border-2 border-ink bg-zinc-100 p-6 shadow-[6px_6px_0_rgb(var(--c-accent))] transition-transform duration-300 hover:-translate-y-1 sm:p-8 dark:bg-zinc-900"
      >
        <p className="text-sm font-semibold uppercase tracking-wide text-ink/70">Ongoing</p>
        <h2 className="mt-1 font-display text-[clamp(1.5rem,1.1rem+1.9vw,2.25rem)] font-extrabold leading-tight text-ink">
          Paper Implementations
        </h2>
        <p className="mt-2 max-w-2xl text-lg leading-relaxed text-ink">
          AI research papers rebuilt from scratch in code, from the first artificial neuron (1943) onward.{' '}
          {papers.length}
          {papersTotal ? ` of ${papersTotal}` : ''} done so far.
        </p>
        <span className="mt-5 inline-flex items-center gap-1 font-display font-semibold text-ink transition-transform group-hover:translate-x-1">
          See the papers →
        </span>
      </Link>

      <section>
        <Rows>
          {projects.map((p) => (
            <Row
              key={p.id}
              href={p.liveUrl || p.githubUrl}
              meta={p.category}
              name={p.title}
              description={p.description}
            />
          ))}
        </Rows>
      </section>

      {agentSkills.length > 0 && (
        <section aria-labelledby="skills-title">
          <SectionTitle id="skills-title" className="mb-6">Skills for AI agents</SectionTitle>
          <Rows>
            {agentSkills.map((s) => (
              <Row key={s.id} href={s.link} meta={s.marketplace} name={s.title} description={s.description} />
            ))}
          </Rows>
        </section>
      )}
    </div>
  )
}
