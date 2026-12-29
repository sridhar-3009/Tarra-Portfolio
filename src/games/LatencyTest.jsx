import React, { useEffect, useRef, useState } from 'react'
import { Button, useBest } from './kit'

const ROUNDS = 5

export default function LatencyTest() {
  // phase: idle | wait | go | result | early | done
  const [phase, setPhase] = useState('idle')
  const [times, setTimes] = useState([])
  const [best, submitBest] = useBest('latency-test', true)
  const goAt = useRef(0)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const arm = () => {
    setPhase('wait')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      goAt.current = performance.now()
      setPhase('go')
    }, 1200 + Math.random() * 2800)
  }

  const press = () => {
    if (phase === 'idle' || phase === 'done') {
      setTimes([])
      arm()
    } else if (phase === 'wait') {
      clearTimeout(timer.current)
      setPhase('early')
    } else if (phase === 'go') {
      const ms = Math.round(performance.now() - goAt.current)
      const next = [...times, ms]
      setTimes(next)
      if (next.length >= ROUNDS) {
        const avg = Math.round(next.reduce((a, b) => a + b, 0) / next.length)
        submitBest(avg)
        setPhase('done')
      } else setPhase('result')
    } else if (phase === 'result' || phase === 'early') arm()
  }

  const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : null
  const last = times[times.length - 1]

  const look = {
    idle: ['bg-paper text-ink', 'Click or tap anywhere in this box to start.', `${ROUNDS} rounds. Wait for orange, then hit it as fast as you can.`],
    wait: ['bg-ink text-paper', 'Wait for it…', 'Not yet.'],
    go: ['bg-accent text-ink', 'NOW!', ''],
    result: ['bg-paper text-ink', `${last} ms`, `Round ${times.length} of ${ROUNDS}. Tap to go again.`],
    early: ['bg-highlight text-on-highlight', 'Too soon.', 'That one does not count. Tap to try again.'],
    done: ['bg-highlight text-on-highlight', `${avg} ms average`, `${verdict(avg)} Tap to try again.`],
  }[phase]

  return (
    <div className="mx-auto w-full max-w-[640px]">
      <div className="mb-3 flex items-center justify-between font-mono text-sm text-ink">
        <span>
          Average <b className="tabular-nums">{avg ?? '–'}</b> ms
          <span className="ml-4 opacity-70">Best <span className="tabular-nums">{best ?? '–'}</span> ms</span>
        </span>
        <span className="tabular-nums opacity-70">{times.join(' · ')}</span>
      </div>
      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault()
          press()
        }}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault()
            press()
          }
        }}
        className={`flex aspect-[16/10] w-full select-none flex-col items-center justify-center gap-3 rounded-2xl border-2 border-ink p-6 text-center transition-colors duration-75 ${look[0]}`}
      >
        <span className="font-display text-4xl font-extrabold sm:text-6xl">{look[1]}</span>
        {look[2] && <span className="max-w-sm text-base opacity-80 sm:text-lg">{look[2]}</span>}
      </button>
      {phase === 'done' && (
        <div className="mt-4 flex justify-end">
          <Button onClick={press}>Play again</Button>
        </div>
      )}
    </div>
  )
}

function verdict(ms) {
  if (ms < 200) return 'Cracked reflexes.'
  if (ms < 260) return 'Faster than most people.'
  if (ms < 330) return 'Pretty normal for a human.'
  return 'Might be time for a coffee.'
}
