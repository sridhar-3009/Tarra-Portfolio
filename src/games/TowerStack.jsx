import React, { useEffect, useRef, useState } from 'react'
import { GameFrame, rgba, useBest, useCanvas, useKeys, useLoop, useThemeRef } from './kit'

const W = 400
const H = 600
const BH = 28
const BASE_W = 220

function fresh() {
  return {
    stack: [{ x: (W - BASE_W) / 2, w: BASE_W }],
    moving: { x: 0, w: BASE_W, dir: 1 },
    speed: 170,
    cam: 0,
    falling: [],
    score: 0,
    perfect: 0,
    t: 0,
  }
}

export default function TowerStack() {
  const theme = useThemeRef()
  const [canvasRef, ctxRef] = useCanvas(W, H)
  const [status, setStatus] = useState('ready')
  const [score, setScore] = useState(0)
  const [best, submitBest] = useBest('tower-stack')
  const s = useRef(fresh())

  const start = () => {
    s.current = fresh()
    setScore(0)
    setStatus('playing')
  }

  const drop = () => {
    const st = s.current
    const top = st.stack[st.stack.length - 1]
    const m = st.moving
    let left = Math.max(m.x, top.x)
    let right = Math.min(m.x + m.w, top.x + top.w)
    const level = st.stack.length
    if (right - left <= 0) {
      st.falling.push({ x: m.x, w: m.w, y: level, vy: 0 })
      st.moving = null
      submitBest(st.score)
      setStatus('over')
      return
    }
    if (Math.abs(m.x - top.x) < 5) {
      // perfect drop: snap, and grow back a little after a streak
      left = top.x
      right = top.x + top.w
      st.perfect += 1
      if (st.perfect >= 3 && top.w < BASE_W) {
        const grow = Math.min(12, BASE_W - top.w)
        left -= grow / 2
        right += grow / 2
      }
    } else {
      st.perfect = 0
      if (m.x < left) st.falling.push({ x: m.x, w: left - m.x, y: level, vy: 0 })
      if (m.x + m.w > right) st.falling.push({ x: right, w: m.x + m.w - right, y: level, vy: 0 })
    }
    st.stack.push({ x: left, w: right - left })
    st.score += 1
    setScore(st.score)
    st.speed = Math.min(420, st.speed + 9)
    const fromLeft = st.stack.length % 2 === 0
    st.moving = { x: fromLeft ? -20 : W - (right - left) + 20, w: right - left, dir: fromLeft ? 1 : -1 }
  }

  useKeys((e) => {
    if (!e.repeat && (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown')) drop()
  }, null, status === 'playing')

  const yOf = (level, cam) => H - 40 - (level + 1) * BH + cam

  const draw = () => {
    const ctx = ctxRef.current
    const th = theme.current
    if (!ctx || !th) return
    const st = s.current
    ctx.fillStyle = rgba(th.paper)
    ctx.fillRect(0, 0, W, H)
    const shades = [th.accent, th.highlight, th.ink]
    const block = (x, w, level, fill, alpha = 1) => {
      const y = yOf(level, st.cam)
      if (y > H || y < -BH) return
      ctx.fillStyle = rgba(fill, level % 3 === 2 ? 0.85 * alpha : alpha)
      ctx.strokeStyle = rgba(th.ink, alpha)
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.roundRect(x, y, w, BH - 3, 5)
      ctx.fill()
      ctx.stroke()
    }
    st.stack.forEach((b, i) => block(b.x, b.w, i, shades[i % 3]))
    for (const f of st.falling) {
      const y = yOf(f.y, st.cam) + (f.dy || 0)
      ctx.fillStyle = rgba(th.ink, 0.25)
      ctx.beginPath()
      ctx.roundRect(f.x, y, f.w, BH - 3, 5)
      ctx.fill()
    }
    if (st.moving) block(st.moving.x, st.moving.w, st.stack.length, shades[st.stack.length % 3])
    ctx.strokeStyle = rgba(th.ink)
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(0, H - 40 + st.cam - 3)
    ctx.lineTo(W, H - 40 + st.cam - 3)
    ctx.stroke()
    if (st.perfect >= 2) {
      ctx.fillStyle = rgba(th.accent)
      ctx.font = 'bold 14px "JetBrains Mono", monospace'
      ctx.textAlign = 'center'
      ctx.fillText(`perfect x${st.perfect}`, W / 2, 40)
      ctx.textAlign = 'left'
    }
  }

  useLoop((dt) => {
    const st = s.current
    st.t += dt
    if (st.moving) {
      st.moving.x += st.moving.dir * st.speed * dt
      if (st.moving.x + st.moving.w > W + 40) st.moving.dir = -1
      if (st.moving.x < -40) st.moving.dir = 1
    }
    const wantCam = Math.max(0, (st.stack.length - 12) * BH)
    st.cam += (wantCam - st.cam) * Math.min(1, dt * 6)
    for (const f of st.falling) {
      f.vy = (f.vy || 0) + 1600 * dt
      f.dy = (f.dy || 0) + f.vy * dt
    }
    st.falling = st.falling.filter((f) => (f.dy || 0) < H)
    draw()
  }, status === 'playing')

  // keep the last pieces falling after game over
  useLoop((dt) => {
    const st = s.current
    for (const f of st.falling) {
      f.vy = (f.vy || 0) + 1600 * dt
      f.dy = (f.dy || 0) + f.vy * dt
    }
    st.falling = st.falling.filter((f) => (f.dy || 0) < H)
    draw()
  }, status === 'over' && s.current.falling.length > 0)

  useEffect(() => {
    const id = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(id)
  })

  return (
    <GameFrame score={score} best={best} status={status} onStart={start} ready="Tap to drop each block. Only the overlap stays." over="The tower fell." maxWidth={400}>
      <canvas
        ref={canvasRef}
        className="block w-full touch-none select-none"
        style={{ aspectRatio: `${W} / ${H}` }}
        onPointerDown={(e) => {
          e.preventDefault()
          if (status === 'playing') drop()
        }}
      />
    </GameFrame>
  )
}
