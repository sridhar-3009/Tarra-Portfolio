import React, { useCallback, useEffect, useRef, useState } from 'react'

// ─── Shared bits for every game ──────────────────────────────────────────────

// Site colours as "r,g,b" strings, kept in sync with light/dark mode.
function readTheme() {
  const css = getComputedStyle(document.documentElement)
  const get = (name, fallback) => (css.getPropertyValue(name).trim() || fallback).split(/[\s,]+/).join(',')
  return {
    ink: get('--c-ink', '46 42 92'),
    paper: get('--c-paper', '253 251 246'),
    accent: get('--c-accent', '255 138 61'),
    highlight: get('--c-highlight', '255 224 140'),
  }
}

export function useThemeRef() {
  const ref = useRef(typeof document !== 'undefined' ? readTheme() : null)
  useEffect(() => {
    ref.current = readTheme()
    const obs = new MutationObserver(() => {
      ref.current = readTheme()
    })
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [])
  return ref
}

export const rgba = (rgb, a = 1) => `rgba(${rgb},${a})`

// Best score saved on this device.
export function useBest(id, lowerIsBetter = false) {
  const key = `vibe-game-best:${id}`
  const [best, setBest] = useState(() => {
    try {
      const v = localStorage.getItem(key)
      return v == null ? null : Number(v)
    } catch {
      return null
    }
  })
  const submit = useCallback(
    (score) => {
      setBest((prev) => {
        const better = prev == null || (lowerIsBetter ? score < prev : score > prev)
        if (!better) return prev
        try {
          localStorage.setItem(key, String(score))
        } catch {
          /* private mode */
        }
        return score
      })
    },
    [key, lowerIsBetter],
  )
  return [best, submit]
}

// requestAnimationFrame loop that runs while `running` is true. dt is in seconds.
export function useLoop(fn, running) {
  const fnRef = useRef(fn)
  fnRef.current = fn
  useEffect(() => {
    if (!running) return undefined
    let id
    let last = performance.now()
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      fnRef.current(dt)
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [running])
}

// A crisp canvas with a fixed logical size (W x H) that scales to its container.
export function useCanvas(W, H) {
  const ref = useRef(null)
  const ctxRef = useRef(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    c.width = W * dpr
    c.height = H * dpr
    const ctx = c.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctxRef.current = ctx
  }, [W, H])
  return [ref, ctxRef]
}

// Pointer position in the canvas's logical coordinates.
export function toCanvas(e, canvas, W, H) {
  const r = canvas.getBoundingClientRect()
  const p = e.touches ? e.touches[0] || e.changedTouches[0] : e
  return { x: ((p.clientX - r.left) / r.width) * W, y: ((p.clientY - r.top) / r.height) * H }
}

// Keyboard while a game is running. Stops arrows and space from scrolling the page.
const GAME_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Spacebar'])
export function useKeys(onDown, onUp, active = true) {
  const down = useRef(onDown)
  const up = useRef(onUp)
  down.current = onDown
  up.current = onUp
  useEffect(() => {
    if (!active) return undefined
    const kd = (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (GAME_KEYS.has(e.key)) e.preventDefault()
      down.current?.(e)
    }
    const ku = (e) => up.current?.(e)
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)
    return () => {
      window.removeEventListener('keydown', kd)
      window.removeEventListener('keyup', ku)
    }
  }, [active])
}

export function Button({ onClick, children, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border-2 border-ink bg-paper px-6 py-2.5 font-semibold uppercase tracking-wide text-ink transition hover:-translate-y-0.5 hover:bg-highlight hover:text-on-highlight active:translate-y-0 ${className}`}
    >
      {children}
    </button>
  )
}

// Score bar + the play area + a start / game over card on top of it.
export function GameFrame({ score, scoreLabel = 'Score', best, bestLabel = 'Best', status, onStart, ready, over, children, extra, maxWidth = 560 }) {
  return (
    <div className="mx-auto w-full" style={{ maxWidth }}>
      <div className="mb-3 flex items-center justify-between gap-4 font-mono text-sm text-ink">
        <span>
          {scoreLabel} <b className="tabular-nums">{score}</b>
          <span className="ml-4 opacity-70">
            {bestLabel} <span className="tabular-nums">{best ?? '–'}</span>
          </span>
        </span>
        {extra}
      </div>
      <div className="relative overflow-hidden rounded-2xl border-2 border-ink bg-paper">
        {children}
        {status !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-paper/85 p-6 text-center backdrop-blur-[2px]">
            <p className="max-w-xs font-display text-2xl font-bold text-ink">
              {status === 'over' ? over || 'Game over' : ready || 'Ready?'}
            </p>
            {status === 'over' && score != null && <p className="font-mono text-ink">{scoreLabel} {score}</p>}
            <Button onClick={onStart}>{status === 'over' ? 'Play again' : 'Start'}</Button>
          </div>
        )}
      </div>
    </div>
  )
}

// Four arrow buttons for phones.
export function DPad({ onDir, className = '' }) {
  const btn = (dir, label, path) => (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(e) => {
        e.preventDefault()
        onDir(dir)
      }}
      className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-ink text-ink active:bg-highlight"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} />
      </svg>
    </button>
  )
  return (
    <div className={`mx-auto mt-4 grid w-max grid-cols-3 gap-2 ${className}`}>
      <span />
      {btn('up', 'Up', 'M6 15l6-6 6 6')}
      <span />
      {btn('left', 'Left', 'M15 6l-6 6 6 6')}
      <span />
      {btn('right', 'Right', 'M9 6l6 6-6 6')}
      <span />
      {btn('down', 'Down', 'M6 9l6 6 6-6')}
      <span />
    </div>
  )
}

// Little doodle bug used by several games (canvas version).
export function drawBug(ctx, x, y, r, body, line) {
  ctx.save()
  ctx.translate(x, y)
  ctx.strokeStyle = line
  ctx.lineWidth = Math.max(1.5, r * 0.14)
  ctx.lineCap = 'round'
  for (const s of [-1, 1]) {
    for (const k of [-0.5, 0, 0.5]) {
      ctx.beginPath()
      ctx.moveTo(s * r * 0.5, k * r)
      ctx.lineTo(s * r * 1.15, k * r + r * 0.25)
      ctx.stroke()
    }
  }
  ctx.fillStyle = body
  ctx.beginPath()
  ctx.ellipse(0, 0, r * 0.65, r * 0.85, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(0, -r * 0.85)
  ctx.lineTo(0, r * 0.85)
  ctx.stroke()
  ctx.fillStyle = line
  ctx.beginPath()
  ctx.arc(-r * 0.22, -r * 0.55, r * 0.11, 0, Math.PI * 2)
  ctx.arc(r * 0.22, -r * 0.55, r * 0.11, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

export function shuffle(a) {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
