import React, { useEffect, useRef, useState } from 'react'
import { GameFrame, rgba, toCanvas, useBest, useCanvas, useKeys, useLoop, useThemeRef } from './kit'

const W = 480
const H = 600
const PY = H - 50
const PR = 16
const ERRORS = ['null', 'NaN', '404', 'undefined', '500', 'OOM', 'segfault', 'timeout', 'KeyError', '418', 'deadlock', 'NullPointer']

function fresh() {
  return { x: W / 2, target: null, drops: [], spawn: 0.5, t: 0, keys: {}, score: 0 }
}

export default function ExceptionDodge() {
  const theme = useThemeRef()
  const [canvasRef, ctxRef] = useCanvas(W, H)
  const [status, setStatus] = useState('ready')
  const [score, setScore] = useState(0)
  const [best, submitBest] = useBest('exception-dodge')
  const s = useRef(fresh())

  const start = () => {
    s.current = fresh()
    setScore(0)
    setStatus('playing')
  }

  useKeys(
    (e) => {
      s.current.keys[e.key] = true
    },
    (e) => {
      s.current.keys[e.key] = false
    },
    status === 'playing',
  )

  const draw = () => {
    const ctx = ctxRef.current
    const th = theme.current
    if (!ctx || !th) return
    const st = s.current
    ctx.fillStyle = rgba(th.paper)
    ctx.fillRect(0, 0, W, H)
    ctx.font = 'bold 15px "JetBrains Mono", monospace'
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    for (const d of st.drops) {
      ctx.fillStyle = d.hot ? rgba(th.accent) : rgba(th.highlight)
      ctx.strokeStyle = rgba(th.ink)
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(d.x - d.w / 2, d.y - 14, d.w, 28, 7)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = rgba(th.ink)
      ctx.fillText(d.text, d.x, d.y + 1)
    }
    // you: a round doodle face
    ctx.fillStyle = rgba(th.paper)
    ctx.strokeStyle = rgba(th.ink)
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(st.x, PY, PR, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = rgba(th.ink)
    ctx.beginPath()
    ctx.arc(st.x - 5, PY - 3, 2.6, 0, Math.PI * 2)
    ctx.arc(st.x + 5, PY - 3, 2.6, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(st.x, PY + 4, 5, 0.15 * Math.PI, 0.85 * Math.PI)
    ctx.stroke()
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = rgba(th.ink, 0.6)
    ctx.font = '12px "JetBrains Mono", monospace'
    ctx.fillText(`uptime ${st.t.toFixed(1)}s`, 10, H - 10)
  }

  useLoop((dt) => {
    const st = s.current
    st.t += dt
    if (st.keys.ArrowLeft || st.keys.a || st.keys.A) st.x -= 400 * dt
    if (st.keys.ArrowRight || st.keys.d || st.keys.D) st.x += 400 * dt
    if (st.target != null) st.x += (st.target - st.x) * Math.min(1, dt * 12)
    st.x = Math.max(PR, Math.min(W - PR, st.x))
    const level = 1 + st.t / 12
    st.spawn -= dt
    if (st.spawn <= 0) {
      const text = ERRORS[Math.floor(Math.random() * ERRORS.length)]
      const w = 22 + text.length * 9.5
      const hot = Math.random() < Math.min(0.4, 0.08 * level)
      st.drops.push({ text, w, x: w / 2 + Math.random() * (W - w), y: -20, v: (120 + Math.random() * 70) * (0.8 + level * 0.22) * (hot ? 1.4 : 1), hot })
      st.spawn = Math.max(0.16, 0.75 - level * 0.07)
    }
    for (const d of st.drops) d.y += d.v * dt
    st.drops = st.drops.filter((d) => d.y < H + 30)
    // circle vs rounded box
    for (const d of st.drops) {
      const cx = Math.max(d.x - d.w / 2, Math.min(st.x, d.x + d.w / 2))
      const cy = Math.max(d.y - 14, Math.min(PY, d.y + 14))
      if (Math.hypot(st.x - cx, PY - cy) < PR - 2) {
        const sc = Math.floor(st.t * 10)
        setScore(sc)
        submitBest(sc)
        setStatus('over')
        draw()
        return
      }
    }
    const sc = Math.floor(st.t * 10)
    if (sc !== st.score) {
      st.score = sc
      if (sc % 5 === 0) setScore(sc)
    }
    draw()
  }, status === 'playing')

  useEffect(() => {
    const id = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(id)
  })

  const aim = (e) => {
    if (status !== 'playing' || !canvasRef.current) return
    s.current.target = toCanvas(e, canvasRef.current, W, H).x
  }

  return (
    <GameFrame score={score} best={best} status={status} onStart={start} ready="Errors are raining down. Don't catch any." over="Uncaught exception." maxWidth={480}>
      <canvas
        ref={canvasRef}
        className="block w-full touch-none"
        style={{ aspectRatio: `${W} / ${H}` }}
        onPointerMove={aim}
        onPointerDown={aim}
        onPointerLeave={() => {
          s.current.target = null
        }}
      />
    </GameFrame>
  )
}
