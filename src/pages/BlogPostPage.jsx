import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import rehypeSlug from 'rehype-slug'
import 'highlight.js/styles/github-dark.css'
import { blogPosts, getPostBySlug } from '../blog'
import { formatDate } from '../utils/blogUtils'
import { personal } from '../data/personal'
import { PageHeader, Ref, ReadingProgress, Rise, PrevNext, EASE } from '../components/paper/page'

export default function BlogPostPage() {
  const { slug } = useParams()
  const post = getPostBySlug(slug)
  const [copied, setCopied] = useState(false)
  const bodyRef = useRef(null)

  if (!post) {
    return (
      <div className="space-y-6 py-20 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">404 / article</p>
        <h1 className="font-display text-4xl text-ink">That article isn&apos;t in this paper.</h1>
        <p className="font-mono text-sm text-ink/60">No article called &quot;{slug}&quot;.</p>
        <Ref to="/blog" label="back">all articles</Ref>
      </div>
    )
  }

  const shareUrl = window.location.href
  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const i = blogPosts.findIndex((p) => p.slug === post.slug)
  const newer = blogPosts[i - 1]
  const older = blogPosts[i + 1]

  return (
    <article className="space-y-10">
      <ReadingProgress />
      <Helmet>
        <title>{`${post.title} | Sai Sridhar Tarra`}</title>
        <meta name="description" content={post.excerpt} />
      </Helmet>

      <PageHeader
        size="md"
        crumbs={[{ to: '/', label: 'home' }, { to: '/blog', label: 'articles' }, { label: post.slug.slice(0, 28) + (post.slug.length > 28 ? '…' : '') }]}
        kicker={post.category}
        ghost="¶"
        title={post.title}
        meta={
          <>
            <span className="smallcaps font-display text-sm normal-case tracking-normal text-ink/80">{personal.name}</span>
            <span>{formatDate(post.date)}</span>
            <span>{post.readTime}</span>
          </>
        }
      />

      <Rise>
        <div className="mx-auto max-w-3xl border-y border-ink/20 py-6">
          <p className="mb-2 text-center font-display text-lg font-semibold smallcaps text-ink">Abstract</p>
          <p className="text-justify text-[1.1rem] leading-[1.75] text-ink/90 [hyphens:auto]">{post.excerpt}</p>
          {post.tags?.length > 0 && (
            <p className="mt-4 text-[0.95rem] text-ink/75">
              <span className="font-semibold italic">Keywords:</span> {post.tags.join(', ')}
            </p>
          )}
        </div>
      </Rise>

      <Rise>
        <div className="rounded-[4px] border border-ink/15 bg-sheet px-5 py-10 shadow-[0_30px_70px_-40px_rgb(var(--c-ink)/0.45)] sm:px-12 sm:py-12 lg:grid lg:grid-cols-[minmax(0,1fr)_13rem] lg:gap-12">
          <div ref={bodyRef} className="paper-prose dropcap prose max-w-none dark:prose-invert prose-headings:font-display">
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug, rehypeHighlight]}>
              {post.content.replace(/^\s*#\s+[^\n]*\n/, '')}
            </ReactMarkdown>
          </div>
          <Contents bodyRef={bodyRef} slug={post.slug} />
        </div>
      </Rise>

      <div className="flex flex-col gap-4 border-t border-ink/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-ink/50">Share</span>
          <Ref href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(shareUrl)}`} label="x">post</Ref>
          <Ref href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`} label="in">linkedin</Ref>
          <Ref onClick={copyLink} label="url">{copied ? 'copied' : 'copy link'}</Ref>
        </div>
        <Ref to="/blog" label="all">more articles</Ref>
      </div>

      <PrevNext
        prev={newer && { to: `/blog/${newer.slug}`, kicker: '← newer', title: newer.title }}
        next={older && { to: `/blog/${older.slug}`, kicker: 'older →', title: older.title }}
      />
    </article>
  )
}

// Margin table of contents, read from the rendered headings. The section
// you're reading is marked in red.
function Contents({ bodyRef, slug }) {
  const reduce = useReducedMotion()
  const [items, setItems] = useState([])
  const [active, setActive] = useState(null)

  useEffect(() => {
    const root = bodyRef.current
    if (!root) return undefined
    const hs = [...root.querySelectorAll('h2[id]')]
    setItems(hs.map((h) => ({ id: h.id, text: h.textContent })))
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setActive(vis[0].target.id)
      },
      { rootMargin: '0px 0px -70% 0px' },
    )
    hs.forEach((h) => io.observe(h))
    return () => io.disconnect()
  }, [bodyRef, slug])

  if (items.length < 2) return null
  return (
    <nav aria-label="Contents" className="hidden lg:block">
      <div className="sticky top-28">
        <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-ink/50">Contents</p>
        <ol className="space-y-2 border-l border-ink/15">
          {items.map((it, k) => (
            <motion.li
              key={it.id}
              initial={reduce ? false : { opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, ease: EASE, delay: 0.4 + k * 0.05 }}
              className="relative"
            >
              {active === it.id && (
                <motion.span layoutId="toc-mark" className="absolute -left-px top-0 h-full w-[2px] bg-accent" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
              )}
              <a
                href={`#${it.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  const el = document.getElementById(it.id)
                  if (!el) return
                  if (window.__lenis) window.__lenis.scrollTo(el, { offset: -100, duration: 1.2 })
                  else el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
                className={`block pl-3 text-[13px] leading-snug transition-colors ${active === it.id ? 'text-accent' : 'text-ink/60 hover:text-ink'}`}
              >
                <span className="mr-1.5 font-mono text-[11px] text-ink/35">{k + 1}</span>
                {it.text}
              </a>
            </motion.li>
          ))}
        </ol>
      </div>
    </nav>
  )
}
