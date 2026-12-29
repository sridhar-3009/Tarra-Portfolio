import React, { useEffect, useRef, useState } from 'react'
import { FiCpu, FiDatabase, FiServer, FiTerminal, FiUser, FiZap } from 'react-icons/fi'

const KEY = 'vibe-game-save:token-clicker'

// Per-second producers, plus one upgrade that boosts every click.
const SHOP = [
  { id: 'prompt', name: 'Better prompt', note: '+1 per click', base: 15, Icon: FiTerminal, click: 1 },
  { id: 'intern', name: 'Intern bot', note: '+1 per second', base: 25, Icon: FiUser, rate: 1 },
  { id: 'gpu', name: 'Second-hand GPU', note: '+6 per second', base: 180, Icon: FiCpu, rate: 6 },
  { id: 'cluster', name: 'GPU cluster', note: '+40 per second', base: 1400, Icon: FiZap, rate: 40 },
  { id: 'dc', name: 'Data centre', note: '+260 per second', base: 12000, Icon: FiServer, rate: 260 },
  { id: 'lake', name: 'Data lake', note: '+1,800 per second', base: 110000, Icon: FiDatabase, rate: 1800 },
]

const cost = (item, owned) => Math.ceil(item.base * 1.15 ** owned)
const fmt = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e4 ? `${(n / 1e3).toFixed(1)}K` : Math.floor(n).toLocaleString('en-GB'))

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY))
    if (d && typeof d.tokens === 'number') {
      // offline earnings, capped at one hour
      const away = Math.min(3600, Math.max(0, (Date.now() - (d.savedAt || Date.now())) / 1000))
      const rate = SHOP.reduce((r, it) => r + (it.rate || 0) * (d.owned?.[it.id] || 0), 0)
      return { tokens: d.tokens + rate * away, total: (d.total || 0) + rate * away, owned: d.owned || {}, clicks: d.clicks || 0 }
    }
  } catch {
    /* fresh start */
  }
  return { tokens: 0, total: 0, owned: {}, clicks: 0 }
}

export default function TokenClicker() {
  const [state, setState] = useState(load)
  const [pops, setPops] = useState([])
  const popId = useRef(0)
  const stateRef = useRef(state)
  stateRef.current = state

  const perClick = 1 + SHOP.reduce((r, it) => r + (it.click || 0) * (state.owned[it.id] || 0), 0)
  const perSec = SHOP.reduce((r, it) => r + (it.rate || 0) * (state.owned[it.id] || 0), 0)

  // produce 10 times a second
  useEffect(() => {
    const id = setInterval(() => {
      setState((s) => {
        const rate = SHOP.reduce((r, it) => r + (it.rate || 0) * (s.owned[it.id] || 0), 0)
        return rate ? { ...s, tokens: s.tokens + rate / 10, total: s.total + rate / 10 } : s
      })
    }, 100)
    return () => clearInterval(id)
  }, [])

  // save every few seconds and when leaving
  useEffect(() => {
    const save = () => {
      try {
        localStorage.setItem(KEY, JSON.stringify({ ...stateRef.current, savedAt: Date.now() }))
      } catch {
        /* private mode */
      }
    }
    const id = setInterval(save, 3000)
    window.addEventListener('pagehide', save)
    return () => {
      save()
      clearInterval(id)
      window.removeEventListener('pagehide', save)
    }
  }, [])

  const click = (e) => {
    setState((s) => ({ ...s, tokens: s.tokens + perClick, total: s.total + perClick, clicks: s.clicks + 1 }))
    const r = e.currentTarget.getBoundingClientRect()
    const id = popId.current++
    const x = (e.clientX || r.left + r.width / 2) - r.left
    const y = (e.clientY || r.top + r.height / 2) - r.top
    setPops((p) => [...p.slice(-12), { id, x, y, text: `+${fmt(perClick)}` }])
    setTimeout(() => setPops((p) => p.filter((q) => q.id !== id)), 700)
  }

  const buy = (item) => {
    setState((s) => {
      const owned = s.owned[item.id] || 0
      const c = cost(item, owned)
      if (s.tokens < c) return s
      return { ...s, tokens: s.tokens - c, owned: { ...s.owned, [item.id]: owned + 1 } }
    })
  }

  const reset = () => {
    if (!window.confirm('Start over from zero tokens?')) return
    setState({ tokens: 0, total: 0, owned: {}, clicks: 0 })
  }

  return (
    <div className="mx-auto grid w-full max-w-[860px] gap-6 md:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col items-center rounded-2xl border-2 border-ink bg-paper p-6 text-center">
        <p className="font-display text-4xl font-extrabold tabular-nums text-ink sm:text-5xl">{fmt(state.tokens)}</p>
        <p className="mt-1 font-mono text-sm text-ink/70">tokens · {fmt(perSec)} per second</p>
        <button
          type="button"
          onClick={click}
          aria-label="Generate tokens"
          className="relative mt-6 flex aspect-square w-48 select-none items-center justify-center rounded-full border-[3px] border-ink bg-accent shadow-[0_6px_0_rgb(var(--c-ink))] transition active:translate-y-1 active:shadow-[0_2px_0_rgb(var(--c-ink))] sm:w-56"
        >
          <svg viewBox="0 0 100 100" className="w-1/2 text-ink" aria-hidden="true">
            <path d="M50 8l10 32 32 10-32 10-10 32-10-32L8 50l32-10z" fill="currentColor" />
          </svg>
          {pops.map((p) => (
            <span
              key={p.id}
              className="pointer-events-none absolute font-mono text-lg font-bold text-ink"
              style={{ left: p.x, top: p.y, animation: 'vibe-pop 0.7s ease-out forwards' }}
            >
              {p.text}
            </span>
          ))}
        </button>
        <p className="mt-5 font-mono text-sm text-ink/70">{fmt(perClick)} per click · {fmt(state.clicks)} clicks · {fmt(state.total)} all time</p>
        <button type="button" onClick={reset} className="mt-3 font-mono text-xs text-ink/50 underline underline-offset-4 hover:text-ink">
          start over
        </button>
        <style>{'@keyframes vibe-pop{from{transform:translate(-50%,-50%);opacity:1}to{transform:translate(-50%,-180%);opacity:0}}'}</style>
      </div>

      <div className="rounded-2xl border-2 border-ink bg-paper p-3">
        <p className="px-2 pb-2 pt-1 font-display text-lg font-bold text-ink">Shop</p>
        <ul className="space-y-2">
          {SHOP.map((it) => {
            const owned = state.owned[it.id] || 0
            const c = cost(it, owned)
            const can = state.tokens >= c
            const hidden = !owned && state.total < it.base * 0.4
            return (
              <li key={it.id}>
                <button
                  type="button"
                  onClick={() => buy(it)}
                  disabled={!can}
                  className={`flex w-full items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-left transition ${
                    can ? 'border-ink text-ink hover:bg-highlight hover:text-on-highlight' : 'border-ink/20 text-ink/45'
                  }`}
                >
                  <it.Icon className="h-6 w-6 shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{hidden ? '???' : it.name}</span>
                    <span className="block font-mono text-xs opacity-75">{hidden ? 'keep clicking' : it.note}</span>
                  </span>
                  <span className="text-right font-mono text-sm">
                    <span className="block font-bold tabular-nums">{fmt(c)}</span>
                    <span className="block text-xs opacity-75">owned {owned}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
