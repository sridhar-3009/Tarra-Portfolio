import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { layout, edgesOf, NET_W, NET_H } from './InkNetwork'

const KEY = 'paper-booted'
const VB_X = -30 // must match InkNetwork's viewBox
const VB_W = NET_W + 70
const ZOOM = 7 // how far inside the network we start
const FOCUS = '1-2' // the hidden node the camera starts on
const PULL_AT = 1500 // ms: start pulling back
const PULL_FOR = 1.25 // s: length of the pull-back
const EASE_PULL = [0.7, 0, 0.25, 1]
const LINES = ['h = σ(Wx + b)', 'forward pass · layer 1 → 4', 'zooming out']

// Will the intro play on this visit? (Home asks before its first render.)
export function willPlayIntro() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    return !sessionStorage.getItem(KEY)
  } catch {
    return false
  }
}

// Where the cover's figure sits on screen, with its pending rise animation
// taken out, so the pull-back lands exactly on it.
function coverRect() {
  const wrap = document.querySelector('[data-cover-figure]')
  const svg = wrap?.querySelector('figure svg[role="img"]')
  if (!svg) {
    const w = Math.min(460, window.innerWidth * 0.8)
    return { left: (window.innerWidth - w) / 2, top: window.innerHeight * 0.3, width: w, height: (w * NET_H) / VB_W }
  }
  const r = svg.getBoundingClientRect()
  let dy = 0
  try {
    dy = new DOMMatrixReadOnly(getComputedStyle(wrap).transform).m42 || 0
  } catch {
    /* no transform */
  }
  return { left: r.left, top: r.top - dy, width: r.width, height: r.height }
}

// The intro: we start deep inside the network from the cover, watching
// signals fire between nodes, then the camera pulls back until it is the
// small figure on the cover. Once per visit; click or any key skips it.
export default function BootIntro({ onDone, onLanded }) {
  const reduce = useReducedMotion()
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem(KEY)
    } catch {
      return true
    }
  })
  const [phase, setPhase] = useState('zoom') // zoom -> pull -> gone
  const [rect, setRect] = useState(null)
  const [line, setLine] = useState(0)
  const started = useRef(false)

  const played = useRef(false)
  const start = () => {
    if (started.current) return
    started.current = true
    onDone?.(played.current)
  }
  const finish = () => {
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {
      /* private mode */
    }
    start()
    onLanded?.()
    setShow(false)
  }

  useEffect(() => {
    if (!show || reduce) {
      if (reduce && show) finish()
      else start()
      return undefined
    }
    played.current = true
    setRect(coverRect())
    const t1 = setTimeout(() => setLine(1), 550)
    const t2 = setTimeout(() => {
      setRect(coverRect()) // fonts may have shifted the layout since mount
      setLine(2)
      setPhase('pull')
      start()
    }, PULL_AT)
    const t3 = setTimeout(finish, PULL_AT + PULL_FOR * 1000 + 250)
    const skip = () => finish()
    window.addEventListener('keydown', skip)
    return () => {
      ;[t1, t2, t3].forEach(clearTimeout)
      window.removeEventListener('keydown', skip)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, reduce])

  // rendered on <body> so no transformed parent can clip it
  return createPortal(
    <AnimatePresence>
      {show && !reduce && rect && (
        <motion.div
          key="boot"
          className="fixed inset-0 z-[100] cursor-pointer overflow-hidden"
          onClick={finish}
          exit={{ opacity: 0, transition: { duration: 0.45 } }}
          aria-hidden="true"
        >
          {/* the paper behind the network; it thins out as we pull back to reveal the cover */}
          <motion.div
            className="paper-grain absolute inset-0 bg-paper"
            animate={{ opacity: phase === 'pull' ? 0 : 1 }}
            transition={{ duration: PULL_FOR * 0.9, ease: EASE_PULL, delay: PULL_FOR * 0.15 }}
          />
          <Camera rect={rect} pulling={phase === 'pull'} />

          <div className="absolute bottom-6 left-6 font-mono text-[11px] uppercase tracking-[0.22em] text-ink/60 sm:left-10">
            <AnimatePresence mode="wait">
              <motion.span
                key={line}
                className="block"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
              >
                <span className="text-accent">{String(line + 1).padStart(2, '0')}</span>
                <span className="mx-2 text-ink/30">/</span>
                {LINES[line]}
              </motion.span>
            </AnimatePresence>
          </div>
          <motion.p
            className="absolute bottom-6 right-10 hidden font-mono text-[11px] text-ink/40 sm:block"
            animate={{ opacity: phase === 'pull' ? 0 : 1 }}
          >
            click or press any key to skip
          </motion.p>
          <motion.p
            className="absolute right-5 top-5 font-mono text-[11px] text-ink/40 sm:hidden"
            animate={{ opacity: phase === 'pull' ? 0 : 1 }}
          >
            tap to skip
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

// The network, drawn at the cover figure's size and position, with the camera
// zoomed in on one node. Pulling back animates the zoom to 1.
function Camera({ rect, pulling }) {
  const nodes = useMemo(layout, [])
  const edges = useMemo(() => edgesOf(nodes), [nodes])
  const flat = nodes.flat()
  const focus = flat.find((n) => n.id === FOCUS) || flat[0]

  // The svg covers the screen; we animate its viewBox. Units per pixel at
  // the end match the cover figure, so the last frame is that figure exactly.
  const vw = window.innerWidth
  const vh = window.innerHeight
  const k = VB_W / rect.width
  const box = (x, y, w, h) => `${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`
  const final = box(VB_X - rect.left * k, -rect.top * k, vw * k, vh * k)
  const zw = (vw * k) / ZOOM
  const zh = (vh * k) / ZOOM
  const zoomed = box(focus.x - zw / 2, focus.y - zh / 2, zw, zh)
  const deeper = box(focus.x - zw / 2.5, focus.y - zh / 2.5, zw / 1.25, zh / 1.25)

  // signals: a quick forward pass every 420ms while we're inside
  const [passes, setPasses] = useState([])
  useEffect(() => {
    const fire = () => {
      const path = []
      let cur = nodes[0][Math.floor(Math.random() * nodes[0].length)]
      for (let l = 0; l < nodes.length - 1; l++) {
        const opts = edges.filter((e) => e.a.id === cur.id)
        const e = opts[Math.floor(Math.random() * opts.length)] || edges.find((x) => x.l === l)
        path.push(e)
        cur = e.b
      }
      setPasses((p) => [...p.slice(-5), { key: Math.random(), path }])
    }
    fire()
    const id = setInterval(fire, 420)
    return () => clearInterval(id)
  }, [nodes, edges])
  const lit = new Set(passes.slice(-2).flatMap((p) => p.path.flatMap((e) => [e.a.id, e.b.id])))

  return (
    <div className="absolute inset-0">
      <motion.svg
        className="h-full w-full"
        preserveAspectRatio="xMidYMid meet"
        initial={{ viewBox: deeper }}
        animate={{ viewBox: pulling ? final : zoomed }}
        transition={pulling ? { duration: PULL_FOR, ease: EASE_PULL } : { duration: 1.4, ease: 'easeOut' }}
      >
        {edges.map((e) => (
          <line
            key={e.id}
            x1={e.a.x}
            y1={e.a.y}
            x2={e.b.x}
            y2={e.b.y}
            stroke="rgb(var(--c-ink))"
            strokeOpacity={0.22}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {passes.map((p) =>
          p.path.map((e, i) => (
            <g key={`${p.key}-${i}`}>
              <motion.line
                x1={e.a.x}
                y1={e.a.y}
                x2={e.b.x}
                y2={e.b.y}
                stroke="rgb(var(--c-accent))"
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
                initial={{ pathLength: 0, opacity: 0.9 }}
                animate={{ pathLength: 1, opacity: [0.9, 0.9, 0] }}
                transition={{ duration: 0.7, delay: i * 0.16 }}
              />
              <motion.circle
                r={2.4}
                fill="rgb(var(--c-accent))"
                initial={{ cx: e.a.x, cy: e.a.y, opacity: 0 }}
                animate={{ cx: e.b.x, cy: e.b.y, opacity: [0, 1, 1, 0] }}
                transition={{ duration: 0.18, delay: i * 0.16, ease: 'linear' }}
              />
            </g>
          )),
        )}
        {flat.map((nd) => (
          <g key={nd.id}>
            <circle
              cx={nd.x}
              cy={nd.y}
              r={nd.label ? 9 : 7}
              fill="rgb(var(--c-sheet))"
              stroke={lit.has(nd.id) ? 'rgb(var(--c-accent))' : 'rgb(var(--c-ink))'}
              strokeWidth={lit.has(nd.id) ? 2.4 : 1.6}
              vectorEffect="non-scaling-stroke"
              style={{ transition: 'stroke 0.2s' }}
            />
            {nd.label && (
              <text
                x={nd.li === 0 ? nd.x - 16 : nd.x + 16}
                y={nd.y + 4}
                textAnchor={nd.li === 0 ? 'end' : 'start'}
                className="fill-ink font-mono"
                fontSize="12"
                opacity={0.85}
              >
                {nd.label}
              </text>
            )}
          </g>
        ))}
        {/* the maths of the focused neuron, readable only up close */}
        <motion.text
          x={focus.x + 11}
          y={focus.y - 9}
          className="fill-accent font-mono"
          fontSize="3.2"
          animate={{ opacity: pulling ? 0 : 1 }}
          transition={{ duration: 0.3 }}
        >
          σ(Σ wᵢxᵢ + b)
        </motion.text>
      </motion.svg>
    </div>
  )
}
