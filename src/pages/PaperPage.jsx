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
import { FiArrowLeft, FiBookOpen, FiFileText, FiGithub } from 'react-icons/fi'
import { getPaper } from '../papers'
import { Pill } from '../components/home/ui'
import Mermaid from '../components/papers/Mermaid'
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
    return <img alt={alt} loading="lazy" {...props} className="mx-auto h-auto max-w-full rounded-lg" />
  },
}

export default function PaperPage() {
  const { slug } = useParams()
  const paper = getPaper(slug)
  if (!paper) return <NotFound />

  return (
    <article className="space-y-8">
      <Helmet>
        <title>{`${paper.number}. ${paper.authors} (${paper.year}) · Paper Implementations`}</title>
        <meta name="description" content={`${paper.authors} (${paper.year}): ${paper.idea}. My implementation and notes.`} />
      </Helmet>

      <header className="space-y-5 border-b border-zinc-200 pb-8 dark:border-zinc-800">
        <Link to="/papers" className="inline-flex items-center gap-1.5 text-ink/70 hover:text-ink">
          <FiArrowLeft className="h-4 w-4" /> All paper implementations
        </Link>
        <h1 className="font-display font-extrabold text-ink text-[clamp(2rem,1.4rem+2.6vw,3.25rem)] leading-[1.08] tracking-[-0.01em]">
          {paper.title}
        </h1>
        <div className="flex flex-wrap gap-3">
          {paper.paperUrl && (
            <Pill href={paper.paperUrl}>
              <FiFileText /> Original {paper.paperKind || 'paper'}
            </Pill>
          )}
          {paper.notebookUrl && (
            <Pill href={paper.notebookUrl}>
              <FiBookOpen /> My notebook
            </Pill>
          )}
          <Pill href={paper.sourceUrl}>
            <FiGithub /> Source code
          </Pill>
        </div>
      </header>

      <div className="prose dark:prose-invert max-w-none prose-blockquote:not-italic prose-blockquote:font-normal [&_blockquote_p]:before:content-none [&_blockquote_p]:after:content-none text-base leading-relaxed text-zinc-800 dark:text-zinc-300 sm:text-lg [&_.katex-display]:overflow-x-auto [&_.katex-display]:py-1 [&_table]:block [&_table]:overflow-x-auto">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeSlug, [rehypeHighlight, { plainText: ['mermaid'] }], rehypeKatex]}
          components={markdownComponents}
        >
          {paper.content}
        </ReactMarkdown>
      </div>
    </article>
  )
}
