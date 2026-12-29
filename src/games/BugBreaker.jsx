import React, { useEffect, useRef, useState } from 'react'
import { GameFrame, rgba, toCanvas, useBest, useCanvas, useKeys, useLoop, useThemeRef } from './kit'

const W = 480
const H = 600
const PW = 92
const PH = 12
const PY = H - 44
const R = 7
const COLS = 8
const ROWS = 6
const GAP = 6
const BW = (W - 40 - GAP * (COLS - 1)) / COLS
const BH = 20

function makeBricks(level) {
  const bricks = []
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const tough = level > 1 && r < Math.min(ROWS, level - 1)
      bricks.push({ x: 20 + c * (BW + GAP), y: 70 + r * (BH + GAP), hp: tough ? 2 : 1, row: r })
    }
  }
  return bricks
}

function fresh(level = 1, score = 0, lives = 3) {
  return { px: W / 2 - PW / 2, bx: W / 2, by: PY - R - 1, vx: 0, vy: 0, stuck: true, wait: 0.7, bricks: makeBricks(level), level, score, lives, keys: {}, speed: 360 + (level - 1) * 40 }
}

export default function BugBreaker() {
  const theme = useThemeRef()
  const [canvasRef, ctxRef] = useCanvas(W, H)
  const [status, setStatus] = useState('ready')
  const [hud, setHud] = useState({ score: 0, lives: 3, level: 1 })
  const [best, submitBest] = useBest('bug-breaker')
  const s = useRef(fresh())

  const sync = () => setHud({ score: s.current.score, lives: s.current.lives, level: s.current.level })
  const start = () => {
    s.current = fresh()
    sync()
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
    const fills = [th.accent, th.accent, th.highlight, th.highlight, th.ink, th.ink]
    for (const b of st.bricks) {
      ctx.fillStyle = b.row >= 4 ? rgba(th.ink, 0.16) : rgba(fills[b.row])
      ctx.strokeStyle = rgba(th.ink)
      ctx.lineWidth = b.hp > 1 ? 3.5 : 2
      ctx.beginPath()
      ctx.roundRect(b.x, b.y, BW, BH, 5)
      ctx.fill()
      ctx.stroke()
      if (b.hp > 1) {
        ctx.beginPath()
        ctx.moveTo(b.x + 8, b.y + BH / 2)
        ctx.lineTo(b.x + BW - 8, b.y + BH / 2)
        ctx.stroke()
      }
    }
    ctx.fillStyle = rgba(th.ink)
    ctx.beginPath()
    ctx.roundRect(st.px, PY, PW, PH, 6)
    ctx.fill()
    ctx.fillStyle = rgba(th.accent)
    ctx.strokeStyle = rgba(th.ink)
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(st.bx, st.by, R, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = rgba(th.ink, 0.6)
    ctx.font = '12px "JetBrains Mono", monospace'
    ctx.fillText(`level ${st.level}`, 12, 30)
    ctx.textAlign = 'right'
    ctx.fillText(`${'●'.repeat(st.lives)}`, W - 12, 30)
    ctx.textAlign = 'left'
  }

  const launch = (st) => {
    const a = (-Math.PI / 2) + (Math.random() - 0.5) * 0.7
    st.vx = Math.cos(a) * st.speed
    st.vy = Math.sin(a) * st.speed
    st.stuck = false
  }

  const step = (st, dt) => {
    st.bx += st.vx * dt
    if (st.bx < R) { st.bx = R; st.vx = Math.abs(st.vx) }
    if (st.bx > W - R) { st.bx = W - R; st.vx = -Math.abs(st.vx) }
    for (const b of st.bricks) {
      if (b.hp > 0 && st.bx + R > b.x && st.bx - R < b.x + BW && st.by + R > b.y && st.by - R < b.y + BH) {
        st.vx = -st.vx
        st.bx += st.vx * dt
        hit(st, b)
        break
      }
    }
    st.by += st.vy * dt
    if (st.by < R) { st.by = R; st.vy = Math.abs(st.vy) }
    for (const b of st.bricks) {
      if (b.hp > 0 && st.bx + R > b.x && st.bx - R < b.x + BW && st.by + R > b.y && st.by - R < b.y + BH) {
        st.vy = -st.vy
        st.by += st.vy * dt
        hit(st, b)
        break
      }
    }
    // paddle
    if (st.vy > 0 && st.by + R >= PY && st.by + R <= PY + PH + 8 && st.bx > st.px - R && st.bx < st.px + PW + R) {
      const rel = (st.bx - (st.px + PW / 2)) / (PW / 2)
      const a = -Math.PI / 2 + Math.max(-1, Math.min(1, rel)) * 1.05
      const sp = Math.hypot(st.vx, st.vy)
      st.vx = Math.cos(a) * sp
      st.vy = Math.sin(a) * sp
      st.by = PY - R
    }
  }

  const hit = (st, b) => {
    b.hp -= 1
    st.score += b.hp > 0 ? 5 : 10
    st.bricks = st.bricks.filter((x) => x.hp > 0)
    const sp = Math.min(640, Math.hypot(st.vx, st.vy) * 1.01)
    const a = Math.atan2(st.vy, st.vx)
    st.vx = Math.cos(a) * sp
    st.vy = Math.sin(a) * sp
  }

  useLoop((dt) => {
    const st = s.current
    if (st.keys.ArrowLeft || st.keys.a || st.keys.A) st.px -= 520 * dt
    if (st.keys.ArrowRight || st.keys.d || st.keys.D) st.px += 520 * dt
    st.px = Math.max(0, Math.min(W - PW, st.px))
    const before = st.score
    if (st.stuck) {
      st.bx = st.px + PW / 2
      st.by = PY - R - 1
      st.wait -= dt
      if (st.wait <= 0) launch(st)
    } else {
      const n = 3
      for (let i = 0; i < n; i++) step(st, dt / n)
    }
    if (st.by > H + R) {
      st.lives -= 1
      if (st.lives <= 0) {
        submitBest(st.score)
        sync()
        setStatus('over')
        draw()
        return
      }
      st.stuck = true
      st.wait = 0.8
      sync()
    }
    if (st.bricks.length === 0) {
      s.current = fresh(st.level + 1, st.score, Math.min(5, st.lives + 1))
      s.current.px = st.px
      sync()
    } else if (st.score !== before) sync()
    draw()
  }, status === 'playing')

  useEffect(() => {
    const id = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(id)
  })

  const movePaddle = (e) => {
    if (status !== 'playing' || !canvasRef.current) return
    const p = toCanvas(e, canvasRef.current, W, H)
    s.current.px = Math.max(0, Math.min(W - PW, p.x - PW / 2))
  }

  return (
    <GameFrame
      score={hud.score}
      best={best}
      status={status}
      onStart={start}
      ready="Break every bug in the codebase."
      over="Out of lives. The bugs won."
      maxWidth={480}
      extra={<span className="font-mono text-sm opacity-70">Lives {hud.lives}</span>}
    >
      <canvas
        ref={canvasRef}
        className="block w-full touch-none"
        style={{ aspectRatio: `${W} / ${H}` }}
        onPointerMove={movePaddle}
        onPointerDown={movePaddle}
        onTouchMove={movePaddle}
      />
    </GameFrame>
  )
}
