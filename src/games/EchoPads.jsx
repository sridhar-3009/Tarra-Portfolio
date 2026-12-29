import React, { useEffect, useRef, useState } from 'react'
import { GameFrame, useBest } from './kit'

const PADS = [
  { freq: 329.6, cls: 'bg-accent', ring: 'ring-accent' },
  { freq: 392.0, cls: 'bg-highlight', ring: 'ring-highlight' },
  { freq: 493.9, cls: 'bg-ink', ring: 'ring-ink' },
  { freq: 587.3, cls: 'bg-[#6bb8d6]', ring: 'ring-[#6bb8d6]' },
]

let audio
function beep(freq, ms = 260, type = 'triangle') {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)()
    if (audio.state === 'suspended') audio.resume()
    const o = audio.createOscillator()
    const g = audio.createGain()
    o.type = type
    o.frequency.value = freq
    g.gain.setValueAtTime(0.0001, audio.currentTime)
    g.gain.exponentialRampToValueAtTime(0.2, audio.currentTime + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + ms / 1000)
    o.connect(g).connect(audio.destination)
    o.start()
    o.stop(audio.currentTime + ms / 1000 + 0.05)
  } catch {
    /* no audio, no problem */
  }
}

export default function EchoPads() {
  const [status, setStatus] = useState('ready')
  const [seq, setSeq] = useState([])
  const [lit, setLit] = useState(-1)
  const [listening, setListening] = useState(false)
  const [sound, setSound] = useState(true)
  const [best, submitBest] = useBest('echo-pads')
  const pos = useRef(0)
  const timers = useRef([])

  const clear = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  useEffect(() => clear, [])
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))

  const flash = (i, ms) => {
    setLit(i)
    if (sound) beep(PADS[i].freq, ms)
    later(() => setLit(-1), ms)
  }

  const playBack = (s) => {
    setListening(false)
    const gap = Math.max(260, 620 - s.length * 25)
    s.forEach((p, k) => later(() => flash(p, gap * 0.7), 500 + k * gap))
    later(() => {
      pos.current = 0
      setListening(true)
    }, 500 + s.length * gap)
  }

  const nextRound = (s) => {
    const n = [...s, Math.floor(Math.random() * 4)]
    setSeq(n)
    playBack(n)
  }

  const start = () => {
    clear()
    setSeq([])
    setStatus('playing')
    nextRound([])
  }

  const press = (i) => {
    if (status !== 'playing' || !listening) return
    if (seq[pos.current] !== i) {
      setListening(false)
      setLit(i)
      if (sound) beep(110, 500, 'sawtooth')
      later(() => setLit(-1), 400)
      submitBest(seq.length - 1)
      later(() => setStatus('over'), 450)
      return
    }
    flash(i, 180)
    pos.current += 1
    if (pos.current === seq.length) {
      setListening(false)
      later(() => nextRound(seq), 600)
    }
  }

  const score = Math.max(0, seq.length - 1)

  return (
    <GameFrame
      score={score}
      scoreLabel="Rounds"
      best={best}
      status={status}
      onStart={start}
      ready="Watch the pattern, then play it back. It gets one step longer every round."
      over={`You remembered ${score} ${score === 1 ? 'round' : 'rounds'}.`}
      maxWidth={440}
      extra={
        <button type="button" onClick={() => setSound((v) => !v)} className="font-mono text-sm underline decoration-accent underline-offset-4">
          Sound {sound ? 'on' : 'off'}
        </button>
      }
    >
      <div className="p-5">
        <div className="grid grid-cols-2 gap-4">
          {PADS.map((p, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Pad ${i + 1}`}
              onPointerDown={(e) => {
                e.preventDefault()
                press(i)
              }}
              className={`aspect-square rounded-3xl border-2 border-ink transition duration-100 ${p.cls} ${lit === i ? `scale-[0.96] opacity-100 ring-4 ${p.ring} ring-offset-4 ring-offset-paper` : 'opacity-35'} ${listening ? 'cursor-pointer hover:opacity-60' : 'cursor-default'}`}
            />
          ))}
        </div>
        <p className="mt-4 text-center font-mono text-sm text-ink" aria-live="polite">
          {status === 'playing' ? (listening ? 'Your turn' : 'Watch…') : '\u00a0'}
        </p>
      </div>
    </GameFrame>
  )
}
