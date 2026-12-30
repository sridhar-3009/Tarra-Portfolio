import React from 'react'
import { Link } from 'react-router-dom'
import { FiArrowUp, FiGithub, FiLinkedin, FiTwitter, FiMail } from 'react-icons/fi'
import { personal } from '../../data/personal'

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="mt-10 w-full border-t border-ink/15 py-8 px-4 sm:px-6 transition-colors duration-300">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs text-ink/55">
        
        <div className="flex items-center gap-3">
          <span>© {new Date().getFullYear()} {personal.name}</span>
          <span>•</span>
          <span>{personal.location}</span>
        </div>

        <div className="flex items-center gap-4">
          <Link to="/" className="hover:text-accent transition-colors">Home</Link>
          <Link to="/blog" className="hover:text-accent transition-colors">Articles</Link>
          <Link to="/code-drops" className="hover:text-accent transition-colors">Code Drops</Link>
          <Link to="/agent-skills" className="hover:text-accent transition-colors">Agent Skills</Link>
          <button
            onClick={scrollToTop}
            aria-label="Back to top"
            className="flex items-center gap-1 text-ink/55 hover:text-accent transition-colors ml-2"
          >
            <span>Top</span>
            <FiArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  )
}
