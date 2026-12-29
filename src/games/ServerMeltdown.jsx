import React, { useCallback, useState } from 'react'
import { GameFrame, useBest, useKeys } from './kit'

const WORDS = [
  'algorithm', 'backprop', 'benchmark', 'bootstrap', 'compiler', 'container', 'dataframe', 'debugger', 'embedding',
  'gradient', 'histogram', 'inference', 'iterator', 'javascript', 'kubernetes', 'likelihood', 'mutex', 'notebook',
  'optimiser', 'posterior', 'pipeline', 'quantile', 'recursion', 'regression', 'sandbox', 'scheduler', 'tensor',
  'tokenizer', 'transformer', 'variance', 'webhook', 'overfitting', 'dropout', 'attention', 'checkpoint', 'firewall',
]
const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('')
const MAX_WRONG = 6

function pick(prev) {
  let w
  do w = WORDS[Math.floor(Math.random() * WORDS.length)]
  while (w === prev)
  return w
}

// The server rack heats up with each wrong guess instead of the usual stick figure.
function Rack({ wrong }) {
  const heat = wrong / MAX_WRONG
  return (
    <svg viewBox="0 0 140 170" className="h-40 w-auto sm:h-48" aria-label={`Server temperature ${wrong} of ${MAX_WRONG}`}>
      {wrong >= 4 &&
        [30, 70, 110].map((x, i) => (
          <path
            key={x}
            d={`M${x} 26c-8-10 2-14 0-24 10 8 14 16 6 24`}
            className="fill-highlight stroke-ink"
            strokeWidth="2"
            style={{ transformOrigin: `${x}px 26px`, animation: `vibe-flicker 0.${4 + i}s ease-in-out infinite alternate` }}
          />
        ))}
      <rect x="15" y="28" width="110" height="130" rx="10" className="fill-paper stroke-ink" strokeWidth="3" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect x="25" y={38 + i * 19} width="90" height="14" rx="3" className={`stroke-ink ${i >= MAX_WRONG - wrong ? 'fill-accent' : 'fill-paper'}`} strokeWidth="2" />
          <circle cx="104" cy={45 + i * 19} r="2.6" className={i >= MAX_WRONG - wrong ? 'fill-ink' : 'fill-highlight'} />
        </g>
      ))}
      <text x="70" y="168" textAnchor="middle" className="fill-ink font-mono" fontSize="11">
        {Math.round(40 + heat * 60)}°C
      </text>
      <style>{'@keyframes vibe-flicker{from{transform:scaleY(.8)}to{transform:scaleY(1.15)}}'}</style>
    </svg>
  )
}

export default function ServerMeltdown() {
  const [status, setStatus] = useState('ready')
  const [word, setWord] = useState(() => pick())
  const [guessed, setGuessed] = useState([])
  const [streak, setStreak] = useState(0)
  const [solved, setSolved] = useState(false)
  const [best, submitBest] = useBest('server-meltdown')

  const wrong = guessed.filter((l) => !word.includes(l)).length

  const start = () => {
    setWord(pick(word))
    setGuessed([])
    setStreak(0)
    setSolved(false)
    setStatus('playing')
  }

  const nextWord = () => {
    setWord(pick(word))
    setGuessed([])
    setSolved(false)
  }

  const guess = useCallback(
    (l) => {
      if (status !== 'playing' || solved || guessed.includes(l)) return
      const g = [...guessed, l]
      setGuessed(g)
      const w = g.filter((x) => !word.includes(x)).length
      if (word.split('').every((x) => g.includes(x))) {
        setStreak((s) => s + 1)
        setSolved(true)
      } else if (w >= MAX_WRONG) {
        submitBest(streak)
        setTimeout(() => setStatus('over'), 900)
      }
    },
    [status, solved, guessed, word, streak, submitBest],
  )

  useKeys(
    (e) => {
      const k = e.key.toLowerCase()
      if (k.length === 1 && k >= 'a' && k <= 'z') guess(k)
      if (e.key === 'Enter' && solved) nextWord()
    },
    null,
    status === 'playing',
  )

  const lost = wrong >= MAX_WRONG

  return (
    <GameFrame
      score={streak}
      scoreLabel="Streak"
      best={best}
      status={status}
      onStart={start}
      ready="Guess the tech word one letter at a time. Six wrong guesses and the server melts."
      over={`Meltdown. The word was "${word}".`}
      maxWidth={600}
      extra={<span className="font-mono text-sm opacity-70">{MAX_WRONG - wrong} guesses left</span>}
    >
      <div className="flex flex-col items-center gap-5 p-5 sm:p-6">
        <Rack wrong={wrong} />
        <p className="flex flex-wrap justify-center gap-1.5 font-mono text-2xl font-bold text-ink sm:text-3xl" aria-live="polite">
          {word.split('').map((l, i) => (
            <span key={i} className={`inline-block w-[1.1em] border-b-[3px] border-ink text-center ${lost && !guessed.includes(l) ? 'text-accent' : ''}`}>
              {guessed.includes(l) || lost ? l : '\u00a0'}
            </span>
          ))}
        </p>
        {solved ? (
          <div className="flex items-center gap-4">
            <p className="font-display text-xl font-bold text-ink">Server saved.</p>
            <button type="button" onClick={nextWord} className="rounded-full border-2 border-ink bg-highlight px-5 py-2 font-semibold uppercase text-on-highlight">
              Next word
            </button>
          </div>
        ) : (
          <div className="grid w-full max-w-md grid-cols-7 gap-1.5 sm:grid-cols-9">
            {LETTERS.map((l) => {
              const used = guessed.includes(l)
              const good = used && word.includes(l)
              return (
                <button
                  key={l}
                  type="button"
                  disabled={used || lost}
                  onClick={() => guess(l)}
                  className={`aspect-square rounded-lg border-2 font-mono text-lg font-bold uppercase transition ${
                    good ? 'border-ink bg-highlight text-on-highlight' : used ? 'border-ink/20 text-ink/30 line-through' : 'border-ink text-ink hover:bg-ink/5'
                  }`}
                >
                  {l}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </GameFrame>
  )
}
