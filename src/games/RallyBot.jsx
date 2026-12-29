import React, { useEffect, useRef, useState } from 'react'
import { GameFrame, rgba, toCanvas, useBest, useCanvas, useKeys, useLoop, useThemeRef } from './kit'

const W = 420
const H = 620
const PW = 84
const PH = 12
const R = 8
const WIN = 7

function serve(st, towardsPlayer) {
  st.bx = W / 2
  st.by = H / 2
  const a = (Math.random() - 0.5) * 0.9
  st.speed = 320
  st.vx = Math.sin(a) * st.speed
  st.vy = (towardsPlayer ? 1 : -1) * Math.cos(a) * st.speed
  st.pause = 0.7
  st.rally = 0
}

function fresh() {
  const st = { px: W / 2 - PW / 2, bot: W / 2 - PW / 2, you: 0, them: 0, keys: {}, bestRally: 0, target: null }
  serve(st, true)
  return st
}

export default function RallyBot() {
  const theme = useThemeRef()
  const [canvasRef, ctxRef] = useCanvas(W, H)
  const [status, setStatus] = useState('ready')
  const [hud, setHud] = useState({ you: 0, them: 0 })
  const [best, submitBest] = useBest('rally-bot')
  const s = useRef(fresh())

  const start = () => {
    s.current = fresh()
    setHud({ you: 0, them: 0 })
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
    ctx.strokeStyle = rgba(th.ink, 0.25)
    ctx.lineWidth = 2
    ctx.setLineDash([10, 10])
    ctx.beginPath()
    ctx.moveTo(0, H / 2)
    ctx.lineTo(W, H / 2)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = rgba(th.ink, 0.12)
    ctx.font = 'bold 96px "Bricolage Grotesque", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(String(st.them), W / 2, H / 2 - 60)
    ctx.fillText(String(st.you), W / 2 + 0, H / 2 + 130)
    ctx.textAlign = 'left'
    ctx.fillStyle = rgba(th.accent)
    ctx.beginPath()
    ctx.roundRect(st.bot, 24, PW, PH, 6)
    ctx.fill()
    ctx.fillStyle = rgba(th.ink)
    ctx.beginPath()
    ctx.roundRect(st.px, H - 24 - PH, PW, PH, 6)
    ctx.fill()
    ctx.fillStyle = rgba(th.highlight)
    ctx.strokeStyle = rgba(th.ink)
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(st.bx, st.by, R, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = rgba(th.ink, 0.6)
    ctx.font = '12px "JetBrains Mono", monospace'
    ctx.fillText('bot', 10, 18)
    ctx.fillText('you', 10, H - 6)
  }

  const point = (st, youScored) => {
    if (youScored) st.you += 1
    else st.them += 1
    setHud({ you: st.you, them: st.them })
    if (st.you >= WIN || st.them >= WIN) {
      submitBest(st.bestRally)
      setStatus('over')
      return
    }
    serve(st, !youScored)
  }

  useLoop((dt) => {
    const st = s.current
    if (st.keys.ArrowLeft || st.keys.a || st.keys.A) st.px -= 480 * dt
    if (st.keys.ArrowRight || st.keys.d || st.keys.D) st.px += 480 * dt
    if (st.target != null) st.px += (st.target - PW / 2 - st.px) * Math.min(1, dt * 18)
    st.px = Math.max(0, Math.min(W - PW, st.px))
    // bot: follows the ball with a speed limit, and gets a little sharper as the score rises
    const botSpeed = 250 + (st.you + st.them) * 14
    const aim = st.vy < 0 ? st.bx - PW / 2 : W / 2 - PW / 2
    st.bot += Math.max(-botSpeed * dt, Math.min(botSpeed * dt, aim - st.bot))
    st.bot = Math.max(0, Math.min(W - PW, st.bot))
    if (st.pause > 0) {
      st.pause -= dt
      draw()
      return
    }
    const steps = 3
    for (let i = 0; i < steps; i++) {
      const h = dt / steps
      st.bx += st.vx * h
      st.by += st.vy * h
      if (st.bx < R || st.bx > W - R) {
        st.vx = -st.vx
        st.bx = Math.max(R, Math.min(W - R, st.bx))
      }
      const hitPaddle = (x, y, dir) => {
        const rel = (st.bx - (x + PW / 2)) / (PW / 2)
        st.speed = Math.min(760, st.speed * 1.06)
        const a = Math.max(-1, Math.min(1, rel)) * 1.0
        st.vx = Math.sin(a) * st.speed
        st.vy = dir * Math.cos(a) * st.speed
        st.by = y
        st.rally += 1
        st.bestRally = Math.max(st.bestRally, st.rally)
      }
      if (st.vy > 0 && st.by + R >= H - 24 - PH && st.by + R <= H - 24 + 6 && st.bx > st.px - R && st.bx < st.px + PW + R) hitPaddle(st.px, H - 24 - PH - R, -1)
      if (st.vy < 0 && st.by - R <= 24 + PH && st.by - R >= 24 - 6 && st.bx > st.bot - R && st.bx < st.bot + PW + R) hitPaddle(st.bot, 24 + PH + R, 1)
      if (st.by > H + R) return point(st, false)
      if (st.by < -R) return point(st, true)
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

  const won = hud.you > hud.them
  return (
    <GameFrame
      score={`${hud.you}–${hud.them}`}
      best={best}
      bestLabel="Longest rally"
      status={status}
      onStart={start}
      ready={`First to ${WIN} wins. The ball speeds up on every hit.`}
      over={won ? `You beat the bot ${hud.you}–${hud.them}.` : `The bot wins ${hud.them}–${hud.you}.`}
      maxWidth={420}
    >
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
