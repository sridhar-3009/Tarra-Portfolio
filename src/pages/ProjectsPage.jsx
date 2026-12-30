import React from 'react'
import { Helmet } from 'react-helmet-async'
import { projects } from '../data/projects'
import { agentSkills } from '../data/agentSkills'
import { papers, papersTotal } from '../papers'
import { Rows, Row } from '../components/home/ui'
import Sheet from '../components/paper/Sheet'
import { PageHeader, CellFigure, Ref } from '../components/paper/page'

export default function ProjectsPage() {
  const total = papersTotal || 103
  return (
    <div>
      <Helmet>
        <title>Projects · Sai Sridhar Tarra</title>
        <meta name="description" content="Everything Sai Sridhar Tarra has built: backend systems, ML projects, and skills for AI agents." />
      </Helmet>

      <PageHeader
        crumbs={[{ to: '/', label: 'home' }, { label: 'projects' }]}
        n={4}
        kicker="Systems"
        title="Projects"
        lede="Things I've built: backend systems, machine learning experiments, and tools for AI agents."
        meta={
          <>
            <span>{projects.length} projects</span>
            <span>{agentSkills.length} agent skills</span>
            <span>1 long-running reproduction</span>
          </>
        }
      />

      <div className="flex flex-col gap-10">
        <Sheet id="ongoing" n="4.1" z={1} kicker="Ongoing" title="Paper Implementations" page="4.1">
          <p className="max-w-2xl text-lg leading-relaxed text-ink/85">
            AI research papers rebuilt from scratch in code, from the first artificial neuron (1943) onward. {papers.length} of {total} done so far.
          </p>
          <CellFigure done={papers.length} total={total} label="Figure 4.1.">
            Each square is one paper; the filled ones are done.
          </CellFigure>
          <p className="mt-6">
            <Ref to="/papers" label="open">see all the papers</Ref>
          </p>
        </Sheet>

        <Sheet id="built" n="4.2" z={2} kicker="Built" title="Systems and experiments" page="4.2">
          <Rows>
            {projects.map((p, i) => (
              <Row key={p.id} i={i} href={p.liveUrl || p.githubUrl} meta={p.category} name={p.title} description={p.description} />
            ))}
          </Rows>
        </Sheet>

        {agentSkills.length > 0 && (
          <Sheet id="skills" n="4.3" z={3} kicker="Tools" title="Skills for AI agents" page="4.3">
            <Rows>
              {agentSkills.map((s, i) => (
                <Row key={s.id} i={i} href={s.link} meta={s.marketplace} name={s.title} description={s.description} />
              ))}
            </Rows>
            <p className="mt-6">
              <Ref to="/agent-skills" label="more">details on every skill</Ref>
            </p>
          </Sheet>
        )}
      </div>
    </div>
  )
}
