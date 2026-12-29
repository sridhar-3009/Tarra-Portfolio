import React, { useEffect, useRef, useState } from 'react'
import { GameFrame, useBest } from './kit'

const TIME = 30
const LIFE = 1300

export default function TargetPractice() {
  const [status, setStatus] = useState('ready')
  const [targets, setTargets] = useState([])
  const [hits, setHits] = useState(0)
  const [shots, setShots] = useState(0)
  const [time, setTime] = useState(TIME)
  const [best, submitBest] = useBest('target-practice')
  const hitsRef = useRef(0)
  const nextId = useRef(0)
  const startedAt = useRef(0)

  const start = () => {
    hitsRef.current = 0
    setHits(0)
    setShots(0)
    setTime(TIME)
    setTargets([])
    startedAt.current = performance.now()
    setStatus('playing')
  }

  useEffect(() => {
    if (status !== 'playing') return undefined
    const spawn = () => {
      const elapsed = (performance.now() - startedAt.current) / 1000
      const size = Math.max(7, 13 - elapsed * 0.18) // % of the box width
      setTargets((ts) => [
        ...ts.filter((t) => performance.now() - t.born < LIFE),
        { id: nextId.current++, x: 6 + Math.random() * 88, y: 8 + Math.random() * 84, size, born: performance.now() },
      ])
    }
    spawn()
    const sp = setInterval(spawn, 620)
    const clean = setInterval(() => setTargets((ts) => ts.filter((t) => performance.now() - t.born < LIFE)), 120)
    const clock = setInterval(() => {
      const left = Math.max(0, TIME - Math.floor((performance.now() - startedAt.current) / 1000))
      setTime(left)
      if (left <= 0) {
        submitBest(hitsRef.current)
        setTargets([])
        setStatus('over')
      }
    }, 200)
    return () => {
      clearInterval(sp)
      clearInterval(clean)
      clearInterval(clock)
    }
  }, [status, submitBest])

  const accuracy = shots ? Math.round((hits / shots) * 100) : 100

  return (
    <GameFrame
      score={hits}
      scoreLabel="Hits"
      best={best}
      status={status}
      onStart={start}
      ready="Hit as many targets as you can in 30 seconds. They shrink as you go."
      over={`${hits} hits, ${accuracy}% accuracy.`}
      maxWidth={720}
      extra={
        <span className="font-mono text-sm tabular-nums opacity-70">
          {accuracy}% · {time}s
        </span>
      }
    >
      <div
        className="relative aspect-[16/10] w-full cursor-crosshair select-none overflow-hidden"
        onPointerDown={(e) => {
          if (status !== 'playing') return
          e.preventDefault()
          setShots((s) => s + 1)
        }}
      >
        {targets.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-label="Target"
            onPointerDown={(e) => {
              e.stopPropagation()
              e.preventDefault()
              hitsRef.current += 1
              setHits(hitsRef.current)
              setShots((s) => s + 1)
              setTargets((ts) => ts.filter((x) => x.id !== t.id))
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: `${t.x}%`, top: `${t.y}%`, width: `${t.size}%`, aspectRatio: '1', animation: `vibe-target ${LIFE}ms linear forwards` }}
          >
            <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
              <circle cx="20" cy="20" r="18" className="fill-paper stroke-ink" strokeWidth="2.5" />
              <circle cx="20" cy="20" r="12" className="fill-accent stroke-ink" strokeWidth="2" />
              <circle cx="20" cy="20" r="5" className="fill-paper stroke-ink" strokeWidth="2" />
            </svg>
          </button>
        ))}
        <style>{'@keyframes vibe-target{0%{transform:translate(-50%,-50%) scale(.3)}15%{transform:translate(-50%,-50%) scale(1)}80%{transform:translate(-50%,-50%) scale(1)}100%{transform:translate(-50%,-50%) scale(0)}}'}</style>
      </div>
    </GameFrame>
  )
}
