import React from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { games } from '../games'
import Sheet from '../components/paper/Sheet'
import { PageHeader, Caption, EASE } from '../components/paper/page'

// Games are grouped into a few broad kinds; each kind is its own sheet.
const KINDS = [
  { id: 'arcade', name: 'Arcade', blurb: 'Dodge, shoot, stack and survive.' },
  { id: 'reflex', name: 'Reflex', blurb: 'How fast are your hands, really?' },
  { id: 'brain', name: 'Brain', blurb: 'Puzzles, memory and a bit of maths.' },
]
function kindOf(g) {
  const s = `${g.genre} ${g.title}`.toLowerCase()
  if (/(puzzle|memory|maze|slid|tic|word|math|pattern|typing)/.test(s)) return 'brain'
  if (/(reaction|aim|latency|whack|click)/.test(s)) return 'reflex'
  return 'arcade'
}

export default function GamesPage() {
  const groups = KINDS.map((k) => ({ ...k, games: games.filter((g) => kindOf(g) === k.id) })).filter((k) => k.games.length)

  return (
    <div>
      <Helmet>
        <title>Vibe Shitting · Sai Sridhar Tarra</title>
        <meta name="description" content="Small browser games Sai Sridhar Tarra vibe coded for fun. Open one and play it right on the page." />
      </Helmet>

      <PageHeader
        crumbs={[{ to: '/', label: 'home' }, { label: 'vibe-shitting' }]}
        n={7}
        kicker="Experiments"
        title="Vibe Shitting"
        lede="Little games I vibe coded for fun. No roadmap, no tests, no shame. Open one and play it right here in your browser."
        meta={
          <>
            <span>{games.length} experiments, all playable</span>
            {groups.map((k) => (
              <span key={k.id}>
                {k.games.length} {k.name.toLowerCase()}
              </span>
            ))}
          </>
        }
      />

      <div className="mt-6 flex flex-col gap-10">
        {groups.map((k, gi) => (
          <Sheet key={k.id} id={`games-${k.id}`} n={`7.${gi + 1}`} z={gi + 1} kicker={k.name} title={k.blurb} page={`7.${gi + 1}`}>
            <GameTiles list={k.games} />
            <Caption label={`Table 7.${gi + 1}.`} className="mt-5">
              {k.name} experiments, numbered in the order they were added.
            </Caption>
          </Sheet>
        ))}
      </div>
    </div>
  )
}

function GameTiles({ list }) {
  const reduce = useReducedMotion()
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((g, i) => {
        const n = games.indexOf(g) + 1
        return (
          <motion.li
            key={g.slug}
            initial={reduce ? false : { opacity: 0, rotateY: -70 }}
            whileInView={{ opacity: 1, rotateY: 0 }}
            viewport={{ once: true, margin: '0px 0px -5% 0px' }}
            transition={{ duration: 0.55, ease: EASE, delay: (i % 9) * 0.05 }}
            style={{ transformPerspective: 800 }}
          >
            <Link
              to={`/vibe-shitting/${g.slug}`}
              className="group relative block h-full overflow-hidden rounded-[4px] border border-ink/15 bg-paper p-5 transition duration-300 hover:-translate-y-1 hover:rotate-[-0.6deg] hover:border-ink hover:shadow-[4px_4px_0_rgb(var(--c-accent))]"
            >
              <span className="flex items-baseline justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.14em]">
                <span className="text-accent">Exp. {String(n).padStart(2, '0')}</span>
                <span className="truncate text-ink/45">{g.genre}</span>
              </span>
              <span className="mt-3 block font-display text-2xl leading-tight text-ink transition-colors group-hover:text-accent">{g.title}</span>
              <span className="mt-2 block text-[0.95rem] leading-relaxed text-ink/75">{g.description}</span>
              <span className="mt-4 inline-block font-mono text-xs text-ink">
                [<span className="underline decoration-accent decoration-2 underline-offset-4">run</span>] play →
              </span>
              <span aria-hidden="true" className="absolute bottom-5 right-5 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-0 group-hover:animate-ping group-hover:opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-ink/20 transition-colors group-hover:bg-accent" />
              </span>
            </Link>
          </motion.li>
        )
      })}
    </ul>
  )
}
