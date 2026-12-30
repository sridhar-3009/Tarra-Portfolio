import React, { Suspense } from 'react'
import { Helmet } from 'react-helmet-async'
import { useParams } from 'react-router-dom'
import { games, getGame } from '../games'
import { PageHeader, PrevNext, Rise } from '../components/paper/page'
import NotFound from './NotFound'

export default function GamePage() {
  const { slug } = useParams()
  const game = getGame(slug)
  if (!game) return <NotFound />
  const { Component } = game
  const i = games.findIndex((g) => g.slug === game.slug)
  const prev = games[i - 1]
  const next = games[i + 1]
  const num = String(i + 1).padStart(2, '0')

  return (
    <div className="space-y-8">
      <Helmet>
        <title>{game.title} · Vibe Shitting · Sai Sridhar Tarra</title>
        <meta name="description" content={game.description} />
      </Helmet>

      <PageHeader
        size="md"
        ghost={num}
        crumbs={[{ to: '/', label: 'home' }, { to: '/vibe-shitting', label: 'vibe-shitting' }, { label: game.slug }]}
        kicker={`Experiment ${num} · ${game.genre}`}
        title={game.title}
        lede={game.description}
        meta={game.controls && <span className="normal-case">controls: {game.controls}</span>}
      />

      <Rise>
        <div className="rounded-[4px] border border-ink/15 bg-sheet p-3 shadow-[0_30px_70px_-40px_rgb(var(--c-ink)/0.45)] sm:p-6">
          <Suspense fallback={<p className="py-20 text-center font-mono text-sm text-ink/60">loading experiment…</p>}>
            <Component />
          </Suspense>
        </div>
      </Rise>

      <PrevNext
        prev={prev && { to: `/vibe-shitting/${prev.slug}`, kicker: '← previous', title: prev.title, sub: prev.genre }}
        next={next && { to: `/vibe-shitting/${next.slug}`, kicker: 'next →', title: next.title, sub: next.genre }}
      />
    </div>
  )
}
