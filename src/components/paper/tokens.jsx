import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

// Five tokens are hidden around the paper. Each one reveals a word of the
// passphrase for the locked appendix, in the order you find them.
export const WORDS = ['attention', 'is', 'all', 'you', 'need']
export const PASSPHRASE = WORDS.join(' ')
const KEY = 'paper-tokens-found'
const UNLOCK_KEY = 'paper-appendix-unlocked'

const Ctx = createContext(null)

function load(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return v ?? fallback
  } catch {
    return fallback
  }
}
function save(key, v) {
  try {
    localStorage.setItem(key, JSON.stringify(v))
  } catch {
    /* private mode */
  }
}

export function TokenProvider({ children }) {
  const [found, setFound] = useState(() => load(KEY, [])) // indices, in the order found
  const [unlocked, setUnlocked] = useState(() => load(UNLOCK_KEY, false))
  const [toast, setToast] = useState(null)

  const find = useCallback((i) => {
    setFound((f) => {
      if (f.includes(i)) return f
      const next = [...f, i]
      save(KEY, next)
      setToast({ word: WORDS[i], count: next.length, key: Math.random() })
      return next
    })
  }, [])

  const unlock = useCallback(() => {
    setUnlocked(true)
    save(UNLOCK_KEY, true)
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(t)
  }, [toast])

  return (
    <Ctx.Provider value={{ found, find, unlocked, unlock }}>
      {children}
      <TokenTray found={found} toast={toast} unlocked={unlocked} />
    </Ctx.Provider>
  )
}

export const useTokens = () => useContext(Ctx)

// A tiny token chip, tucked into the page. Faint until you find it.
export function HiddenToken({ i, className = '' }) {
  const ctx = useTokens()
  if (!ctx) return null
  const got = ctx.found.includes(i)
  return (
    <button
      type="button"
      onClick={() => ctx.find(i)}
      aria-label={got ? `Token found: ${WORDS[i]}` : 'A strange token'}
      title={got ? WORDS[i] : undefined}
      className={`group relative inline-flex items-center rounded-[3px] border px-1 align-middle font-mono text-[10px] leading-4 transition ${
        got
          ? 'border-accent bg-accent/10 text-accent'
          : 'border-ink/20 text-ink/30 hover:-translate-y-0.5 hover:rotate-3 hover:border-accent hover:text-accent'
      } ${className}`}
    >
      {got ? WORDS[i] : '<unk>'}
      {!got && <span className="absolute -inset-1 animate-ping rounded-[3px] border border-accent/30 opacity-0 group-hover:opacity-100" />}
    </button>
  )
}

function TokenTray({ found, toast, unlocked }) {
  if (!found.length) return null
  return (
    <div className="pointer-events-none fixed bottom-4 left-4 z-40 flex flex-col items-start gap-2">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.key}
            initial={{ opacity: 0, y: 12, rotate: -2 }}
            animate={{ opacity: 1, y: 0, rotate: -1 }}
            exit={{ opacity: 0, y: 8 }}
            className="rounded-md border border-ink/20 bg-sheet px-3 py-2 font-mono text-xs text-ink shadow-lg"
          >
            token found: <b className="text-accent">&quot;{toast.word}&quot;</b> · {toast.count}/{WORDS.length}
            {toast.count === WORDS.length && <span className="block text-ink/70">all five. Appendix Z is waiting.</span>}
          </motion.div>
        )}
      </AnimatePresence>
      <a
        href="#appendix-z"
        className="pointer-events-auto rounded-full border border-ink/20 bg-sheet/90 px-3 py-1 font-mono text-[11px] text-ink/70 shadow-sm backdrop-blur hover:text-ink"
      >
        {unlocked ? 'appendix z unlocked' : `tokens ${found.length}/${WORDS.length}: ${found.map((i) => WORDS[i]).join(' · ')}`}
      </a>
    </div>
  )
}
