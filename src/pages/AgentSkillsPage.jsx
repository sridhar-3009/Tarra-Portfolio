import { Helmet } from 'react-helmet-async'
import { agentSkills } from '../data/agentSkills'
import Sheet from '../components/paper/Sheet'
import { PageHeader, Ref } from '../components/paper/page'

export default function AgentSkillsPage() {
  return (
    <div>
      <Helmet>
        <title>Agent Skills | Sai Sridhar Tarra</title>
        <meta name="description" content="Skills for AI coding agents like Claude Code and Cursor, built by Sai Sridhar Tarra." />
      </Helmet>

      <PageHeader
        crumbs={[{ to: '/', label: 'home' }, { to: '/projects', label: 'projects' }, { label: 'agent-skills' }]}
        n={4}
        ghost="4.3"
        kicker="Tools"
        title="Agent Skills"
        lede="Skills I've built for AI coding agents. They work with Claude Code, Cursor and other agents that support the SKILL.md format."
        meta={<span>{agentSkills.length} skills</span>}
      />

      <div className="mt-6 flex flex-col gap-10">
        {agentSkills.map((skill, i) => (
          <Sheet key={skill.id} id={skill.id} n={`4.3.${i + 1}`} z={i + 1} kicker={skill.tags.join(' · ')} title={skill.title} page={skill.date}>
            <p className="max-w-3xl text-[1.15rem] leading-[1.75] text-ink/90">{skill.description}</p>
            <p className="mt-5 font-mono text-xs uppercase tracking-[0.14em] text-ink/55">
              works with <span className="text-ink/80">{skill.agents.join(' · ')}</span>
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
              <Ref href={skill.link} label="get">on {skill.marketplace}</Ref>
              {skill.sourceUrl && <Ref href={skill.sourceUrl} label="code">source</Ref>}
            </div>
          </Sheet>
        ))}
      </div>
    </div>
  )
}
