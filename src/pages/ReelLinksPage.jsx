import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { reelLinks, getAllTags } from '../data/reelLinks'
import Sheet from '../components/paper/Sheet'
import { PageHeader, Chips, SheetCard, EASE } from '../components/paper/page'

export default function ReelLinksPage() {
  const [activeTag, setActiveTag] = useState('All')
  const tags = getAllTags()

  const filtered = useMemo(() => (activeTag === 'All' ? reelLinks : reelLinks.filter((r) => r.tag === activeTag)), [activeTag])
  // one sheet per tag, biggest first
  const groups = useMemo(() => {
    const m = {}
    for (const r of filtered) (m[r.tag] ||= []).push(r)
    return Object.entries(m).sort((a, b) => b[1].length - a[1].length)
  }, [filtered])

  return (
    <div className="space-y-10">
      <Helmet>
        <title>Code Drops & Snippets | Sai Sridhar Tarra</title>
        <meta name="description" content="Direct code snippets, repos, and tools shared across Instagram reels and open source by Sai Sridhar Tarra." />
      </Helmet>

      <PageHeader
        crumbs={[{ to: '/', label: 'home' }, { label: 'code-drops' }]}
        n={6}
        kicker="Supplementary material"
        title="Code Drops"
        lede="Quick links, gists and repositories for the code I share in reels, tutorials and open source."
        meta={<span>{reelLinks.length} listings</span>}
      />

      <Chips options={tags} value={activeTag} onChange={setActiveTag} label="Tag" id="reel-tag" />

      <div className="flex flex-col gap-10">
        {groups.map(([tag, items], gi) => (
          <Sheet key={tag} id={`tag-${gi}`} n={`6.${gi + 1}`} z={gi + 1} kicker="Listings" title={tag} page={`6.${gi + 1}`}>
            <div className="grid gap-5 sm:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {items.map((item, idx) => (
                  <motion.div key={item.id} layout exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3, ease: EASE }}>
                    <SheetCard to={`/code-drops/${item.slug}`} i={idx}>
                      <span className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-ink/55">
                        <span className="text-accent">Listing {reelLinks.indexOf(item) + 1}</span>
                        <span>{item.date}</span>
                      </span>
                      <span className="mt-3 block font-display text-2xl leading-tight text-ink transition-colors group-hover:text-accent">{item.title}</span>
                      <span className="mt-2 block grow leading-relaxed text-ink/75">{item.description}</span>
                      <span className="mt-5 block border-t border-ink/10 pt-4 font-mono text-xs text-ink transition-transform group-hover:translate-x-1">
                        [<span className="underline decoration-accent decoration-2 underline-offset-4">open</span>] {(item.cta || 'view snippet').toLowerCase()} →
                      </span>
                    </SheetCard>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </Sheet>
        ))}
      </div>
    </div>
  )
}
