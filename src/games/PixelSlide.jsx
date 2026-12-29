import React, { useState } from 'react'
import { GameFrame, useBest, useKeys } from './kit'

const N = 4
const SOLVED = [...Array.from({ length: N * N - 1 }, (_, i) => i + 1), 0]

const neighbours = (i) => {
  const r = Math.floor(i / N)
  const c = i % N
  return [r > 0 && i - N, r < N - 1 && i + N, c > 0 && i - 1, c < N - 1 && i + 1].filter((x) => x !== false)
}

// Shuffle by making random legal moves from the solved board, so it is always solvable.
function scramble() {
  const b = [...SOLVED]
  let blank = b.indexOf(0)
  let prev = -1
  for (let k = 0; k < 220; k++) {
    const opts = neighbours(blank).filter((x) => x !== prev)
    const j = opts[Math.floor(Math.random() * opts.length)]
    ;[b[blank], b[j]] = [b[j], b[blank]]
    prev = blank
    blank = j
  }
  return b.join() === SOLVED.join() ? scramble() : b
}

export default function PixelSlide() {
  const [status, setStatus] = useState('ready')
  const [board, setBoard] = useState(SOLVED)
  const [moves, setMoves] = useState(0)
  const [best, submitBest] = useBest('pixel-slide', true)

  const start = () => {
    setBoard(scramble())
    setMoves(0)
    setStatus('playing')
  }

  const slide = (i) => {
    if (status !== 'playing') return
    const blank = board.indexOf(0)
    if (!neighbours(blank).includes(i)) return
    const b = [...board]
    ;[b[blank], b[i]] = [b[i], b[blank]]
    const m = moves + 1
    setBoard(b)
    setMoves(m)
    if (b.join() === SOLVED.join()) {
      submitBest(m)
      setTimeout(() => setStatus('over'), 350)
    }
  }

  // Arrow keys move the tile next to the gap into it.
  useKeys(
    (e) => {
      const blank = board.indexOf(0)
      const r = Math.floor(blank / N)
      const c = blank % N
      const map = {
        ArrowUp: r < N - 1 && blank + N,
        ArrowDown: r > 0 && blank - N,
        ArrowLeft: c < N - 1 && blank + 1,
        ArrowRight: c > 0 && blank - 1,
      }
      if (map[e.key] !== undefined && map[e.key] !== false) slide(map[e.key])
    },
    null,
    status === 'playing',
  )

  return (
    <GameFrame
      score={moves}
      scoreLabel="Moves"
      best={best}
      bestLabel="Fewest"
      status={status}
      onStart={start}
      ready="Put the tiles back in order, 1 to 15."
      over={`Solved in ${moves} moves.`}
      maxWidth={440}
    >
      <div className="relative m-4 aspect-square sm:m-5">
        {board.map((v, i) =>
          v === 0 ? null : (
            <button
              key={v}
              type="button"
              aria-label={`Tile ${v}`}
              onClick={() => slide(board.indexOf(v))}
              className={`absolute flex items-center justify-center rounded-xl border-2 border-ink font-display text-2xl font-extrabold transition-all duration-150 sm:text-3xl ${
                v === i + 1 ? 'bg-highlight text-on-highlight' : 'bg-paper text-ink hover:bg-ink/5'
              }`}
              style={{
                width: `calc(${100 / N}% - 8px)`,
                height: `calc(${100 / N}% - 8px)`,
                left: `calc(${(board.indexOf(v) % N) * (100 / N)}% + 4px)`,
                top: `calc(${Math.floor(board.indexOf(v) / N) * (100 / N)}% + 4px)`,
              }}
            >
              {v}
            </button>
          ),
        )}
      </div>
    </GameFrame>
  )
}
