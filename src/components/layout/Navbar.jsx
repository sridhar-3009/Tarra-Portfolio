import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiMenu, FiX, FiSun, FiMoon } from 'react-icons/fi'

export default function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('theme')
      if (saved) return saved
    } catch {}
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
      root.classList.remove('light')
    } else {
      root.classList.remove('dark')
      root.classList.add('light')
    }
    try { localStorage.setItem('theme', theme) } catch {}
  }, [theme])

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  const handleNavClick = (href, e) => {
    setMobileOpen(false)

    if (href === '/') {
      if (location.pathname === '/') {
        e.preventDefault()
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
      return
    }

    if (href.startsWith('/#')) {
      e.preventDefault()
      const targetId = href.replace('/#', '')

      if (location.pathname !== '/') {
        navigate('/', { state: { scrollTo: targetId } })
      } else {
        if (window.__goToLayer?.(targetId)) return
        const elem = document.getElementById(targetId)
        if (elem) {
          elem.scrollIntoView({ behavior: 'smooth' })
        }
      }
    }
  }

  // Just the main pages. Home sections (experience, contact) are a scroll away,
  // and Agent Skills is listed on the Projects page and in the footer.
  const navItems = [
    { label: 'Projects', href: '/projects' },
    { label: 'Papers', href: '/papers' },
    { label: 'Articles', href: '/blog' },
    { label: 'Videos', href: '/videos' },
    { label: 'Code Drops', href: '/code-drops' },
    { label: 'Vibe Shitting', href: '/vibe-shitting' },
  ]
  const callHref = '/#book-a-call'

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-paper/90 backdrop-blur-md border-b border-ink/15 py-3'
          : 'bg-paper/70 backdrop-blur-sm py-4 border-b border-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        
        {/* Brand */}
        <Link
          to="/"
          onClick={(e) => handleNavClick('/', e)}
          className="flex items-center gap-3 group"
        >
          <span className="font-display text-[1.15rem] font-medium tracking-tight text-ink">
            Sai Sridhar Tarra
          </span>
        </Link>

        {/* Desktop Nav Items */}
        <nav className="hidden md:flex items-center gap-0.5 font-mono text-[11.5px] uppercase tracking-[0.12em]">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.href)

            return (
              <Link
                key={item.label}
                to={item.href}
                onClick={(e) => handleNavClick(item.href, e)}
                className={`relative px-3 py-1.5 transition-colors after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-accent after:transition-transform after:duration-300 ${
                  isActive
                    ? 'text-ink after:scale-x-100'
                    : 'text-ink/70 hover:text-ink after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link
            to={callHref}
            onClick={(e) => handleNavClick(callHref, e)}
            className="hidden sm:inline-flex items-center rounded-[3px] border border-ink px-3 py-1.5 font-mono text-[11.5px] uppercase tracking-[0.12em] text-ink transition-colors hover:border-accent hover:bg-accent hover:text-paper"
          >
            Book a call
          </Link>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-all"
          >
            {theme === 'dark' ? <FiSun className="w-4 h-4 text-ink" /> : <FiMoon className="w-4 h-4 text-ink" />}
          </button>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle mobile menu"
            className="md:hidden p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300"
          >
            {mobileOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-b border-ink/15 bg-paper/95 px-4 py-4 space-y-1 font-mono text-sm uppercase tracking-[0.1em]"
          >
            {[...navItems, { label: 'Book a call', href: callHref }].map((item) => (
              <Link
                key={item.label}
                to={item.href}
                onClick={(e) => handleNavClick(item.href, e)}
                className="block px-4 py-2.5 rounded-lg text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                {item.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
