import React, { useEffect, useRef, useState } from 'react'
import { GameFrame, rgba, useBest, useCanvas, useKeys, useLoop, useThemeRef } from './kit'

const W = 360
const H = 600
const LANES = 3
const LW = W / LANES
const CW = 54
const CH = 86
const PY = H - CH - 30

function fresh() {
  return { lane: 1, x: LW * 1.5, traffic: [], speed: 300, dist: 0, spawn: 0.6, score: 0 }
}

function drawCar(ctx, cx, y, body, line, you) {
  ctx.fillStyle = body
  ctx.strokeStyle = line
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(cx - CW / 2, y, CW, CH, 14)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = line
  // windscreen and rear window
  ctx.beginPath()
  ctx.roundRect(cx - CW / 2 + 9, y + (you ? 18 : 50), CW - 18, 16, 5)
  ctx.fill()
  ctx.globalAlpha = 0.5
  ctx.beginPath()
  ctx.roundRect(cx - CW / 2 + 11, y + (you ? 60 : 14), CW - 22, 10, 4)
  ctx.fill()
  ctx.globalAlpha = 1
}

export default function LaneRush() {
  const theme = useThemeRef()
  const [canvasRef, ctxRef] = useCanvas(W, H)
  const [status, setStatus] = useState('ready')
  const [score, setScore] = useState(0)
  const [best, submitBest] = useBest('lane-rush')
  const s = useRef(fresh())

  const start = () => {
    s.current = fresh()
    setScore(0)
    setStatus('playing')
  }
  const steer = (d) => {
    const st = s.current
    st.lane = Math.max(0, Math.min(LANES - 1, st.lane + d))
  }

  useKeys(
    (e) => {
      if (e.repeat) return
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') steer(-1)
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') steer(1)
    },
    null,
    status === 'playing',
  )

  const draw = () => {
    const ctx = ctxRef.current
    const th = theme.current
    if (!ctx || !th) return
    const st = s.current
    ctx.fillStyle = rgba(th.paper)
    ctx.fillRect(0, 0, W, H)
    ctx.strokeStyle = rgba(th.ink, 0.35)
    ctx.lineWidth = 4
    ctx.setLineDash([34, 30])
    ctx.lineDashOffset = -(st.dist % 64)
    for (let i = 1; i < LANES; i++) {
      ctx.beginPath()
      ctx.moveTo(i * LW, 0)
      ctx.lineTo(i * LW, H)
      ctx.stroke()
    }
    ctx.setLineDash([])
    ctx.strokeStyle = rgba(th.ink)
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(3, 0)
    ctx.lineTo(3, H)
    ctx.moveTo(W - 3, 0)
    ctx.lineTo(W - 3, H)
    ctx.stroke()
    for (const c of st.traffic) drawCar(ctx, c.lane * LW + LW / 2, c.y, c.slow ? rgba(th.highlight) : rgba(th.accent), rgba(th.ink), false)
    drawCar(ctx, st.x, PY, rgba(th.paper), rgba(th.ink), true)
    ctx.fillStyle = rgba(th.ink, 0.7)
    ctx.font = '12px "JetBrains Mono", monospace'
    ctx.fillText(`${Math.round(st.speed / 3)} km/h`, 12, 22)
  }

  useLoop((dt) => {
    const st = s.current
    st.speed = Math.min(900, st.speed + dt * 12)
    st.dist += st.speed * dt
    const want = st.lane * LW + LW / 2
    st.x += (want - st.x) * Math.min(1, dt * 16)
    st.spawn -= dt
    if (st.spawn <= 0) {
      // never block all three lanes in the same row
      const lanes = [0, 1, 2].sort(() => Math.random() - 0.5)
      const count = Math.random() < Math.min(0.5, st.speed / 1600) ? 2 : 1
      for (let i = 0; i < count; i++) {
        const slow = Math.random() < 0.3
        st.traffic.push({ lane: lanes[i], y: -CH - i * 10, v: slow ? 0.34 : 0.26, slow })
      }
      st.spawn = Math.max(0.42, 1.1 - st.speed / 1400) * (0.75 + Math.random() * 0.5)
    }
    for (const c of st.traffic) c.y += st.speed * (1 - c.v) * dt
    st.traffic = st.traffic.filter((c) => c.y < H + 20)
    for (const c of st.traffic) {
      const cx = c.lane * LW + LW / 2
      if (Math.abs(cx - st.x) < CW - 8 && c.y + CH - 8 > PY && c.y < PY + CH - 8) {
        const sc = Math.floor(st.dist / 100)
        setScore(sc)
        submitBest(sc)
        setStatus('over')
        draw()
        return
      }
    }
    const sc = Math.floor(st.dist / 100)
    if (sc !== st.score) {
      st.score = sc
      setScore(sc)
    }
    draw()
  }, status === 'playing')

  useEffect(() => {
    const id = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(id)
  })

  return (
    <GameFrame score={score} best={best} status={status} onStart={start} ready="Weave through traffic. It only gets faster." over="Crashed." maxWidth={380}>
      <canvas
        ref={canvasRef}
        className="block w-full touch-none select-none"
        style={{ aspectRatio: `${W} / ${H}` }}
        onPointerDown={(e) => {
          e.preventDefault()
          if (status !== 'playing') return
          const r = e.currentTarget.getBoundingClientRect()
          steer(e.clientX - r.left < r.width / 2 ? -1 : 1)
        }}
      />
    </GameFrame>
  )
}
