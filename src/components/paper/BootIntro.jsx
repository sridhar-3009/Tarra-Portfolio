import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Decode } from './text'

const KEY = 'paper-booted'
const TOKENS = ['Sai', '▁Sri', 'dhar', '▁Tar', 'ra']
const LINES = [
  '$ python -m portfolio --author "Sai Sridhar Tarra"',
  'tokenizing author name',
  'loading layers',
  'compiling the paper',
]

// The model boots up: a command runs, the name is tokenised, layers load,
// then the name decodes and the cover sheet lifts away. Once per visit.
export default function BootIntro({ onDone }) {
  const reduce = useReducedMotion()
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem(KEY)
    } catch {
      return true
    }
  })
  const [step, setStep] = useState(0)
  const shownAtStart = useRef(show && !reduce)

  const finish = () => {
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {
      /* private mode */
    }
    setShow(false)
  }

  useEffect(() => {
    if (reduce && show) finish()
    if (!show || reduce) {
      // nothing to animate: start the page now (otherwise onExitComplete does it)
      if (!shownAtStart.current) onDone?.()
      return undefined
    }
    const times = [250, 650, 1100, 1650, 2500]
    const ids = times.map((t, i) => setTimeout(() => setStep(i + 1), t))
    const end = setTimeout(finish, 3100)
    const skip = () => finish()
    window.addEventListener('keydown', skip)
    return () => {
      ids.forEach(clearTimeout)
      clearTimeout(end)
      window.removeEventListener('keydown', skip)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, reduce])

  return (
    <AnimatePresence onExitComplete={onDone}>
      {show && !reduce && (
        <motion.div
          key="boot"
          className="paper-grain fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-paper px-6 [perspective:1200px]"
          onClick={finish}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
        >
          <motion.div
            className="w-full max-w-xl"
            exit={{ y: '-60vh', rotateX: 28, opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.7, 0, 0.3, 1] }}
            style={{ transformOrigin: '50% 0%' }}
          >
            <div className="font-mono text-[13px] leading-7 text-ink/80 sm:text-sm">
              {LINES.map((l, i) =>
                step > i ? (
                  <motion.p key={l} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}>
                    {i === 0 ? <span className="text-ink">{l}</span> : <span>{l} <Dots done={step > i + 1} /></span>}
                    {i === 1 && step > 1 && (
                      <span className="mt-1 flex flex-wrap gap-1.5">
                        {TOKENS.map((t, k) => (
                          <motion.span
                            key={t}
                            initial={{ opacity: 0, y: 6, scale: 0.8 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ delay: k * 0.07 }}
                            className="rounded-[3px] border border-ink/25 bg-sheet px-1.5 text-xs text-ink"
                          >
                            {t}
                          </motion.span>
                        ))}
                      </span>
                    )}
                    {i === 2 && step > 2 && <LayerBar />}
                  </motion.p>
                ) : null,
              )}
            </div>
            <div className="mt-10 min-h-[4.5rem] text-center">
              {step >= 5 && (
                <h1 className="font-display text-[clamp(2.4rem,1.6rem+4vw,4.6rem)] font-medium leading-none tracking-[-0.02em] text-ink">
                  <Decode text="Sai Sridhar Tarra" speed={22} />
                </h1>
              )}
            </div>
          </motion.div>
          <p className="absolute bottom-6 font-mono text-[11px] text-ink/40">click or press any key to skip</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Dots({ done }) {
  return done ? <span className="text-accent">done</span> : <span className="inline-block animate-pulse">...</span>
}

function LayerBar() {
  return (
    <span className="mt-1 flex gap-1" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <motion.span
          key={i}
          className="h-2.5 w-5 rounded-[2px] border border-ink/40"
          initial={{ backgroundColor: 'rgba(0,0,0,0)' }}
          animate={{ backgroundColor: 'rgb(var(--c-ink))' }}
          transition={{ delay: 0.06 * i, duration: 0.15 }}
        />
      ))}
    </span>
  )
}
