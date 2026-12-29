import React, { useEffect, useRef, useState } from 'react'
import { GameFrame, useBest } from './kit'

const HOLES = 9
const TIME = 30

function BugSvg({ squashed }) {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-ink">
        {[-1, 1].map((s) => [18, 30, 42].map((y) => <line key={`${s}${y}`} x1={32 + s * 10} y1={y} x2={32 + s * 24} y2={y + 6} />))}
        <line x1="26" y1="12" x2="20" y2="4" />
        <line x1="38" y1="12" x2="44" y2="4" />
      </g>
      <ellipse cx="32" cy="32" rx="15" ry={squashed ? 10 : 19} className="fill-accent stroke-ink" strokeWidth="3" />
      <line x1="32" y1={squashed ? 22 : 13} x2="32" y2={squashed ? 42 : 51} className="stroke-ink" strokeWidth="3" />
      {squashed ? (
        <g className="stroke-ink" strokeWidth="2.5" strokeLinecap="round">
          <path d="M23 24l5 5M28 24l-5 5M36 24l5 5M41 24l-5 5" />
        </g>
      ) : (
        <g className="fill-ink">
          <circle cx="26" cy="22" r="2.8" />
          <circle cx="38" cy="22" r="2.8" />
        </g>
      )}
    </svg>
  )
}

export default function WhackABug() {
  const [status, setStatus] = useState('ready')
  const [score, setScore] = useState(0)
  const [time, setTime] = useState(TIME)
  const [holes, setHoles] = useState(() => Array(HOLES).fill(null)) // null | 'up' | 'hit'
  const [best, submitBest] = useBest('whack-a-bug')
  const timers = useRef([])
  const scoreRef = useRef(0)
  const timeRef = useRef(TIME)
  timeRef.current = time

  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  useEffect(() => clearTimers, [])

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))

  const start = () => {
    clearTimers()
    scoreRef.current = 0
    setScore(0)
    setTime(TIME)
    setHoles(Array(HOLES).fill(null))
    setStatus('playing')
  }

  // countdown
  useEffect(() => {
    if (status !== 'playing') return undefined
    const id = setInterval(() => {
      setTime((t) => {
        if (t <= 1) {
          clearInterval(id)
          clearTimers()
          submitBest(scoreRef.current)
          setStatus('over')
          setHoles(Array(HOLES).fill(null))
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [status, submitBest])

  // pop bugs, faster as time runs out
  useEffect(() => {
    if (status !== 'playing') return undefined
    let alive = true
    const pop = () => {
      if (!alive) return
      setHoles((h) => {
        const free = h.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0)
        if (!free.length) return h
        const i = free[Math.floor(Math.random() * free.length)]
        const next = [...h]
        next[i] = 'up'
        const elapsed = TIME - timeRef.current
        const stay = Math.max(420, 950 - elapsed * 18)
        later(() => setHoles((hh) => (hh[i] === 'up' ? hh.map((v, k) => (k === i ? null : v)) : hh)), stay)
        return next
      })
      const elapsed = TIME - timeRef.current
      later(pop, Math.max(260, 700 - elapsed * 14) * (0.7 + Math.random() * 0.6))
    }
    pop()
    return () => {
      alive = false
    }
  }, [status])


  const whack = (i) => {
    if (status !== 'playing' || holes[i] !== 'up') return
    scoreRef.current += 1
    setScore(scoreRef.current)
    setHoles((h) => h.map((v, k) => (k === i ? 'hit' : v)))
    later(() => setHoles((h) => h.map((v, k) => (k === i && v === 'hit' ? null : v))), 260)
  }

  return (
    <GameFrame
      score={score}
      best={best}
      status={status}
      onStart={start}
      ready="Bugs pop up. Squash them. You have 30 seconds."
      over="Time's up."
      maxWidth={520}
      extra={<span className="font-mono text-sm tabular-nums opacity-70">{time}s</span>}
    >
      <div className="grid select-none grid-cols-3 gap-3 p-4 sm:gap-5 sm:p-6">
        {holes.map((v, i) => (
          <button
            key={i}
            type="button"
            aria-label={v === 'up' ? 'Bug! Squash it' : 'Empty hole'}
            onPointerDown={(e) => {
              e.preventDefault()
              whack(i)
            }}
            className="relative aspect-square overflow-hidden rounded-2xl"
          >
            <span className="absolute inset-x-[8%] bottom-[8%] h-[30%] rounded-[50%] border-2 border-ink bg-ink/15" />
            <span
              className="absolute inset-x-[18%] bottom-[14%] h-[64%] transition-transform duration-150 ease-out"
              style={{ transform: v ? 'translateY(0)' : 'translateY(110%)' }}
            >
              <BugSvg squashed={v === 'hit'} />
            </span>
            <span className="absolute inset-x-0 bottom-0 h-[14%] bg-paper" />
          </button>
        ))}
      </div>
    </GameFrame>
  )
}
