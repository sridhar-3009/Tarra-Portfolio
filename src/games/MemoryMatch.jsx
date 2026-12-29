import React, { useEffect, useRef, useState } from 'react'
import { FiCloud, FiCoffee, FiCpu, FiDatabase, FiGitBranch, FiTerminal, FiWifi, FiZap } from 'react-icons/fi'
import { GameFrame, shuffle, useBest } from './kit'

const ICONS = [
  ['cpu', FiCpu],
  ['database', FiDatabase],
  ['branch', FiGitBranch],
  ['terminal', FiTerminal],
  ['cloud', FiCloud],
  ['wifi', FiWifi],
  ['zap', FiZap],
  ['coffee', FiCoffee],
]

function deal() {
  return shuffle([...ICONS, ...ICONS]).map(([id, Icon], i) => ({ key: i, id, Icon, open: false, done: false }))
}

export default function MemoryMatch() {
  const [status, setStatus] = useState('ready')
  const [cards, setCards] = useState(deal)
  const [moves, setMoves] = useState(0)
  const [best, submitBest] = useBest('memory-match', true)
  const picked = useRef([])
  const lock = useRef(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const start = () => {
    clearTimeout(timer.current)
    picked.current = []
    lock.current = false
    setCards(deal())
    setMoves(0)
    setStatus('playing')
  }

  const flip = (i) => {
    if (status !== 'playing' || lock.current) return
    const c = cards[i]
    if (c.open || c.done) return
    const next = cards.map((x, k) => (k === i ? { ...x, open: true } : x))
    picked.current.push(i)
    if (picked.current.length < 2) {
      setCards(next)
      return
    }
    const [a, b] = picked.current
    picked.current = []
    const m = moves + 1
    setMoves(m)
    if (next[a].id === next[b].id) {
      const done = next.map((x, k) => (k === a || k === b ? { ...x, done: true } : x))
      setCards(done)
      if (done.every((x) => x.done)) {
        submitBest(m)
        timer.current = setTimeout(() => setStatus('over'), 600)
      }
    } else {
      setCards(next)
      lock.current = true
      timer.current = setTimeout(() => {
        setCards((cs) => cs.map((x, k) => (k === a || k === b ? { ...x, open: false } : x)))
        lock.current = false
      }, 750)
    }
  }

  return (
    <GameFrame
      score={moves}
      scoreLabel="Moves"
      best={best}
      bestLabel="Fewest"
      status={status}
      onStart={start}
      ready="Find all 8 pairs in as few moves as you can."
      over={`All pairs found in ${moves} moves.`}
      maxWidth={520}
    >
      <div className="grid grid-cols-4 gap-2.5 p-4 sm:gap-3 sm:p-6" style={{ perspective: 800 }}>
        {cards.map((c, i) => {
          const shown = c.open || c.done
          return (
            <button
              key={c.key}
              type="button"
              aria-label={shown ? c.id : 'Hidden card'}
              onClick={() => flip(i)}
              className="relative aspect-square"
            >
              <span
                className="absolute inset-0 transition-transform duration-300"
                style={{ transformStyle: 'preserve-3d', transform: shown ? 'rotateY(180deg)' : 'none' }}
              >
                <span className="absolute inset-0 flex items-center justify-center rounded-xl border-2 border-ink bg-ink [backface-visibility:hidden]">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className="text-paper/60" aria-hidden="true">
                    <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor" />
                  </svg>
                </span>
                <span
                  className={`absolute inset-0 flex items-center justify-center rounded-xl border-2 border-ink [backface-visibility:hidden] ${c.done ? 'bg-highlight text-on-highlight' : 'bg-paper text-ink'}`}
                  style={{ transform: 'rotateY(180deg)' }}
                >
                  <c.Icon className="h-1/2 w-1/2" strokeWidth={2} />
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </GameFrame>
  )
}
