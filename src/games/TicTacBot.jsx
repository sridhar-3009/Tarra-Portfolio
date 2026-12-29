import React, { useEffect, useRef, useState } from 'react'
import { Button } from './kit'

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
]

function winner(b) {
  for (const l of LINES) {
    const [a, c, d] = l
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { who: b[a], line: l }
  }
  return b.every(Boolean) ? { who: 'draw', line: [] } : null
}

// Classic minimax: the bot (O) maximises, you (X) minimise.
function minimax(b, turn, depth) {
  const w = winner(b)
  if (w) return w.who === 'O' ? 10 - depth : w.who === 'X' ? depth - 10 : 0
  const scores = []
  for (let i = 0; i < 9; i++) {
    if (b[i]) continue
    b[i] = turn
    scores.push(minimax(b, turn === 'O' ? 'X' : 'O', depth + 1))
    b[i] = null
  }
  return turn === 'O' ? Math.max(...scores) : Math.min(...scores)
}

function botMove(b, mode) {
  const free = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0)
  if (mode === 'chill' && Math.random() < 0.45) return free[Math.floor(Math.random() * free.length)]
  let best = -Infinity
  let moves = []
  for (const i of free) {
    b[i] = 'O'
    const s = minimax(b, 'X', 1)
    b[i] = null
    if (s > best) {
      best = s
      moves = [i]
    } else if (s === best) moves.push(i)
  }
  return moves[Math.floor(Math.random() * moves.length)]
}

const KEY = 'vibe-game-best:tic-tac-bot'
function loadTally() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || { win: 0, loss: 0, draw: 0 }
  } catch {
    return { win: 0, loss: 0, draw: 0 }
  }
}

function Mark({ v }) {
  if (v === 'X')
    return (
      <svg viewBox="0 0 40 40" className="h-3/5 w-3/5 text-ink" aria-hidden="true">
        <path d="M8 8l24 24M32 8L8 32" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      </svg>
    )
  if (v === 'O')
    return (
      <svg viewBox="0 0 40 40" className="h-3/5 w-3/5 text-accent" aria-hidden="true">
        <circle cx="20" cy="20" r="13" fill="none" stroke="currentColor" strokeWidth="5" />
      </svg>
    )
  return null
}

export default function TicTacBot() {
  const [board, setBoard] = useState(Array(9).fill(null))
  const [mode, setMode] = useState('chill')
  const [thinking, setThinking] = useState(false)
  const [tally, setTally] = useState(loadTally)
  const [youStart, setYouStart] = useState(true)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const result = winner(board)

  const record = (w) => {
    setTally((t) => {
      const next = { ...t, [w === 'X' ? 'win' : w === 'O' ? 'loss' : 'draw']: t[w === 'X' ? 'win' : w === 'O' ? 'loss' : 'draw'] + 1 }
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {
        /* private mode */
      }
      return next
    })
  }

  const botTurn = (b) => {
    setThinking(true)
    timer.current = setTimeout(() => {
      const nb = [...b]
      nb[botMove(nb, mode)] = 'O'
      setBoard(nb)
      setThinking(false)
      const w = winner(nb)
      if (w) record(w.who)
    }, 420)
  }

  const play = (i) => {
    if (board[i] || result || thinking) return
    const nb = [...board]
    nb[i] = 'X'
    setBoard(nb)
    const w = winner(nb)
    if (w) record(w.who)
    else botTurn(nb)
  }

  const reset = (starter = !youStart) => {
    clearTimeout(timer.current)
    setThinking(false)
    setYouStart(starter)
    const empty = Array(9).fill(null)
    setBoard(empty)
    if (!starter) botTurn(empty)
  }

  const message = result
    ? result.who === 'X'
      ? 'You beat the bot.'
      : result.who === 'O'
        ? 'The bot wins this one.'
        : 'Draw. Classic.'
    : thinking
      ? 'Bot is thinking…'
      : 'Your move. You are X.'

  return (
    <div className="mx-auto w-full max-w-[440px]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 font-mono text-sm text-ink">
        <span>
          Wins <b className="tabular-nums">{tally.win}</b>
          <span className="ml-3 opacity-70">Losses {tally.loss}</span>
          <span className="ml-3 opacity-70">Draws {tally.draw}</span>
        </span>
        <div className="flex overflow-hidden rounded-full border-2 border-ink text-xs font-semibold uppercase">
          {['chill', 'unbeatable'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m)
                clearTimeout(timer.current)
                setThinking(false)
                setBoard(Array(9).fill(null))
                setYouStart(true)
              }}
              className={`px-3 py-1.5 ${mode === m ? 'bg-ink text-paper' : 'text-ink'}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 rounded-2xl border-2 border-ink bg-paper p-3">
        {board.map((v, i) => {
          const inLine = result?.line.includes(i)
          return (
            <button
              key={i}
              type="button"
              aria-label={v ? `${v} in square ${i + 1}` : `Play square ${i + 1}`}
              onClick={() => play(i)}
              className={`flex aspect-square items-center justify-center rounded-xl border-2 border-ink/25 transition ${inLine ? 'bg-highlight' : 'hover:bg-ink/5'}`}
            >
              <Mark v={v} />
            </button>
          )
        })}
      </div>
      <div className="mt-4 flex items-center justify-between gap-4">
        <p className="font-display text-xl font-bold text-ink" aria-live="polite">{message}</p>
        <Button onClick={() => reset()}>{result ? 'Again' : 'Restart'}</Button>
      </div>
      <p className="mt-2 text-sm text-ink/70">Each new round swaps who goes first. Chill mode makes mistakes. Unbeatable mode can't lose, so a draw is a win.</p>
    </div>
  )
}
