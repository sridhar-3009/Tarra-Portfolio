import React from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { games } from '../games'
import { Rows, Row, Bouncy, Sparkle } from '../components/home/ui'

export default function GamesPage() {
  return (
    <div className="space-y-16">
      <Helmet>
        <title>Vibe Shitting · Sai Sridhar Tarra</title>
        <meta
          name="description"
          content="Small browser games Sai Sridhar Tarra vibe coded for fun. Open one and play it right on the page."
        />
      </Helmet>

      <header>
        <Link to="/" className="text-ink/70 hover:text-ink">← Home</Link>
        <h1 className="mt-4 font-display font-extrabold text-ink text-[clamp(2.75rem,1.6rem+3.6vw,4.5rem)] leading-[1.02] tracking-[-0.01em]">
          <span className="relative inline-block">
            <Sparkle className="-left-5 -top-2 text-highlight" size={18} />
            <Sparkle className="-right-6 top-0 text-accent" size={13} delay={1.1} />
            <Bouncy text="Vibe Shitting" step={0.03} />
          </span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink">
          Little games I vibe coded for fun. No roadmap, no tests, no shame. Open one and play it right here in your
          browser.
        </p>
        {games.length > 0 && (
          <p className="mt-3 text-ink/70">
            {games.length} {games.length === 1 ? 'game' : 'games'} so far
          </p>
        )}
      </header>

      {games.length > 0 ? (
        <Rows>
          {games.map((g, i) => (
            <Row
              key={g.slug}
              i={i}
              href={`/vibe-shitting/${g.slug}`}
              meta={g.genre || formatDate(g.date)}
              name={g.title}
              description={g.description}
            />
          ))}
        </Rows>
      ) : (
        <EmptyArcade />
      )}
    </div>
  )
}

function formatDate(date) {
  if (!date) return ''
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Until the first game lands: a hand-drawn, switched-off arcade screen.
function EmptyArcade() {
  return (
    <div className="flex flex-col items-center gap-6 py-10 text-center">
      <svg width="180" height="150" viewBox="0 0 180 150" fill="none" aria-hidden="true" className="text-ink">
        <rect x="20" y="10" width="140" height="96" rx="14" stroke="currentColor" strokeWidth="3" />
        <rect x="34" y="24" width="112" height="68" rx="6" stroke="currentColor" strokeWidth="2" strokeDasharray="5 6" />
        <path d="M70 56h40M90 46v20" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-accent" />
        <path d="M60 106l-10 30h80l-10-30" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="72" cy="122" r="5" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="108" cy="122" r="5" stroke="currentColor" strokeWidth="2.5" />
      </svg>
      <p className="max-w-md text-lg text-ink">Nothing to play yet. The first game is being vibed into existence.</p>
    </div>
  )
}
