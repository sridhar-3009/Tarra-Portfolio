import React, { useEffect, useMemo, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'

const KX = [-10, -3, 4, 12]
const KY = [-6, -2, 3, 7]
const W = 420
const H = 340
const LAYERS = [
  { x: 40, labels: ['Python', 'C++', 'PyTorch', 'Statistics'] },
  { x: 150, n: 6 },
  { x: 260, n: 6 },
  { x: 370, labels: ['ML', 'LLMs', 'Software'] },
]

export const NET_W = W
export const NET_H = H

export function layout() {
  return LAYERS.map((l, li) => {
    const n = l.labels ? l.labels.length : l.n
    const gap = (H - 60) / (n - 1)
    return Array.from({ length: n }, (_, i) => ({ id: `${li}-${i}`, li, x: l.x, y: 30 + i * gap, label: l.labels?.[i] }))
  })
}

export function edgesOf(nodes) {
  const out = []
  for (let l = 0; l < nodes.length - 1; l++)
    for (const a of nodes[l])
      for (const b of nodes[l + 1]) if ((a.y * 7 + b.y * 3 + l) % 5 > 1.2) out.push({ a, b, l, id: `${a.id}>${b.id}` })
  return out
}

// Figure 1: a small neural network drawn in ink. Each layer floats at its own
// depth, so moving the mouse pulls the layers apart; signals run along the
// connections like a forward pass.
export default function InkNetwork({ start = true, instant = false, className = '' }) {
  const reduce = useReducedMotion()
  // after the intro's zoom-out the figure is already on screen: draw it at once
  const draw = (tr) => (instant ? { duration: 0 } : tr)
  const nodes = useMemo(layout, [])
  const edges = useMemo(() => edgesOf(nodes), [nodes])

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 16 })
  const sy = useSpring(my, { stiffness: 60, damping: 16 })
  const shift = [0, 1, 2, 3].map((li) => [useTransform(sx, (v) => v * KX[li]), useTransform(sy, (v) => v * KY[li])]) // eslint-disable-line react-hooks/rules-of-hooks
  const at = (nd, x, y) => [nd.x + x * KX[nd.li], nd.y + y * KY[nd.li]]
  // one path per gap between layers, rebuilt as the layers move
  const gapPaths = [0, 1, 2].map((g) => // eslint-disable-next-line react-hooks/rules-of-hooks
    useTransform([sx, sy], ([x, y]) =>
      edges
        .filter((e) => e.l === g)
        .map((e) => {
          const [ax, ay] = at(e.a, x, y)
          const [bx, by] = at(e.b, x, y)
          return `M${ax.toFixed(1)} ${ay.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}`
        })
        .join(''),
    ),
  )

  useEffect(() => {
    if (reduce) return undefined
    const move = (e) => {
      mx.set((e.clientX / window.innerWidth - 0.5) * 2)
      my.set((e.clientY / window.innerHeight - 0.5) * 2)
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [reduce, mx, my])

  // a forward pass every couple of seconds: one path from input to output
  const [pulse, setPulse] = useState(null)
  useEffect(() => {
    if (reduce || !start) return undefined
    const fire = () => {
      const path = []
      let cur = nodes[0][Math.floor(Math.random() * nodes[0].length)]
      for (let l = 0; l < nodes.length - 1; l++) {
        const opts = edges.filter((e) => e.a.id === cur.id)
        const e = opts[Math.floor(Math.random() * opts.length)] || edges.find((x) => x.l === l)
        path.push(e)
        cur = e.b
      }
      setPulse({ key: Math.random(), path, x: sx.get(), y: sy.get() })
    }
    const first = setTimeout(fire, 1800)
    const id = setInterval(fire, 2400)
    return () => {
      clearTimeout(first)
      clearInterval(id)
    }
  }, [reduce, start, nodes, edges])

  const lit = new Set(pulse?.path.flatMap((e) => [e.a.id, e.b.id]) || [])

  return (
    <figure className={className}>
      <svg viewBox={`-30 0 ${W + 70} ${H}`} className="w-full overflow-visible" role="img" aria-label="A small neural network: Python, C++, PyTorch and Statistics go in, ML, LLMs and Software come out.">
        <g>
          {gapPaths.map((d, g) => (
            <motion.path
              key={g}
              d={d}
              fill="none"
              stroke="rgb(var(--c-ink))"
              strokeOpacity={0.22}
              strokeWidth={1}
              initial={reduce ? false : { pathLength: 0 }}
              animate={start ? { pathLength: 1 } : undefined}
              transition={draw({ duration: 1.1, delay: 0.25 + g * 0.35, ease: 'easeOut' })}
            />
          ))}
          {pulse?.path.map((e, i) => (
            <motion.circle
              key={`${pulse.key}-${i}`}
              r={3.2}
              fill="rgb(var(--c-accent))"
              initial={{ cx: at(e.a, pulse.x, pulse.y)[0], cy: at(e.a, pulse.x, pulse.y)[1], opacity: 0 }}
              animate={{ cx: at(e.b, pulse.x, pulse.y)[0], cy: at(e.b, pulse.x, pulse.y)[1], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 0.45, delay: i * 0.45, ease: 'easeInOut' }}
            />
          ))}
          {pulse?.path.map((e, i) => (
            <motion.line
              key={`${pulse.key}-l-${i}`}
              x1={at(e.a, pulse.x, pulse.y)[0]}
              y1={at(e.a, pulse.x, pulse.y)[1]}
              x2={at(e.b, pulse.x, pulse.y)[0]}
              y2={at(e.b, pulse.x, pulse.y)[1]}
              stroke="rgb(var(--c-accent))"
              strokeWidth={1.6}
              initial={{ pathLength: 0, opacity: 0.9 }}
              animate={{ pathLength: 1, opacity: [0.9, 0.9, 0] }}
              transition={{ duration: 1.4, delay: i * 0.45 }}
            />
          ))}
        </g>
        {nodes.map((layer, li) => (
          <motion.g key={li} style={reduce ? undefined : { x: shift[li][0], y: shift[li][1] }}>
            {layer.map((nd, i) => (
              <g key={nd.id}>
                <motion.circle
                  cx={nd.x}
                  cy={nd.y}
                  r={nd.label ? 9 : 7}
                  fill="rgb(var(--c-sheet))"
                  stroke={lit.has(nd.id) ? 'rgb(var(--c-accent))' : 'rgb(var(--c-ink))'}
                  strokeWidth={lit.has(nd.id) ? 2.4 : 1.6}
                  initial={reduce ? false : { scale: 0 }}
                  animate={start ? { scale: 1 } : undefined}
                  transition={draw({ type: 'spring', stiffness: 380, damping: 16, delay: 0.1 + li * 0.35 + i * 0.05 })}
                  style={{ transformOrigin: `${nd.x}px ${nd.y}px` }}
                />
                {nd.label && (
                  <motion.text
                    x={li === 0 ? nd.x - 16 : nd.x + 16}
                    y={nd.y + 4}
                    textAnchor={li === 0 ? 'end' : 'start'}
                    className="fill-ink font-mono"
                    fontSize="12"
                    initial={reduce ? false : { opacity: 0 }}
                    animate={start ? { opacity: 0.85 } : undefined}
                    transition={draw({ delay: 0.5 + li * 0.35 })}
                  >
                    {nd.label}
                  </motion.text>
                )}
              </g>
            ))}
          </motion.g>
        ))}
      </svg>
      <figcaption className="mt-3 text-center text-sm italic text-ink/70">
        <span className="not-italic font-semibold">Figure 1.</span> The author, as a small neural network. Move your mouse to pull the layers apart.
      </figcaption>
    </figure>
  )
}
