import React, { useEffect, useRef, useState } from 'react'
import { GameFrame, useBest } from './kit'

const TIME = 60
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1))

// Questions get harder as you get more right.
function question(level) {
  const kind = level < 4 ? rand(0, 1) : level < 10 ? rand(0, 2) : rand(0, 3)
  const big = Math.min(99, 9 + level * 4)
  if (kind === 0) {
    const a = rand(2, big)
    const b = rand(2, big)
    return { text: `${a} + ${b}`, answer: a + b }
  }
  if (kind === 1) {
    const a = rand(5, big + 5)
    const b = rand(1, a)
    return { text: `${a} − ${b}`, answer: a - b }
  }
  if (kind === 2) {
    const a = rand(2, Math.min(12, 4 + level))
    const b = rand(2, 12)
    return { text: `${a} × ${b}`, answer: a * b }
  }
  const b = rand(2, 12)
  const ans = rand(2, 12)
  return { text: `${b * ans} ÷ ${b}`, answer: ans }
}

export default function MathSprint() {
  const [status, setStatus] = useState('ready')
  const [q, setQ] = useState(() => question(0))
  const [value, setValue] = useState('')
  const [score, setScore] = useState(0)
  const [wrong, setWrong] = useState(0)
  const [time, setTime] = useState(TIME)
  const [shake, setShake] = useState(false)
  const [best, submitBest] = useBest('math-sprint')
  const input = useRef(null)
  const scoreRef = useRef(0)
  const startedAt = useRef(0)

  const start = () => {
    scoreRef.current = 0
    setScore(0)
    setWrong(0)
    setValue('')
    setQ(question(0))
    setTime(TIME)
    startedAt.current = performance.now()
    setStatus('playing')
    setTimeout(() => input.current?.focus(), 30)
  }

  useEffect(() => {
    if (status !== 'playing') return undefined
    const id = setInterval(() => {
      const left = Math.max(0, TIME - Math.floor((performance.now() - startedAt.current) / 1000))
      setTime(left)
      if (left <= 0) {
        submitBest(scoreRef.current)
        setStatus('over')
      }
    }, 200)
    return () => clearInterval(id)
  }, [status, submitBest])

  const onChange = (v) => {
    const clean = v.replace(/[^0-9]/g, '').slice(0, 4)
    setValue(clean)
    if (clean !== '' && Number(clean) === q.answer) {
      scoreRef.current += 1
      setScore(scoreRef.current)
      setQ(question(scoreRef.current))
      setValue('')
    }
  }

  const submit = (e) => {
    e.preventDefault()
    if (status !== 'playing' || value === '') return
    if (Number(value) !== q.answer) {
      setWrong((w) => w + 1)
      setShake(true)
      setTimeout(() => setShake(false), 300)
      setValue('')
    }
  }

  return (
    <GameFrame
      score={score}
      best={best}
      status={status}
      onStart={start}
      ready="60 seconds of mental maths. Right answers count the moment you type them."
      over={`${score} right, ${wrong} wrong.`}
      maxWidth={520}
      extra={<span className={`font-mono text-sm tabular-nums ${time <= 10 ? 'text-accent' : 'opacity-70'}`}>{time}s</span>}
    >
      <form onSubmit={submit} className="flex flex-col items-center gap-6 px-6 py-12">
        <p className={`font-display text-5xl font-extrabold tabular-nums text-ink sm:text-6xl ${shake ? 'animate-[vibe-shake_0.3s]' : ''}`} aria-live="polite">
          {q.text}
        </p>
        <input
          ref={input}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={status !== 'playing'}
          inputMode="numeric"
          autoComplete="off"
          aria-label="Your answer"
          placeholder="?"
          className="w-40 rounded-xl border-2 border-ink bg-paper px-4 py-3 text-center font-mono text-3xl text-ink outline-none focus:border-accent"
        />
        <p className="text-sm text-ink/70">Typed a wrong answer? Press Enter to clear it.</p>
        <style>{'@keyframes vibe-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}'}</style>
      </form>
    </GameFrame>
  )
}
