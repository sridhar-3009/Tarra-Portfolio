import React, { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { PASSPHRASE, WORDS, useTokens } from './tokens'
import { papers, papersTotal } from '../../papers'
import { games } from '../../games'

// Appendix Z: a sealed sheet. The five hidden tokens spell the passphrase,
// but you still have to put the words in the right order.
export default function LockedLayer() {
  const { found, unlocked, unlock } = useTokens()
  const reduce = useReducedMotion()
  const [value, setValue] = useState('')
  const [shake, setShake] = useState(0)

  const tryOpen = (e) => {
    e.preventDefault()
    const v = value.toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim()
    if (v === PASSPHRASE) unlock()
    else setShake((n) => n + 1)
  }

  return (
    <section id="appendix-z" aria-labelledby="appendix-z-title" className="relative scroll-mt-24 [perspective:1400px]" style={{ zIndex: 20 }}>
      <div className="relative overflow-hidden rounded-[4px] border border-dashed border-ink/40 bg-sheet px-5 py-10 sm:px-12 sm:py-14">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.18em] text-ink/60">
          <span className="text-accent">§Z</span>
          <span className="mx-2 text-ink/30">/</span>
          {unlocked ? 'Appendix, declassified' : 'Appendix, sealed'}
        </p>
        <h2 id="appendix-z-title" className="font-display text-[clamp(1.9rem,1.2rem+2.6vw,3.1rem)] font-medium leading-[1.08] text-ink">
          {unlocked ? "Reviewer 2's report" : 'Appendix Z'}
        </h2>

        <AnimatePresence mode="wait">
          {!unlocked ? (
            <motion.div key="locked" exit={reduce ? undefined : { rotateX: 70, opacity: 0, y: -30 }} transition={{ duration: 0.5 }} style={{ transformOrigin: '50% 0%' }}>
              <div className="mt-6 grid gap-8 md:grid-cols-[auto_1fr] md:items-center">
                <Padlock />
                <div>
                  <p className="max-w-xl text-lg leading-relaxed text-ink">
                    This appendix is sealed. Five tokens are hidden somewhere in this paper. Each one gives you a word of the
                    passphrase, but not where it goes. Put them in the right order to open it.
                  </p>
                  <p className="mt-4 font-mono text-sm text-ink/70">
                    found {found.length}/{WORDS.length}
                    {found.length > 0 && (
                      <>
                        :{' '}
                        {found.map((i) => (
                          <span key={i} className="mx-0.5 rounded-[3px] border border-accent/60 px-1 text-accent">
                            {WORDS[i]}
                          </span>
                        ))}
                      </>
                    )}
                  </p>
                  <motion.form
                    key={shake}
                    onSubmit={tryOpen}
                    animate={shake && !reduce ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
                    transition={{ duration: 0.4 }}
                    className="mt-5 flex max-w-md gap-2"
                  >
                    <input
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                      placeholder="passphrase"
                      aria-label="Passphrase"
                      autoComplete="off"
                      spellCheck={false}
                      className="min-w-0 flex-1 rounded-md border border-ink/30 bg-paper px-3 py-2 font-mono text-sm text-ink outline-none focus:border-accent"
                    />
                    <button type="submit" className="rounded-md border border-ink bg-ink px-4 py-2 font-mono text-sm text-paper transition hover:bg-accent hover:border-accent">
                      unseal
                    </button>
                  </motion.form>
                  {shake > 0 && <p className="mt-2 font-hand text-xl text-accent">Not quite. Order matters.</p>}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div key="open" initial={reduce ? false : { rotateX: -60, opacity: 0, y: 30 }} animate={{ rotateX: 0, opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }} style={{ transformOrigin: '50% 0%' }}>
              <Confetti />
              <p className="mt-4 font-mono text-sm text-ink/60">Recommendation: <span className="text-accent">strong accept</span></p>
              <ol className="mt-6 max-w-2xl list-decimal space-y-4 pl-5 text-lg leading-relaxed text-ink marker:font-mono marker:text-accent">
                <li>
                  <b>Summary.</b> The author claims to reproduce {papersTotal || 103} papers. So far there are {papers.length}. We look forward to the
                  remaining {(papersTotal || 103) - papers.length}.
                </li>
                <li>
                  <b>Weakness.</b> Section 7 contains {games.length} browser games. It is unclear when the author sleeps.
                </li>
                <li>
                  <b>Minor.</b> Section 8 appears to be holiday photos. The Highland cow, however, is a strong contribution.
                </li>
                <li>
                  <b>Question for the author.</b> You found every hidden token and put them in order. Have you considered
                  booking a call?
                </li>
              </ol>
              <a href="#book-a-call" className="mt-8 inline-block font-mono text-sm text-ink underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
                respond to reviewer → book a call
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}

function Padlock() {
  const reduce = useReducedMotion()
  return (
    <motion.svg
      viewBox="0 0 80 96"
      className="h-28 w-24 text-ink"
      aria-hidden="true"
      animate={reduce ? undefined : { rotate: [0, -3, 3, 0] }}
      transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 2 }}
    >
      <path d="M20 42V28a20 20 0 0 1 40 0v14" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <rect x="8" y="42" width="64" height="48" rx="6" fill="rgb(var(--c-highlight))" stroke="currentColor" strokeWidth="4" />
      <circle cx="40" cy="62" r="6" fill="currentColor" />
      <path d="M40 66v12" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </motion.svg>
  )
}

function Confetti() {
  const reduce = useReducedMotion()
  if (reduce) return null
  const bits = Array.from({ length: 28 }, (_, i) => i)
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden">
      {bits.map((i) => (
        <motion.span
          key={i}
          className={`absolute top-0 block h-3 w-1.5 rounded-[1px] ${i % 3 === 0 ? 'bg-accent' : i % 3 === 1 ? 'bg-ink' : 'bg-highlight'}`}
          style={{ left: `${(i * 37) % 100}%` }}
          initial={{ y: -20, rotate: 0, opacity: 1 }}
          animate={{ y: 420 + (i % 5) * 40, rotate: 360 + i * 40, opacity: 0 }}
          transition={{ duration: 1.8 + (i % 4) * 0.3, delay: (i % 7) * 0.05, ease: 'easeIn' }}
        />
      ))}
    </div>
  )
}
