// eslint-disable-next-line no-unused-vars
import { lazy } from 'react'

// ─── Vibe Shitting ────────────────────────────────────────────────────────────
// Every game lives in its own file in this folder and is listed here.
// Each one only loads when someone opens its page.
//
//   {
//     slug: 'my-game',                     // URL: /vibe-shitting/my-game
//     title: 'My Game',
//     description: 'One line on what you do in it.',
//     date: '2026-12-29',
//     controls: 'Arrow keys to move, space to jump. Tap on mobile.',
//     Component: lazy(() => import('./MyGame')),
//   },

export const games = [
  // newest first
]

export function getGame(slug) {
  return games.find((g) => g.slug === slug)
}

