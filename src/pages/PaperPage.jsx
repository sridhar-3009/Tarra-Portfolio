import React from 'react'
import { Helmet } from 'react-helmet-async'
import { Link, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import rehypeHighlight from 'rehype-highlight'
import rehypeSlug from 'rehype-slug'
import 'katex/dist/katex.min.css'
import { getPaper, papers, stages } from '../papers'
import Mermaid from '../components/papers/Mermaid'
import { PageHeader, Ref, ReadingProgress, Rise, PrevNext } from '../components/paper/page'
import NotFound from './NotFound'

// How README markdown is rendered: mermaid blocks become diagrams, links to
// other paper pages stay inside the site, everything else opens on GitHub.
const markdownComponents = {
  pre({ children, ...props }) {
    const child = React.Children.toArray(children)[0]
    const className = child?.props?.className || ''
    if (/language-mermaid/.test(className)) {
      return <Mermaid code={String(child.props.children).replace(/\n$/, '')} />
    }
    return <pre {...props}>{children}</pre>
  },
  a({ href = '', children, ...props }) {
    if (href.startsWith('/')) return <Link to={href}>{children}</Link>
    const external = /^https?:/.test(href)
    return (
      <a href={href} {...props} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
      </a>
    )
  },
  img({ alt = '', ...props }) {
    return <img alt={alt} loading="lazy" {...props} className="mx-auto h-auto max-w-full" />
  },
}

export default function PaperPage() {
  const { slug } = useParams()
  const paper = getPaper(slug)
  if (!paper) return <NotFound />

  const idx = papers.findIndex((p) => p.slug === paper.slug)
  const prev = papers[idx - 1]
  const next = papers[idx + 1]
  const stage = stages?.find((s) => Number(s.number) === Number(paper.stage))
  // the README starts with its own title; the header already shows it
  const body = paper.content.replace(/^\s*#\s+[^\n]*\n/, '')

  return (
    <article className="space-y-10">
      <ReadingProgress />
      <Helmet>
        <title>{`${paper.number}. ${paper.authors} (${paper.year}) · Paper Implementations`}</title>
        <meta name="description" content={`${paper.authors} (${paper.year}): ${paper.idea}. My implementation and notes.`} />
      </Helmet>

      <PageHeader
        size="md"
        ghost={paper.number}
        crumbs={[{ to: '/', label: 'home' }, { to: '/papers', label: 'papers' }, { label: paper.number }]}
        kicker={`Paper ${paper.number} · ${paper.year}${stage ? ` · Stage ${stage.number}: ${stage.name}` : ''}`}
        title={`${paper.authors} (${paper.year})`}
        lede={paper.idea.charAt(0).toUpperCase() + paper.idea.slice(1) + '.'}
        meta={
          <>
            {paper.paperUrl && <Ref href={paper.paperUrl} label={paper.paperKind === 'book' ? 'book' : 'PDF'}>original {paper.paperKind || 'paper'}</Ref>}
            {paper.notebookUrl && <Ref href={paper.notebookUrl} label="ipynb">my notebook</Ref>}
            <Ref href={paper.sourceUrl} label="code">source</Ref>
          </>
        }
      />

      <Rise>
        <div className="rounded-[4px] border border-ink/15 bg-sheet px-5 py-10 shadow-[0_30px_70px_-40px_rgb(var(--c-ink)/0.45)] sm:px-12 sm:py-12">
          <div className="paper-prose prose max-w-none dark:prose-invert prose-headings:font-display [&_.katex-display]:overflow-x-auto [&_.katex-display]:py-1 [&_table]:block [&_table]:overflow-x-auto">
            <ReactMarkdown
              remarkPlugins={[remarkGfm, remarkMath]}
              rehypePlugins={[rehypeSlug, [rehypeHighlight, { plainText: ['mermaid'] }], rehypeKatex]}
              components={markdownComponents}
            >
              {body}
            </ReactMarkdown>
          </div>
          <footer className="mt-12 flex items-center justify-center gap-3 font-mono text-xs text-ink/40">
            <span className="h-px w-10 bg-ink/20" />
            {paper.number}
            <span className="h-px w-10 bg-ink/20" />
          </footer>
        </div>
      </Rise>

      <PrevNext
        prev={prev && { to: `/papers/${prev.slug}`, kicker: `← ${prev.number}`, title: prev.authors, sub: prev.idea }}
        next={next && { to: `/papers/${next.slug}`, kicker: `${next.number} →`, title: next.authors, sub: next.idea }}
      />
    </article>
  )
}
