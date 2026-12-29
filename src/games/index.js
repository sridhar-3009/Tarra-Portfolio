import { lazy } from 'react'

// ─── Vibe Shitting ────────────────────────────────────────────────────────────
// Every game lives in its own file in this folder and is listed here.
// Each one only loads when someone opens its page.
//
//   {
//     slug: 'my-game',                     // URL: /vibe-shitting/my-game
//     title: 'My Game',
//     genre: 'Platformer',                 // shown next to the name in the list
//     description: 'One line on what you do in it.',
//     date: '2026-12-29',
//     controls: 'Arrow keys to move, space to jump. Tap on mobile.',
//     Component: lazy(() => import('./MyGame')),
//   },

export const games = [
  {
    slug: 'token-snake',
    title: 'Token Snake',
    genre: 'Snake',
    description: 'Eat tokens, grow your context window, and try not to bite your own tail.',
    date: '2026-12-29',
    controls: 'Arrow keys or WASD. On a phone, swipe or use the arrow buttons.',
    Component: lazy(() => import('./TokenSnake')),
  },
  {
    slug: 'deadline-dash',
    title: 'Deadline Dash',
    genre: 'Endless runner',
    description: 'Run for the deadline and jump over bugs and surprise meetings.',
    date: '2026-12-29',
    controls: 'Space, up arrow or tap to jump. Hold for a higher jump.',
    Component: lazy(() => import('./DeadlineDash')),
  },
  {
    slug: 'bug-breaker',
    title: 'Bug Breaker',
    genre: 'Brick breaker',
    description: 'Bounce the ball and smash every brick in the codebase.',
    date: '2026-12-29',
    controls: 'Move the mouse or drag your finger. Left and right arrows work too.',
    Component: lazy(() => import('./BugBreaker')),
  },
  {
    slug: 'bug-blaster',
    title: 'Bug Blaster',
    genre: 'Space shooter',
    description: 'Bugs fall from the sky. Your ship shoots on its own, you just steer.',
    date: '2026-12-29',
    controls: 'Move the mouse or drag your finger. Left and right arrows work too.',
    Component: lazy(() => import('./BugBlaster')),
  },
  {
    slug: 'whack-a-bug',
    title: 'Whack-a-Bug',
    genre: 'Whack-a-mole',
    description: 'Thirty seconds, nine holes, too many bugs.',
    date: '2026-12-29',
    controls: 'Click or tap the bugs.',
    Component: lazy(() => import('./WhackABug')),
  },
  {
    slug: 'memory-match',
    title: 'Memory Match',
    genre: 'Memory cards',
    description: 'Flip cards and find all eight pairs in as few moves as you can.',
    date: '2026-12-29',
    controls: 'Click or tap a card to flip it.',
    Component: lazy(() => import('./MemoryMatch')),
  },
  {
    slug: 'tic-tac-bot',
    title: 'Tic-Tac-Bot',
    genre: 'Tic-tac-toe',
    description: 'Play noughts and crosses against a bot. Chill mode is beatable. Unbeatable mode is not.',
    date: '2026-12-29',
    controls: 'Click or tap a square.',
    Component: lazy(() => import('./TicTacBot')),
  },
  {
    slug: 'type-rain',
    title: 'Type Rain',
    genre: 'Typing',
    description: 'AI and dev words fall from the sky. Type them before they land.',
    date: '2026-12-29',
    controls: 'Just type. Works best with a real keyboard.',
    Component: lazy(() => import('./TypeRain')),
  },
  {
    slug: 'tower-stack',
    title: 'Tower Stack',
    genre: 'Stacker',
    description: 'Drop sliding blocks on top of each other. Only the part that overlaps stays.',
    date: '2026-12-29',
    controls: 'Space or tap to drop.',
    Component: lazy(() => import('./TowerStack')),
  },
  {
    slug: 'echo-pads',
    title: 'Echo Pads',
    genre: 'Pattern memory',
    description: 'Watch the pads light up, then play the pattern back. It grows every round.',
    date: '2026-12-29',
    controls: 'Click or tap the pads. Turn the sound on for the full effect.',
    Component: lazy(() => import('./EchoPads')),
  },
]

export function getGame(slug) {
  return games.find((g) => g.slug === slug)
}
