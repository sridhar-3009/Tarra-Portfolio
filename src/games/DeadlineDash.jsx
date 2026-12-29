import React, { useEffect, useRef, useState } from 'react'
import { GameFrame, drawBug, rgba, useBest, useCanvas, useKeys, useLoop, useThemeRef } from './kit'

const W = 640
const H = 240
const GROUND = 200
const PX = 90
const PW = 30
const PH = 40
const GRAVITY = 2300
const JUMP = 780

function fresh() {
  return { y: GROUND - PH, vy: 0, onGround: true, obstacles: [], speed: 330, dist: 0, nextGap: 380, t: 0, clouds: [{ x: 120, y: 50 }, { x: 420, y: 80 }, { x: 600, y: 40 }], jumpHeld: false }
}

export default function DeadlineDash() {
  const theme = useThemeRef()
  const [canvasRef, ctxRef] = useCanvas(W, H)
  const [status, setStatus] = useState('ready')
  const [score, setScore] = useState(0)
  const [best, submitBest] = useBest('deadline-dash')
  const s = useRef(fresh())

  const start = () => {
    s.current = fresh()
    setScore(0)
    setStatus('playing')
  }

  const jump = () => {
    const st = s.current
    st.jumpHeld = true
    if (st.onGround) {
      st.vy = -JUMP
      st.onGround = false
    }
  }
  const release = () => {
    const st = s.current
    st.jumpHeld = false
    if (st.vy < -300) st.vy = -300 // short hop when you let go early
  }

  useKeys(
    (e) => {
      if (e.repeat) return
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') jump()
    },
    (e) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') release()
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
    // clouds
    ctx.strokeStyle = rgba(th.ink, 0.25)
    ctx.lineWidth = 2
    for (const c of st.clouds) {
      ctx.beginPath()
      ctx.arc(c.x, c.y, 12, Math.PI, 0)
      ctx.arc(c.x + 18, c.y - 6, 14, Math.PI, 0)
      ctx.arc(c.x + 38, c.y, 11, Math.PI, 0)
      ctx.closePath()
      ctx.stroke()
    }
    // ground
    ctx.strokeStyle = rgba(th.ink)
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(0, GROUND)
    ctx.lineTo(W, GROUND)
    ctx.stroke()
    ctx.strokeStyle = rgba(th.ink, 0.3)
    ctx.lineWidth = 2
    const off = st.dist % 40
    for (let x = -off; x < W; x += 40) {
      ctx.beginPath()
      ctx.moveTo(x, GROUND + 14)
      ctx.lineTo(x + 14, GROUND + 14)
      ctx.stroke()
    }
    // obstacles
    for (const o of st.obstacles) {
      if (o.kind === 'bug') drawBug(ctx, o.x + o.w / 2, GROUND - o.h / 2, o.h / 2, rgba(th.accent), rgba(th.ink))
      else {
        ctx.fillStyle = rgba(th.highlight)
        ctx.strokeStyle = rgba(th.ink)
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.roundRect(o.x, GROUND - o.h, o.w, o.h, 4)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = rgba(th.ink)
        ctx.font = 'bold 10px "JetBrains Mono", monospace'
        ctx.save()
        ctx.translate(o.x + o.w / 2 + 3, GROUND - o.h / 2)
        ctx.rotate(-Math.PI / 2)
        ctx.textAlign = 'center'
        ctx.fillText('MEETING', 0, 0)
        ctx.restore()
      }
    }
    // runner: a little box with doodle eyes and running legs
    const y = st.y
    ctx.strokeStyle = rgba(th.ink)
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    const phase = st.onGround ? Math.sin(st.t * 22) * 7 : 4
    ctx.beginPath()
    ctx.moveTo(PX + 10, y + PH - 10)
    ctx.lineTo(PX + 10 + phase, y + PH)
    ctx.moveTo(PX + PW - 10, y + PH - 10)
    ctx.lineTo(PX + PW - 10 - phase, y + PH)
    ctx.stroke()
    ctx.fillStyle = rgba(th.paper)
    ctx.beginPath()
    ctx.roundRect(PX, y, PW, PH - 10, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = rgba(th.ink)
    ctx.beginPath()
    ctx.arc(PX + 12, y + 11, 3, 0, Math.PI * 2)
    ctx.arc(PX + 22, y + 11, 3, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = rgba(th.ink, 0.6)
    ctx.font = '12px "JetBrains Mono", monospace'
    ctx.textAlign = 'left'
    ctx.fillText(`${Math.floor(st.dist / 10)} m to the deadline`, 10, H - 12)
  }

  useLoop((dt) => {
    const st = s.current
    st.t += dt
    st.speed = Math.min(720, st.speed + dt * 9)
    const dx = st.speed * dt
    st.dist += dx
    // physics, with a lighter fall while jump is held
    const g = st.jumpHeld && st.vy < 0 ? GRAVITY * 0.62 : GRAVITY
    st.vy += g * dt
    st.y += st.vy * dt
    if (st.y >= GROUND - PH) {
      st.y = GROUND - PH
      st.vy = 0
      st.onGround = true
    }
    for (const c of st.clouds) {
      c.x -= dx * 0.2
      if (c.x < -60) c.x = W + Math.random() * 80
    }
    for (const o of st.obstacles) o.x -= dx
    st.obstacles = st.obstacles.filter((o) => o.x + o.w > -10)
    st.nextGap -= dx
    if (st.nextGap <= 0) {
      const tall = Math.random() < 0.3 && st.dist > 1500
      st.obstacles.push(tall ? { kind: 'meeting', x: W + 10, w: 24, h: 52 } : { kind: 'bug', x: W + 10, w: 30, h: 26 + Math.random() * 8 })
      st.nextGap = 260 + Math.random() * 300 + st.speed * 0.35
    }
    // collision (slightly forgiving box)
    const px1 = PX + 5
    const px2 = PX + PW - 5
    const py2 = st.y + PH - 2
    for (const o of st.obstacles) {
      if (px2 > o.x + 4 && px1 < o.x + o.w - 4 && py2 > GROUND - o.h + 4) {
        const sc = Math.floor(st.dist / 10)
        setScore(sc)
        submitBest(sc)
        setStatus('over')
        draw()
        return
      }
    }
    const sc = Math.floor(st.dist / 10)
    if (sc !== score) setScore(sc)
    draw()
  }, status === 'playing')

  useEffect(() => {
    const id = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(id)
  })

  return (
    <GameFrame score={score} best={best} status={status} onStart={start} ready="Jump the bugs. Make the deadline." over="Missed the deadline." maxWidth={720}>
      <canvas
        ref={canvasRef}
        className="block w-full touch-none select-none"
        style={{ aspectRatio: `${W} / ${H}` }}
        onPointerDown={(e) => {
          e.preventDefault()
          jump()
        }}
        onPointerUp={release}
        onPointerLeave={release}
      />
    </GameFrame>
  )
}
