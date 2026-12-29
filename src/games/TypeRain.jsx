import React, { useEffect, useRef, useState } from 'react'
import { GameFrame, rgba, useBest, useCanvas, useLoop, useThemeRef } from './kit'

const W = 600
const H = 420
const WORDS = (
  'token prompt tensor vector kernel python docker deploy commit merge rebase branch epoch batch layer neuron ' +
  'dropout softmax sigmoid bayes prior sample model agent cache debug vibe ship lambda async query schema server ' +
  'pixel random gradient matrix scalar cluster dataset label loss optimiser momentum attention embedding transformer ' +
  'inference pipeline variance entropy posterior latent encoder decoder notebook refactor hotfix rollback'
).split(' ')

function fresh() {
  return { words: [], spawn: 0.4, t: 0, score: 0, lives: 3, flash: 0, pops: [] }
}

export default function TypeRain() {
  const theme = useThemeRef()
  const [canvasRef, ctxRef] = useCanvas(W, H)
  const [status, setStatus] = useState('ready')
  const [hud, setHud] = useState({ score: 0, lives: 3 })
  const [typed, setTyped] = useState('')
  const [best, submitBest] = useBest('type-rain')
  const s = useRef(fresh())
  const typedRef = useRef('')
  const input = useRef(null)

  const sync = () => setHud({ score: s.current.score, lives: s.current.lives })
  const start = () => {
    s.current = fresh()
    typedRef.current = ''
    setTyped('')
    sync()
    setStatus('playing')
    setTimeout(() => input.current?.focus(), 30)
  }

  const target = () => {
    const t = typedRef.current
    if (!t) return null
    let pick = null
    for (const w of s.current.words) if (w.text.startsWith(t) && (!pick || w.y > pick.y)) pick = w
    return pick
  }

  const onType = (value) => {
    const v = value.toLowerCase().replace(/[^a-z]/g, '')
    const prev = typedRef.current
    typedRef.current = v
    const w = target()
    if (!w && v) {
      // wrong letter: keep what was typed before it
      typedRef.current = prev
      s.current.flash = 0.2
    } else if (w && w.text === v) {
      s.current.words = s.current.words.filter((x) => x !== w)
      s.current.score += w.text.length
      s.current.pops.push({ x: w.x, y: w.y, text: `+${w.text.length}`, life: 0.6 })
      typedRef.current = ''
      sync()
    }
    setTyped(typedRef.current)
  }

  const draw = () => {
    const ctx = ctxRef.current
    const th = theme.current
    if (!ctx || !th) return
    const st = s.current
    ctx.fillStyle = rgba(th.paper)
    ctx.fillRect(0, 0, W, H)
    if (st.flash > 0) {
      ctx.fillStyle = rgba(th.accent, st.flash)
      ctx.fillRect(0, 0, W, H)
    }
    ctx.strokeStyle = rgba(th.accent)
    ctx.lineWidth = 2
    ctx.setLineDash([8, 8])
    ctx.beginPath()
    ctx.moveTo(0, H - 30)
    ctx.lineTo(W, H - 30)
    ctx.stroke()
    ctx.setLineDash([])
    const tgt = target()
    ctx.font = 'bold 20px "JetBrains Mono", monospace'
    ctx.textBaseline = 'middle'
    for (const w of st.words) {
      const width = ctx.measureText(w.text).width
      const x = Math.max(8, Math.min(W - width - 8, w.x - width / 2))
      if (w === tgt) {
        ctx.fillStyle = rgba(th.highlight)
        ctx.beginPath()
        ctx.roundRect(x - 6, w.y - 15, width + 12, 30, 8)
        ctx.fill()
        const done = typedRef.current.length
        ctx.fillStyle = rgba(th.accent)
        ctx.fillText(w.text.slice(0, done), x, w.y)
        ctx.fillStyle = rgba(th.ink)
        ctx.fillText(w.text.slice(done), x + ctx.measureText(w.text.slice(0, done)).width, w.y)
      } else {
        ctx.fillStyle = rgba(th.ink)
        ctx.fillText(w.text, x, w.y)
      }
    }
    ctx.font = 'bold 16px "JetBrains Mono", monospace'
    for (const p of st.pops) {
      ctx.fillStyle = rgba(th.accent, Math.max(0, p.life / 0.6))
      ctx.fillText(p.text, p.x, p.y)
    }
    ctx.textBaseline = 'alphabetic'
  }

  useLoop((dt) => {
    const st = s.current
    st.t += dt
    st.flash = Math.max(0, st.flash - dt)
    const level = 1 + st.t / 20
    st.spawn -= dt
    if (st.spawn <= 0) {
      const pool = WORDS.filter((w) => w.length <= 4 + level * 2 && !st.words.some((x) => x.text[0] === w[0]))
      const text = (pool.length ? pool : WORDS)[Math.floor(Math.random() * (pool.length || WORDS.length))]
      st.words.push({ text, x: 60 + Math.random() * (W - 120), y: -10, v: 26 + level * 9 + Math.random() * 12 })
      st.spawn = Math.max(0.75, 2.1 - level * 0.22)
    }
    for (const w of st.words) w.y += w.v * dt
    const missed = st.words.filter((w) => w.y > H - 30)
    if (missed.length) {
      st.words = st.words.filter((w) => w.y <= H - 30)
      st.lives -= missed.length
      st.flash = 0.35
      if (!target()) {
        typedRef.current = ''
        setTyped('')
      }
      sync()
      if (st.lives <= 0) {
        submitBest(st.score)
        setStatus('over')
      }
    }
    for (const p of st.pops) {
      p.y -= 40 * dt
      p.life -= dt
    }
    st.pops = st.pops.filter((p) => p.life > 0)
    draw()
  }, status === 'playing')

  useEffect(() => {
    const id = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(id)
  })

  return (
    <GameFrame
      score={hud.score}
      best={best}
      status={status}
      onStart={start}
      ready="Words are falling. Type them before they hit the line."
      over="Too many words got through."
      maxWidth={640}
      extra={<span className="font-mono text-sm opacity-70">Lives {Math.max(0, hud.lives)}</span>}
    >
      <canvas ref={canvasRef} className="block w-full" style={{ aspectRatio: `${W} / ${H}` }} onClick={() => input.current?.focus()} />
      <div className="border-t-2 border-ink p-3">
        <input
          ref={input}
          value={typed}
          onChange={(e) => onType(e.target.value)}
          disabled={status !== 'playing'}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          aria-label="Type the falling words"
          placeholder="type here…"
          className="w-full rounded-xl border-2 border-ink/30 bg-paper px-4 py-2.5 font-mono text-lg text-ink outline-none focus:border-accent"
        />
      </div>
    </GameFrame>
  )
}
