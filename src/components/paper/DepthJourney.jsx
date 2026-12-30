import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion'
import { PaperChrome } from './Sheet'

const DEPTH = 1100 // px between two layers
const REST = 0.38 // share of each layer's scroll spent resting at the front
const PER_LAYER_VH = 115 // scroll length per layer

const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10) // smootherstep: no sudden lurch

// Scroll progress -> camera position, in layers. The camera rests on each layer
// for a while, then glides to the next one.
function camAt(p, n) {
  const s = Math.min(n - 1, Math.max(0, p * (n - 1)))
  const i = Math.min(n - 2, Math.floor(s))
  const t = s - i
  return i + (t < REST ? 0 : ease((t - REST) / (1 - REST)))
}

export default function DepthJourney({ layers }) {
  const n = layers.length
  const root = useRef(null)
  const { scrollYProgress } = useScroll({ target: root, offset: ['start start', 'end end'] })
  const camRaw = useTransform(scrollYProgress, (p) => camAt(p, n))
  const cam = useSpring(camRaw, { stiffness: 90, damping: 22, mass: 0.7, restDelta: 0.0005 })
  const speed = useVelocity(cam)
  const warp = useTransform(speed, (v) => Math.min(1, Math.abs(v) / 2.2))
  const [active, setActive] = useState(0)
  useMotionValueEvent(camRaw, 'change', (c) => setActive(Math.round(c)))

  // mouse sways the whole stack a little
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, (v) => v * -3), { stiffness: 60, damping: 18 })
  const ry = useSpring(useTransform(mx, (v) => v * 4), { stiffness: 60, damping: 18 })
  useEffect(() => {
    const move = (e) => {
      mx.set(e.clientX / window.innerWidth - 0.5)
      my.set(e.clientY / window.innerHeight - 0.5)
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [mx, my])

  // jump to a layer (depth meter, nav links, #hash links)
  const goTo = (idOrIndex) => {
    const i = typeof idOrIndex === 'number' ? idOrIndex : layers.findIndex((l) => l.id === idOrIndex || l.alias?.includes(idOrIndex))
    if (i < 0 || !root.current) return false
    const top = root.current.getBoundingClientRect().top + window.scrollY
    const span = root.current.offsetHeight - window.innerHeight
    const y = top + (i / (n - 1)) * span + 2
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.6 })
    else window.scrollTo({ top: y, behavior: 'smooth' })
    return true
  }
  useEffect(() => {
    window.__goToLayer = goTo
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]')
      if (!a) return
      if (goTo(a.getAttribute('href').slice(1))) e.preventDefault()
    }
    document.addEventListener('click', onClick, true)
    return () => {
      delete window.__goToLayer
      document.removeEventListener('click', onClick, true)
    }
  })

  const current = layers[active]

  return (
    <div ref={root} style={{ height: `${n * PER_LAYER_VH}vh` }} className="relative -mt-24 ml-[calc(50%-50vw)] w-screen">
      <div className="sticky top-0 h-screen overflow-hidden [perspective:1000px]">
        <TunnelLines cam={cam} warp={warp} />
        <TokenStream cam={cam} warp={warp} />
        <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ rotateX: rx, rotateY: ry }}>
          {layers.map((l, i) => (
            <DepthLayer key={l.id} i={i} cam={cam} active={active === i} layer={l} />
          ))}
        </motion.div>
        <ArrivalLabel layer={current} index={active} />
        <DepthMeter layers={layers} active={active} cam={cam} onJump={goTo} />
        <ScrollHint show={active === 0} />
      </div>
    </div>
  )
}

const DepthLayer = React.memo(function DepthLayer({ i, cam, active, layer }) {
  const d = useTransform(cam, (c) => i - c) // how far ahead of the camera, in layers
  const z = useTransform(d, (v) => -v * DEPTH)
  const opacity = useTransform(d, (v) => (v < 0 ? Math.max(0, 1 + v * 3.2) : Math.max(0, 1 - Math.min(v, 1) * 0.55 - Math.max(0, v - 1) * 0.15)))
  const side = i % 2 ? 1 : -1
  const x = useTransform(d, (v) => side * Math.min(Math.max(v, 0), 3) * 90)
  const y = useTransform(d, (v) => Math.min(Math.max(v, 0), 3) * -38)
  const rotate = useTransform(d, (v) => side * Math.min(Math.abs(v), 1.2) * 4)
  const rotX = useTransform(d, (v) => (v < 0 ? v * -30 : 0)) // peels up as it flies past
  const ref = useRef(null)
  useMotionValueEvent(d, 'change', (v) => {
    if (ref.current) ref.current.style.visibility = v < -0.4 || v > 3.3 ? 'hidden' : 'visible'
  })

  // shrink a layer that is taller than the screen so it always fits
  const inner = useRef(null)
  const [fit, setFit] = useState(1)
  useLayoutEffect(() => {
    const el = inner.current
    if (!el) return undefined
    const measure = () => {
      const avail = window.innerHeight - 130
      setFit(Math.min(1, avail / el.offsetHeight))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  // Sheets don't need the active flag inside their content, so build it once.
  const body = useMemo(() => layer.content(true), [layer])
  const ghostX = useTransform(d, (v) => v * -140)
  const ghostOpacity = useTransform(d, (v) => Math.max(0, 1 - Math.abs(v) * 1.4))

  return (
    <motion.div
      ref={ref}
      className="absolute inset-0 flex items-center justify-center pt-14"
      style={{ z, x, y, rotate, rotateX: rotX, opacity, pointerEvents: active ? 'auto' : 'none', transformOrigin: '50% 30%', willChange: 'transform, opacity' }}
      aria-hidden={!active}
    >
      <div style={{ transform: `scale(${fit})` }} className="w-[min(1040px,92vw)] origin-center lg:w-[min(1040px,calc(100vw-300px))]">
        <div ref={inner} className="relative">
          {layer.bare ? (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-24 -inset-y-16 -z-0"
                style={{ background: 'radial-gradient(closest-side, rgb(var(--c-paper)) 62%, rgb(var(--c-paper) / 0) 100%)' }}
              />
              <div className="relative">{body}</div>
            </>
          ) : (
            <>
              {/* big ghost layer number drifting behind the sheet */}
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -right-4 select-none font-display text-[10rem] font-semibold italic leading-none text-transparent [-webkit-text-stroke:1px_rgb(var(--c-ink)/0.18)] sm:-right-14"
                style={{ x: ghostX, opacity: ghostOpacity }}
              >
                L{i}
              </motion.span>
              <PaperChrome id={layer.id} n={layer.n} kicker={layer.kicker} title={layer.title} page={layer.page} dashed={layer.dashed}>
                <div className={`arrive ${active ? 'is-on' : ''}`}>{body}</div>
              </PaperChrome>
              <ScanLine active={active} />
            </>
          )}
        </div>
      </div>
    </motion.div>
  )
})

// A "forward pass" scan: a red line sweeps down the sheet once when it arrives.
function ScanLine({ active }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[4px]">
      <AnimatePresence>
        {active && (
          <motion.div
            key="scan"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, rgb(var(--c-accent) / 0) 0%, rgb(var(--c-accent) / 0) 82%, rgb(var(--c-accent) / 0.05) 97%, rgb(var(--c-accent) / 0.7) 99.75%, rgb(var(--c-accent) / 0) 100%)',
            }}
            initial={{ y: '-100%', opacity: 1 }}
            animate={{ y: '100%', opacity: [1, 1, 0], transition: { duration: 1.25, ease: [0.45, 0, 0.2, 1], delay: 0.15 } }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

// Ruled paper lines on the tunnel floor, rushing past faster as you travel.
// Moved with a transform (not background-position) so nothing repaints.
function TunnelLines({ cam, warp }) {
  const shift = useTransform(cam, (c) => (c * 240) % 120)
  const glow = useTransform(warp, [0, 1], [0.16, 0.55])
  const edge = useTransform(warp, [0, 1], [0, 0.6])
  return (
    <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <motion.div className="absolute inset-0" style={{ opacity: glow }}>
        <div
          className="absolute left-1/2 top-1/2 h-[220vh] w-[220vw] -translate-x-1/2 -translate-y-1/2 overflow-hidden [transform:rotateX(78deg)]"
          style={{
            maskImage: 'radial-gradient(ellipse at center, black 10%, transparent 65%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 10%, transparent 65%)',
          }}
        >
          <motion.div
            className="absolute inset-x-0 -top-[120px] bottom-0"
            style={{ y: shift, willChange: 'transform', backgroundImage: 'repeating-linear-gradient(0deg, rgb(var(--c-ink) / 0.35) 0 1px, transparent 1px 120px)' }}
          />
        </div>
      </motion.div>
      <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, transparent 30%, rgb(var(--c-paper)) 75%)' }} />
      {/* warp glow at the edges while travelling */}
      <motion.div
        className="absolute inset-0"
        style={{ opacity: edge, backgroundImage: 'radial-gradient(ellipse at center, transparent 45%, rgb(var(--c-accent) / 0.16) 100%)' }}
      />
    </motion.div>
  )
}

const GLYPHS = ['∑', '∂', 'λ', 'σ', '∇', 'θ', '<unk>', 'attention', 'softmax', 'loss', 'x̂', 'p(y|x)', '0.97', 'ReLU', 'token', '{ }', '=>', 'μ', 'KL', 'β']

// Tokens and symbols floating in the space between layers. They stream toward
// you as the camera moves, and stretch into streaks when you travel fast.
function TokenStream({ cam, warp }) {
  const items = useMemo(
    () =>
      Array.from({ length: 46 }, (_, k) => ({
        k,
        text: GLYPHS[k % GLYPHS.length],
        x: (Math.sin(k * 12.9898) * 43758.5453) % 1,
        y: (Math.sin(k * 78.233) * 12543.123) % 1,
        z: (k / 46) * 7, // spread over 7 layers of depth
        hot: k % 5 === 0,
      })),
    [],
  )
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 [perspective:1000px]">
      <div className="absolute inset-0 [transform-style:preserve-3d]">
        {items.map((it) => (
          <Glyph key={it.k} it={it} cam={cam} warp={warp} />
        ))}
      </div>
    </div>
  )
}

const Glyph = React.memo(function Glyph({ it, cam, warp }) {
  // wrap each glyph around a 7-layer loop so the stream never runs out
  const d = useTransform(cam, (c) => {
    const v = (it.z - (c % 7) + 7) % 7
    return v
  })
  const z = useTransform(d, (v) => -v * DEPTH * 0.9 + 300)
  const opacity = useTransform(d, (v) => (v < 0.25 ? v * 4 : v > 5.5 ? Math.max(0, (7 - v) / 1.5) : 1) * 0.55)
  const scaleY = useTransform(warp, [0, 1], [1, 2.6])
  const rotate = useTransform(d, (v) => (it.k % 2 ? 1 : -1) * v * 9)
  const x = `${Math.abs(it.x) * 160 - 80}vw`
  const y = `${Math.abs(it.y) * 140 - 70}vh`
  return (
    <motion.span
      className={`absolute left-1/2 top-1/2 whitespace-nowrap font-mono ${it.hot ? 'text-accent' : 'text-ink'} ${it.text.length > 3 ? 'text-[15px]' : 'text-[26px]'}`}
      style={{ x, y, z, opacity, scaleY, rotate }}
    >
      {it.text}
    </motion.span>
  )
})

// "Entering layer 3" flashes across the screen whenever you arrive somewhere new.
function ArrivalLabel({ layer, index }) {
  const first = useRef(true)
  const [show, setShow] = useState(null)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return undefined
    }
    setShow({ index, layer })
    const t = setTimeout(() => setShow(null), 1300)
    return () => clearTimeout(t)
    // only when you arrive somewhere new, not when the layer list rebuilds
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index])
  return (
    <AnimatePresence>
      {show && show.layer?.label && (
        <motion.div
          key={show.index}
          className="pointer-events-none absolute left-6 top-24 z-30 font-mono text-[11px] uppercase tracking-[0.25em] text-ink/70 sm:left-10"
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 16 }}
          transition={{ duration: 0.35 }}
        >
          <span className="text-accent">entering layer {show.index}</span>
          <span className="mx-2 text-ink/30">/</span>
          {show.layer.label}
          <motion.span className="mt-1 block h-px origin-left bg-accent" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.1 }} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// The depth gauge on the right: one tick per layer, click to jump.
function DepthMeter({ layers, active, cam, onJump }) {
  const top = useTransform(cam, (c) => `${(c / (layers.length - 1)) * 100}%`)
  return (
    <nav aria-label="Layers" className="absolute right-4 top-1/2 z-30 hidden -translate-y-1/2 lg:block">
      <div className="relative flex flex-col gap-2.5 py-1 pr-1">
        <span className="absolute right-[5px] top-0 h-full w-px bg-ink/15" />
        <motion.span className="absolute right-[1px] h-2 w-2 -translate-y-1/2 rounded-full bg-accent" style={{ top }} />
        {layers.map((l, i) => (
          <button
            key={l.id}
            type="button"
            onClick={() => onJump(i)}
            className="group relative flex items-center justify-end gap-2"
            aria-label={`Go to layer ${i}: ${l.label}`}
            aria-current={active === i ? 'true' : undefined}
          >
            <span
              className={`whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.14em] opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 ${
                active === i ? 'text-ink' : 'text-ink/60'
              }`}
            >
              {l.label}
            </span>
            <span className={`h-px transition-all ${active === i ? 'w-5 bg-accent' : 'w-2.5 bg-ink/40 group-hover:w-4'}`} />
          </button>
        ))}
      </div>
      <p className="mt-3 text-right font-mono text-[10px] tracking-[0.14em] text-ink/50">
        depth {active}/{layers.length - 1}
      </p>
    </nav>
  )
}

function ScrollHint({ show }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="pointer-events-none absolute bottom-6 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink/50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { delay: 2.5 } }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
        >
          scroll to go deeper
          <motion.span animate={{ scale: [1, 1.6, 1], opacity: [0.8, 0.2, 0.8] }} transition={{ duration: 1.8, repeat: Infinity }} className="h-2 w-2 rounded-full bg-accent" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
