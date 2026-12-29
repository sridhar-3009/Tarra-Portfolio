import React, { Suspense } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link, useParams } from 'react-router-dom'
import { getGame } from '../games'
import NotFound from './NotFound'

export default function GamePage() {
  const { slug } = useParams()
  const game = getGame(slug)
  if (!game) return <NotFound />
  const { Component } = game

  return (
    <div className="space-y-8">
      <Helmet>
        <title>{game.title} · Vibe Shitting · Sai Sridhar Tarra</title>
        <meta name="description" content={game.description} />
      </Helmet>

      <header>
        <Link to="/vibe-shitting" className="text-ink/70 hover:text-ink">← All games</Link>
        <h1 className="mt-4 font-display font-extrabold text-ink text-[clamp(2.25rem,1.4rem+2.8vw,3.5rem)] leading-[1.05]">
          {game.title}
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-ink">{game.description}</p>
        {game.controls && <p className="mt-2 text-ink/70">{game.controls}</p>}
      </header>

      <Suspense fallback={<p className="py-20 text-center text-ink/70">Loading game…</p>}>
        <Component />
      </Suspense>
    </div>
  )
}
