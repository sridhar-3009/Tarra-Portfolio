import React, { useCallback, useEffect, useRef, useState } from 'react'
import { DPad, GameFrame, rgba, useBest, useCanvas, useKeys, useLoop, useThemeRef } from './kit'

const N = 18
const C = 24
const W = N * C
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }
const KEYMAP = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' }

function freshState() {
  return { snake: [{ x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }], dir: 'right', queue: [], food: { x: 13, y: 9 }, acc: 0, step: 0.14, score: 0, t: 0 }
}

function placeFood(snake) {
  for (;;) {
    const f = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }
    if (!snake.some((s) => s.x === f.x && s.y === f.y)) return f
  }
}

export default function TokenSnake() {
  const theme = useThemeRef()
  const [canvasRef, ctxRef] = useCanvas(W, W)
  const [status, setStatus] = useState('ready')
  const [score, setScore] = useState(0)
  const [best, submitBest] = useBest('token-snake')
  const s = useRef(freshState())
  const touch = useRef(null)

  const start = () => {
    s.current = freshState()
    setScore(0)
    setStatus('playing')
  }

  const turn = useCallback((d) => {
    const st = s.current
    const last = st.queue.length ? st.queue[st.queue.length - 1] : st.dir
    const [lx, ly] = DIRS[last]
    const [nx, ny] = DIRS[d]
    if (lx + nx === 0 && ly + ny === 0) return
    if (d === last) return
    if (st.queue.length < 3) st.queue.push(d)
  }, [])

  useKeys((e) => KEYMAP[e.key] && turn(KEYMAP[e.key]), null, status === 'playing')

  const draw = () => {
    const ctx = ctxRef.current
    const th = theme.current
    if (!ctx || !th) return
    const st = s.current
    ctx.fillStyle = rgba(th.paper)
    ctx.fillRect(0, 0, W, W)
    ctx.fillStyle = rgba(th.ink, 0.12)
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) ctx.fillRect(x * C + C / 2 - 1, y * C + C / 2 - 1, 2, 2)
    // token
    const pulse = 1 + Math.sin(st.t * 6) * 0.08
    const fx = st.food.x * C + C / 2
    const fy = st.food.y * C + C / 2
    ctx.save()
    ctx.translate(fx, fy)
    ctx.scale(pulse, pulse)
    ctx.rotate(Math.PI / 4)
    ctx.fillStyle = rgba(th.highlight)
    ctx.strokeStyle = rgba(th.ink)
    ctx.lineWidth = 2
    ctx.fillRect(-7, -7, 14, 14)
    ctx.strokeRect(-7, -7, 14, 14)
    ctx.restore()
    // snake
    st.snake.forEach((p, i) => {
      ctx.fillStyle = i === 0 ? rgba(th.accent) : rgba(th.ink, 1 - Math.min(0.55, i * 0.025))
      const pad = i === 0 ? 1 : 2.5
      ctx.beginPath()
      ctx.roundRect(p.x * C + pad, p.y * C + pad, C - pad * 2, C - pad * 2, 6)
      ctx.fill()
    })
    const h = st.snake[0]
    const [dx, dy] = DIRS[st.dir]
    ctx.fillStyle = rgba(th.ink)
    for (const side of [-1, 1]) {
      ctx.beginPath()
      ctx.arc(h.x * C + C / 2 + dx * 4 - dy * side * 5, h.y * C + C / 2 + dy * 4 + dx * side * 5, 2.4, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = rgba(th.ink, 0.6)
    ctx.font = '12px "JetBrains Mono", monospace'
    ctx.fillText(`context: ${st.snake.length} tokens`, 8, W - 8)
  }

  useLoop((dt) => {
    const st = s.current
    st.t += dt
    st.acc += dt
    while (st.acc >= st.step) {
      st.acc -= st.step
      if (st.queue.length) st.dir = st.queue.shift()
      const [dx, dy] = DIRS[st.dir]
      const head = { x: st.snake[0].x + dx, y: st.snake[0].y + dy }
      const eats = head.x === st.food.x && head.y === st.food.y
      const body = eats ? st.snake : st.snake.slice(0, -1)
      if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N || body.some((p) => p.x === head.x && p.y === head.y)) {
        submitBest(st.score)
        setStatus('over')
        break
      }
      st.snake = [head, ...body]
      if (eats) {
        st.score += 1
        setScore(st.score)
        st.food = placeFood(st.snake)
        st.step = Math.max(0.065, st.step - 0.004)
      }
    }
    draw()
  }, status === 'playing')

  useEffect(() => {
    const id = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(id)
  })

  return (
    <div>
      <GameFrame
        score={score}
        best={best}
        status={status}
        onStart={start}
        ready="Eat tokens, grow your context window."
        over="Context overflow."
        maxWidth={480}
      >
        <canvas
          ref={canvasRef}
          className="block aspect-square w-full touch-none"
          onTouchStart={(e) => {
            const t = e.touches[0]
            touch.current = { x: t.clientX, y: t.clientY }
          }}
          onTouchEnd={(e) => {
            if (!touch.current) return
            const t = e.changedTouches[0]
            const dx = t.clientX - touch.current.x
            const dy = t.clientY - touch.current.y
            touch.current = null
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return
            turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up')
          }}
        />
      </GameFrame>
      <DPad onDir={turn} className="sm:hidden" />
    </div>
  )
}
