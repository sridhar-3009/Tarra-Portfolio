import React, { useEffect, useRef, useState } from 'react'
import { DPad, GameFrame, rgba, useBest, useCanvas, useKeys, useLoop, useThemeRef } from './kit'

const S = 480
const START_TIME = 45
const KEYMAP = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' }
const DIR = { up: [0, -1, 0], right: [1, 0, 1], down: [0, 1, 2], left: [-1, 0, 3] } // dx, dy, wall index

// Recursive backtracker. Each cell keeps four walls: up, right, down, left.
function makeMaze(n) {
  const cells = Array.from({ length: n * n }, () => [true, true, true, true])
  const seen = new Array(n * n).fill(false)
  const stack = [0]
  seen[0] = true
  while (stack.length) {
    const c = stack[stack.length - 1]
    const x = c % n
    const y = Math.floor(c / n)
    const opts = Object.values(DIR).filter(([dx, dy]) => {
      const nx = x + dx
      const ny = y + dy
      return nx >= 0 && ny >= 0 && nx < n && ny < n && !seen[ny * n + nx]
    })
    if (!opts.length) {
      stack.pop()
      continue
    }
    const [dx, dy, wi] = opts[Math.floor(Math.random() * opts.length)]
    const nc = (y + dy) * n + (x + dx)
    cells[c][wi] = false
    cells[nc][(wi + 2) % 4] = false
    seen[nc] = true
    stack.push(nc)
  }
  return cells
}

function level(n, carry) {
  return { n, cells: makeMaze(n), x: 0, y: 0, ex: n - 1, ey: n - 1, trail: [[0, 0]], ...carry }
}

export default function MazeEscape() {
  const theme = useThemeRef()
  const [canvasRef, ctxRef] = useCanvas(S, S)
  const [status, setStatus] = useState('ready')
  const [hud, setHud] = useState({ score: 0, time: START_TIME })
  const [best, submitBest] = useBest('maze-escape')
  const s = useRef(level(6, { score: 0, time: START_TIME }))
  const touch = useRef(null)

  const start = () => {
    s.current = level(6, { score: 0, time: START_TIME })
    setHud({ score: 0, time: START_TIME })
    setStatus('playing')
  }

  const move = (d) => {
    const st = s.current
    if (status !== 'playing') return
    const [dx, dy, wi] = DIR[d]
    if (st.cells[st.y * st.n + st.x][wi]) return
    st.x += dx
    st.y += dy
    st.trail.push([st.x, st.y])
    if (st.x === st.ex && st.y === st.ey) {
      const score = st.score + 1
      const time = st.time + 6 + st.n * 0.5
      s.current = level(Math.min(20, st.n + 1), { score, time })
      setHud({ score, time: Math.ceil(time) })
    }
    draw()
  }

  useKeys((e) => KEYMAP[e.key] && move(KEYMAP[e.key]), null, status === 'playing')

  const draw = () => {
    const ctx = ctxRef.current
    const th = theme.current
    if (!ctx || !th) return
    const st = s.current
    const pad = 14
    const c = (S - pad * 2) / st.n
    ctx.fillStyle = rgba(th.paper)
    ctx.fillRect(0, 0, S, S)
    // exit
    ctx.fillStyle = rgba(th.highlight)
    ctx.fillRect(pad + st.ex * c + 2, pad + st.ey * c + 2, c - 4, c - 4)
    // trail
    ctx.strokeStyle = rgba(th.accent, 0.35)
    ctx.lineWidth = Math.max(3, c * 0.18)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    st.trail.forEach(([x, y], i) => {
      const px = pad + x * c + c / 2
      const py = pad + y * c + c / 2
      if (i) ctx.lineTo(px, py)
      else ctx.moveTo(px, py)
    })
    ctx.stroke()
    // walls
    ctx.strokeStyle = rgba(th.ink)
    ctx.lineWidth = Math.max(2, 5 - st.n * 0.15)
    ctx.beginPath()
    for (let y = 0; y < st.n; y++) {
      for (let x = 0; x < st.n; x++) {
        const w = st.cells[y * st.n + x]
        const x0 = pad + x * c
        const y0 = pad + y * c
        if (w[0]) { ctx.moveTo(x0, y0); ctx.lineTo(x0 + c, y0) }
        if (w[3]) { ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + c) }
        if (y === st.n - 1 && w[2]) { ctx.moveTo(x0, y0 + c); ctx.lineTo(x0 + c, y0 + c) }
        if (x === st.n - 1 && w[1]) { ctx.moveTo(x0 + c, y0); ctx.lineTo(x0 + c, y0 + c) }
      }
    }
    ctx.stroke()
    // you
    ctx.fillStyle = rgba(th.accent)
    ctx.strokeStyle = rgba(th.ink)
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(pad + st.x * c + c / 2, pad + st.y * c + c / 2, c * 0.3, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }

  useLoop((dt) => {
    const st = s.current
    st.time -= dt
    const t = Math.max(0, Math.ceil(st.time))
    if (t !== hud.time) setHud((h) => ({ ...h, time: t }))
    if (st.time <= 0) {
      submitBest(st.score)
      setStatus('over')
    }
  }, status === 'playing')

  useEffect(() => {
    const id = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(id)
  })

  return (
    <div>
      <GameFrame
        score={hud.score}
        scoreLabel="Mazes"
        best={best}
        status={status}
        onStart={start}
        ready="Reach the yellow square. Every maze you escape adds time and makes the next one bigger."
        over={`Out of time. You escaped ${hud.score} ${hud.score === 1 ? 'maze' : 'mazes'}.`}
        maxWidth={480}
        extra={<span className={`font-mono text-sm tabular-nums ${hud.time <= 10 ? 'text-accent' : 'opacity-70'}`}>{hud.time}s</span>}
      >
        <canvas
          ref={canvasRef}
          className="block aspect-square w-full touch-none"
          onTouchStart={(e) => {
            const t = e.touches[0]
            touch.current = { x: t.clientX, y: t.clientY }
          }}
          onTouchEnd={(e) => {
            if (!touch.current) return
            const t = e.changedTouches[0]
            const dx = t.clientX - touch.current.x
            const dy = t.clientY - touch.current.y
            touch.current = null
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return
            move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up')
          }}
        />
      </GameFrame>
      <DPad onDir={move} className="sm:hidden" />
    </div>
  )
}
