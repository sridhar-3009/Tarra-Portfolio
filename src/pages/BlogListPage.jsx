import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { blogPosts, getAllCategories } from '../blog'
import { formatDate } from '../utils/blogUtils'
import Sheet from '../components/paper/Sheet'
import { PageHeader, Chips, SearchField, SheetCard, EASE } from '../components/paper/page'

export default function BlogListPage() {
  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')

  const categories = useMemo(() => Array.from(new Set(['All', ...getAllCategories()])), [])

  const filteredPosts = useMemo(() => {
    return blogPosts.filter((post) => {
      const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory
      const q = query.toLowerCase()
      const matchesSearch =
        !query ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags?.some((t) => t.toLowerCase().includes(q))
      return matchesCategory && matchesSearch
    })
  }, [query, selectedCategory])

  // newest year first; posts are already newest first
  const byYear = {}
  for (const p of filteredPosts) (byYear[String(p.date).slice(0, 4)] ||= []).push(p)
  const years = Object.keys(byYear).sort((a, b) => b - a)

  return (
    <div className="space-y-10">
      <Helmet>
        <title>Articles & Technical Notes | Sai Sridhar Tarra</title>
        <meta name="description" content="Technical articles, research notes, and engineering guides on Machine Learning, LLMs, and Software Systems." />
      </Helmet>

      <PageHeader
        crumbs={[{ to: '/', label: 'home' }, { label: 'articles' }]}
        n={5}
        kicker="Writing"
        title="Articles & Notes"
        lede="Deep dives into machine learning research, LLMs, MLOps, and real-world software engineering."
        meta={<span>{blogPosts.length} articles</span>}
      />

      <div className="space-y-5">
        <SearchField value={query} onChange={setQuery} placeholder="search by title, tag or topic" label="Search articles" />
        <Chips options={categories} value={selectedCategory} onChange={setSelectedCategory} label="Category" id="blog-cat" />
        <p className="font-mono text-xs text-ink/50" aria-live="polite">
          {filteredPosts.length} result{filteredPosts.length === 1 ? '' : 's'}
        </p>
      </div>

      {filteredPosts.length === 0 ? (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-[4px] border border-dashed border-ink/30 py-14 text-center font-mono text-sm text-ink/60"
        >
          0 results for &quot;{query}&quot;. Try a shorter query.
        </motion.p>
      ) : (
        <div className="flex flex-col gap-10">
          {years.map((y, yi) => (
            <Sheet key={y} id={`year-${y}`} n={`5.${yi + 1}`} z={yi + 1} kicker="Published" title={y} page={`5.${yi + 1}`}>
              <div className="grid gap-6 md:grid-cols-2">
                <AnimatePresence mode="popLayout">
                  {byYear[y].map((post, idx) => {
                    const lead = yi === 0 && idx === 0 && !query && selectedCategory === 'All'
                    return (
                      <motion.div
                        key={post.slug}
                        layout
                        exit={{ opacity: 0, scale: 0.95, rotate: idx % 2 ? 2 : -2 }}
                        transition={{ duration: 0.3, ease: EASE }}
                        className={lead ? 'md:col-span-2' : ''}
                      >
                        <PostCard post={post} idx={idx} lead={lead} />
                      </motion.div>
                    )
                  })}
                </AnimatePresence>
              </div>
            </Sheet>
          ))}
        </div>
      )}
    </div>
  )
}

function PostCard({ post, idx, lead }) {
  return (
    <SheetCard to={`/blog/${post.slug}`} i={idx}>
      <span className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/55">
        <span className="text-accent">{post.category}</span>
        <span>{formatDate(post.date)}</span>
        <span>{post.readTime}</span>
      </span>
      <span
        className={`mt-3 block font-display font-medium leading-tight text-ink transition-colors group-hover:text-accent ${
          lead ? 'text-[clamp(1.7rem,1.2rem+2vw,2.6rem)]' : 'text-2xl'
        }`}
      >
        {post.title}
      </span>
      <span className="mt-3 block grow leading-relaxed text-ink/75">{post.excerpt}</span>
      <span className="mt-5 flex items-center justify-between gap-3 border-t border-ink/10 pt-4 font-mono text-xs">
        <span className="hidden truncate text-ink/45 sm:block">{post.tags?.slice(0, 3).map((t) => `#${t}`).join('  ')}</span>
        <span className="ml-auto whitespace-nowrap text-ink transition-transform group-hover:translate-x-1">
          [<span className="underline decoration-accent decoration-2 underline-offset-4">read</span>] →
        </span>
      </span>
    </SheetCard>
  )
}
