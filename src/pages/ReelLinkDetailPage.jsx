import React, { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { getBySlug, reelLinks } from '../data/reelLinks'
import { PageHeader, Ref, Rise, PrevNext, EASE } from '../components/paper/page'

export default function ReelLinkDetailPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const item = getBySlug(slug)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (!item) navigate('/code-drops', { replace: true })
  }, [item, navigate])

  if (!item) return null
  const i = reelLinks.indexOf(item)
  const prev = reelLinks[i - 1]
  const next = reelLinks[i + 1]
  const host = (() => {
    try {
      return new URL(item.link).host
    } catch {
      return item.link
    }
  })()
  const path = (() => {
    try {
      return new URL(item.link).pathname.replace(/^\//, '')
    } catch {
      return ''
    }
  })()

  return (
    <div className="space-y-10">
      <Helmet>
        <title>{item.title} | Code Drops — Sai Sridhar Tarra</title>
        <meta name="description" content={item.description} />
      </Helmet>

      <PageHeader
        size="md"
        ghost={String(i + 1)}
        crumbs={[{ to: '/', label: 'home' }, { to: '/code-drops', label: 'code-drops' }, { label: item.slug }]}
        kicker={`Listing ${i + 1} · ${item.tag}`}
        title={item.title}
        lede={item.description}
        meta={<span>published {item.date}</span>}
      />

      <Rise>
        <figure className="overflow-hidden rounded-[4px] border border-ink/20 bg-sheet shadow-[0_30px_70px_-40px_rgb(var(--c-ink)/0.45)]">
          <div className="flex items-center gap-2 border-b border-ink/15 px-4 py-2.5 font-mono text-[11px] text-ink/50">
            <span className="h-2.5 w-2.5 rounded-full bg-accent/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-highlight" />
            <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
            <span className="ml-3 truncate">{host}</span>
          </div>
          <div className="px-5 py-7 font-mono text-sm leading-7 sm:px-8">
            {[
              <>
                <span className="text-ink/40">$</span> open <span className="text-accent">{item.link}</span>
              </>,
              <span className="text-ink/50"># {path || host}</span>,
              <span className="text-ink/50"># {item.description}</span>,
            ].map((line, k) => (
              <motion.p
                key={k}
                className="break-all text-ink"
                initial={reduce ? false : { opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + k * 0.35, duration: 0.4, ease: EASE }}
              >
                {line}
              </motion.p>
            ))}
            <motion.span
              aria-hidden="true"
              className="mt-1 inline-block h-4 w-2 bg-ink/70"
              animate={reduce ? undefined : { opacity: [1, 0, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          </div>
          <figcaption className="border-t border-ink/15 px-5 py-3 text-sm italic text-ink/70 sm:px-8">
            <span className="font-semibold not-italic text-ink">Listing {i + 1}.</span> {item.title}, from the reel.
          </figcaption>
        </figure>
      </Rise>

      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Ref href={item.link} label="code">{(item.cta || 'view source code').toLowerCase()}</Ref>
        <Ref to="/code-drops" label="all">every code drop</Ref>
      </div>

      <PrevNext
        prev={prev && { to: `/code-drops/${prev.slug}`, kicker: '← previous', title: prev.title, sub: prev.tag }}
        next={next && { to: `/code-drops/${next.slug}`, kicker: 'next →', title: next.title, sub: next.tag }}
      />
    </div>
  )
}
