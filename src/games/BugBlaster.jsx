import React, { useEffect, useRef, useState } from 'react'
import { GameFrame, drawBug, rgba, toCanvas, useBest, useCanvas, useKeys, useLoop, useThemeRef } from './kit'

const W = 480
const H = 640
const SY = H - 60

function fresh() {
  const stars = Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 20 + Math.random() * 60 }))
  return { sx: W / 2, target: null, bullets: [], enemies: [], sparks: [], stars, fireCd: 0, spawnCd: 1, t: 0, score: 0, lives: 3, hurt: 0, keys: {} }
}

export default function BugBlaster() {
  const theme = useThemeRef()
  const [canvasRef, ctxRef] = useCanvas(W, H)
  const [status, setStatus] = useState('ready')
  const [hud, setHud] = useState({ score: 0, lives: 3 })
  const [best, submitBest] = useBest('bug-blaster')
  const s = useRef(fresh())

  const sync = () => setHud({ score: s.current.score, lives: s.current.lives })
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
    ctx.fillStyle = rgba(th.ink, 0.35)
    for (const p of st.stars) ctx.fillRect(p.x, p.y, 2, 2)
    ctx.fillStyle = rgba(th.accent)
    for (const b of st.bullets) {
      ctx.beginPath()
      ctx.roundRect(b.x - 2, b.y - 8, 4, 14, 2)
      ctx.fill()
    }
    for (const e of st.enemies) drawBug(ctx, e.x, e.y, e.r, e.tough ? rgba(th.highlight) : rgba(th.accent), rgba(th.ink))
    for (const p of st.sparks) {
      ctx.fillStyle = rgba(th.ink, Math.max(0, p.life / 0.5))
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4)
    }
    // ship
    if (!(st.hurt > 0 && Math.floor(st.t * 12) % 2 === 0)) {
      ctx.save()
      ctx.translate(st.sx, SY)
      ctx.fillStyle = rgba(th.paper)
      ctx.strokeStyle = rgba(th.ink)
      ctx.lineWidth = 3
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(0, -24)
      ctx.lineTo(18, 16)
      ctx.lineTo(0, 8)
      ctx.lineTo(-18, 16)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = rgba(th.accent)
      ctx.beginPath()
      ctx.moveTo(-6, 14)
      ctx.lineTo(0, 22 + Math.sin(st.t * 40) * 4)
      ctx.lineTo(6, 14)
      ctx.fill()
      ctx.restore()
    }
  }

  useLoop((dt) => {
    const st = s.current
    st.t += dt
    st.hurt = Math.max(0, st.hurt - dt)
    if (st.keys.ArrowLeft || st.keys.a || st.keys.A) st.sx -= 380 * dt
    if (st.keys.ArrowRight || st.keys.d || st.keys.D) st.sx += 380 * dt
    if (st.target != null) st.sx += (st.target - st.sx) * Math.min(1, dt * 14)
    st.sx = Math.max(20, Math.min(W - 20, st.sx))
    for (const p of st.stars) {
      p.y += p.v * dt
      if (p.y > H) { p.y = 0; p.x = Math.random() * W }
    }
    st.fireCd -= dt
    if (st.fireCd <= 0) {
      st.bullets.push({ x: st.sx, y: SY - 26 })
      st.fireCd = 0.2
    }
    for (const b of st.bullets) b.y -= 620 * dt
    st.bullets = st.bullets.filter((b) => b.y > -20)
    const level = 1 + st.t / 25
    st.spawnCd -= dt
    if (st.spawnCd <= 0) {
      const tough = Math.random() < Math.min(0.35, 0.05 * level)
      st.enemies.push({ x: 30 + Math.random() * (W - 60), y: -20, r: tough ? 18 : 14, hp: tough ? 3 : 1, tough, vy: 70 + Math.random() * 40 * level, wob: Math.random() * 6, amp: Math.random() < 0.4 ? 60 : 0, x0: 0 })
      st.enemies[st.enemies.length - 1].x0 = st.enemies[st.enemies.length - 1].x
      st.spawnCd = Math.max(0.28, 1.05 - level * 0.12) * (0.7 + Math.random() * 0.6)
    }
    for (const e of st.enemies) {
      e.y += e.vy * dt
      if (e.amp) e.x = Math.max(20, Math.min(W - 20, e.x0 + Math.sin(st.t * 2 + e.wob) * e.amp))
    }
    let changed = false
    for (const e of st.enemies) {
      for (const b of st.bullets) {
        if (!b.dead && Math.hypot(b.x - e.x, b.y - e.y) < e.r + 4) {
          b.dead = true
          e.hp -= 1
          if (e.hp <= 0) {
            e.dead = true
            st.score += e.tough ? 30 : 10
            changed = true
            for (let i = 0; i < 8; i++) {
              const a = Math.random() * Math.PI * 2
              st.sparks.push({ x: e.x, y: e.y, vx: Math.cos(a) * 140, vy: Math.sin(a) * 140, life: 0.5 })
            }
          }
          break
        }
      }
      if (!e.dead && st.hurt <= 0 && Math.hypot(st.sx - e.x, SY - e.y) < e.r + 14) {
        e.dead = true
        st.lives -= 1
        st.hurt = 1.2
        changed = true
      }
      if (!e.dead && e.y > H + 20) {
        e.dead = true
        st.lives -= 1
        st.hurt = Math.max(st.hurt, 0.4)
        changed = true
      }
    }
    st.enemies = st.enemies.filter((e) => !e.dead)
    st.bullets = st.bullets.filter((b) => !b.dead)
    for (const p of st.sparks) {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.life -= dt
    }
    st.sparks = st.sparks.filter((p) => p.life > 0)
    if (changed) sync()
    if (st.lives <= 0) {
      submitBest(st.score)
      setStatus('over')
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
    <GameFrame
      score={hud.score}
      best={best}
      status={status}
      onStart={start}
      ready="Bugs incoming. Your ship fires on its own, you just steer."
      over="The bugs made it to production."
      maxWidth={480}
      extra={<span className="font-mono text-sm opacity-70">Lives {Math.max(0, hud.lives)}</span>}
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
