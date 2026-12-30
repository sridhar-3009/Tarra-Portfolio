import React, { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { FiMail, FiPhone, FiGithub, FiLinkedin, FiTwitter } from 'react-icons/fi'
import { personal } from '../data/personal'
import { projects } from '../data/projects'
import { experiences } from '../data/experience'
import { certifications } from '../data/certifications'
import { agentSkills } from '../data/agentSkills'
import { photos } from '../data/photos'
import { reelLinks } from '../data/reelLinks'
import { blogPosts } from '../blog'
import { papers, papersTotal } from '../papers'
import { games } from '../games'
import { formatDate } from '../utils/blogUtils'
import { Pill, Rows, Row } from '../components/home/ui'
import PhotoPile from '../components/home/PhotoPile'
import BookCall from '../components/sections/BookCall'
import BootIntro, { willPlayIntro } from '../components/paper/BootIntro'
import Sheet from '../components/paper/Sheet'
import DepthJourney from '../components/paper/DepthJourney'
import InkNetwork from '../components/paper/InkNetwork'
import LockedLayer from '../components/paper/LockedLayer'
import { TokenProvider, HiddenToken } from '../components/paper/tokens'
import { Decode, StreamText, MarginNote, InkUnderline, Highlight } from '../components/paper/text'

const HOME_PROJECTS = 4
const EASE = [0.2, 0.8, 0.2, 1]

export default function Home() {
  const location = useLocation()
  const reduce = useReducedMotion()
  const wide = useMedia('(min-width: 768px)')
  const depth = wide && !reduce
  const [started, setStarted] = useState(false)
  // the intro zooms out onto the cover figure, so that figure starts already in place
  const [handoff] = useState(willPlayIntro)
  const [landed, setLanded] = useState(!handoff)

  useEffect(() => {
    const target = location.state?.scrollTo
    if (!target) return undefined
    const timer = setTimeout(() => {
      if (window.__goToLayer?.(target)) return
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' })
    }, 400)
    return () => clearTimeout(timer)
  }, [location.state])

  const layers = useLayers(started, handoff, landed)

  return (
    <TokenProvider>
      <Helmet>
        <title>{personal.name} | AI &amp; Software Engineer</title>
        <meta name="description" content={`${personal.name}: AI and software engineer working on LLMs, machine learning and reliable software. ${personal.bio}`} />
        <meta property="og:title" content={`${personal.name} | AI & Software Engineer`} />
        <meta property="og:description" content={personal.bio} />
        <link rel="canonical" href="https://saisridhartarra.in/" />
      </Helmet>

      <BootIntro
        onDone={() => setStarted(true)}
        onLanded={() => setLanded(true)}
      />

      {depth ? (
        <DepthJourney layers={layers} />
      ) : (
        <>
          <section id="cover" aria-label="Introduction" className="relative pt-4 sm:pt-10">
            <CoverTitle started={started} handoff={handoff} landed={landed} />
            <CoverAbstract started={started} />
          </section>
          <div className="mt-20 flex flex-col gap-10">
            {layers
              .filter((l) => !l.cover)
              .map((l, i) =>
                l.bare ? (
                  <div key={l.id}>{l.content(true)}</div>
                ) : (
                  <Sheet key={l.id} id={l.id} n={l.n} z={i + 1} kicker={l.kicker} title={l.title} page={l.page}>
                    {l.content(true)}
                  </Sheet>
                ),
              )}
          </div>
        </>
      )}
    </TokenProvider>
  )
}

function useMedia(query) {
  const [ok, setOk] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query)
    const on = () => setOk(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [query])
  return ok
}

// Every layer of the paper, front to back.
function useLayers(started, handoff, landed) {
  const things = [
    ...projects.slice(0, HOME_PROJECTS).map((p) => ({ id: p.id, name: p.title, description: p.subtitle, href: p.liveUrl || p.githubUrl })),
    ...agentSkills.slice(0, 1).map((s) => ({
      id: s.id,
      name: 'Triangulate Research',
      description: 'An agent skill for cited answers that flag where sources disagree.',
      href: s.link,
    })),
  ]
  const moreCount = projects.length - HOME_PROJECTS + Math.max(0, agentSkills.length - 1)
  const latestPapers = [...papers].sort((a, b) => Number(b.number) - Number(a.number)).slice(0, 5)
  const more = (to, text) => (
    <p className="mt-6 font-mono text-sm">
      <Link to={to} className="text-ink underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
        {text}
      </Link>
    </p>
  )
  const lede = 'max-w-3xl text-[1.2rem] leading-[1.75] text-ink'

  const list = [
    { id: 'cover', label: 'Title page', cover: true, bare: true, content: () => <CoverTitle started={started} handoff={handoff} landed={landed} /> },
    { id: 'abstract', label: 'Abstract', cover: true, bare: true, content: () => <CoverAbstract started={started} /> },
    {
      id: 'about',
      label: 'Introduction',
      n: 1,
      kicker: 'Introduction',
      title: <>How much should we <InkUnderline>trust</InkUnderline> a model?</>,
      page: '1',
      content: () => (
        <>
          <MarginNote className="-top-[6.5rem] right-0 hidden lg:flex" arrow="none" rotate={4}>the question I keep coming back to</MarginNote>
          <div className="max-w-3xl space-y-5 text-[1.2rem] leading-[1.75] text-ink">
            <p>
              <span className="float-left mr-2 mt-1 font-display text-[3.6rem] leading-[0.8] text-accent">I</span> started out in mechanical
              engineering, then spent nearly three years building backend systems. Outside work I kept building machine learning projects,
              and the more I worked with models, the more I wanted to understand the statistics behind them. That&apos;s what brought me to
              Edinburgh.
            </p>
            <p>
              What interests me most is reliability. A model&apos;s prediction is only useful if we know how much to trust it, and a
              benchmark score only means something if we know <Highlight>how much it could change by chance</Highlight>. I work on this
              using Bayesian methods, uncertainty quantification and careful statistical evaluation.
            </p>
            <p>
              Right now I&apos;m applying it to large language models, in an independent project on how much LLM benchmark scores change
              across repeated runs, and how to report them with proper uncertainty.
            </p>
          </div>
        </>
      ),
    },
    {
      id: 'experience',
      label: 'Background',
      n: 2,
      kicker: 'Background',
      title: "Where I've been",
      page: '2',
      content: () => (
        <>
          <Booktable experiences={experiences} />
          <p className="mt-3 text-sm italic text-ink/70">
            <span className="not-italic font-semibold">Table 1.</span> Experience and education, most recent first. <HiddenToken i={1} />
          </p>
          <p className="mt-6 text-sm text-ink/75">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-ink/60">Certifications </span>
            {certifications.map((c) => c.name).join(' · ')}
          </p>
        </>
      ),
    },
    {
      id: 'papers',
      label: 'Reproductions',
      n: 3,
      kicker: 'Reproductions',
      title: 'Rebuilding AI research, one paper at a time',
      page: '3',
      content: () => (
        <>
          <MarginNote className="-right-4 top-0 hidden xl:flex" arrow="none" rotate={8}>a new one most days</MarginNote>
          <p className={lede}>
            I&apos;m working through the papers that built modern AI, from the first artificial neuron to transformers and LLMs. For each
            one I write the code from scratch, run it, and explain what I found.
          </p>
          <ProgressFigure done={papers.length} total={papersTotal || 103} />
          <div className="mt-6">
            <Rows>
              {latestPapers.slice(0, 3).map((p, i) => (
                <Row key={p.slug} i={i} href={`/papers/${p.slug}`} meta={`${p.number} · ${p.year}`} name={p.authors} description={p.idea} />
              ))}
            </Rows>
            {more('/papers', `all ${papers.length} papers →`)}
          </div>
        </>
      ),
    },
    {
      id: 'projects',
      label: 'Systems',
      n: 4,
      kicker: 'Systems',
      title: 'Some things I made',
      page: '4',
      content: () => (
        <>
          <Rows>
            {things.map((t, i) => (
              <Row key={t.id} i={i} href={t.href} name={t.name} description={t.description} />
            ))}
          </Rows>
          {moreCount > 0 && more('/projects', `plus ${moreCount} more →`)}
        </>
      ),
    },
    blogPosts.length > 0 && {
      id: 'writing',
      label: 'Writing',
      n: 5,
      kicker: 'Writing',
      title: 'Things I wrote',
      page: '5',
      content: () => (
        <>
          <Rows>
            {blogPosts.slice(0, 5).map((post, i) => (
              <Row key={post.slug} i={i} href={`/blog/${post.slug}`} meta={formatDate(post.date)} name={post.title} />
            ))}
          </Rows>
          {more('/blog', `all ${blogPosts.length} articles →`)}
        </>
      ),
    },
    {
      id: 'media',
      label: 'Supplementary',
      n: 6,
      kicker: 'Supplementary material',
      title: 'Videos and code drops',
      page: '6',
      content: () => (
        <div className="grid gap-5 md:grid-cols-2">
          <MediaCard to="/videos" label="Videos" text="Short videos explaining AI and ML ideas, straight from my YouTube channel." figure={<PlayGlyph />} />
          <MediaCard
            to="/code-drops"
            label="Code drops"
            text={`${reelLinks.length} small, ready-to-run code snippets from my reels, each with a write-up.`}
            figure={<CodeGlyph />}
          />
        </div>
      ),
    },
    {
      id: 'games',
      label: 'Experiments',
      n: 7,
      kicker: 'Experiments',
      title: 'Vibe Shitting',
      page: '7',
      content: () => (
        <>
          <p className={lede}>
            {games.length} small browser games I vibe coded for fun. No roadmap, no tests, no shame. Each one plays right in your browser.
          </p>
          <GameGrid />
          <p className="mt-4 text-sm italic text-ink/70">
            <span className="not-italic font-semibold">Figure 3.</span> Every experiment, labelled by genre. <HiddenToken i={3} />
          </p>
        </>
      ),
    },
    photos.length > 0 && {
      id: 'photos',
      label: 'Figures',
      n: 8,
      kicker: 'Figures',
      title: 'From my camera roll',
      page: '8',
      content: () => (
        <>
          <p className="mb-8 text-ink/80">
            <span className="hidden sm:inline">Drag them around, or click one for a closer look.</span>
            <span className="sm:hidden">Swipe through them, or tap one for a closer look.</span>
          </p>
          <PhotoPile photos={photos} />
        </>
      ),
    },
    { id: 'appendix', label: 'Appendix Z', alias: ['appendix-z'], bare: true, content: () => <LockedLayer /> },
    {
      id: 'contact',
      label: 'Correspondence',
      alias: ['book-a-call'],
      n: 9,
      kicker: 'Correspondence',
      title: 'Say hi',
      page: <>9 <HiddenToken i={4} /></>,
      content: () => (
        <div className="grid gap-10 lg:grid-cols-[1fr_1.25fr]">
          <div>
            <p className="text-[1.15rem] leading-[1.7] text-ink">
              Email is the best way to reach me. I&apos;m open to ML and software engineering roles, and research internships in
              statistical ML.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Pill href={`mailto:${personal.email}`}><FiMail /> Email</Pill>
              <Pill href={`tel:${personal.phone.replace(/\s/g, '')}`}><FiPhone /> UK</Pill>
              <Pill href={`tel:${personal.phoneIndia.replace(/\s/g, '')}`}><FiPhone /> India</Pill>
              <Pill href={personal.linkedin}><FiLinkedin /> LinkedIn</Pill>
              <Pill href={personal.github}><FiGithub /> GitHub</Pill>
              <Pill href={personal.twitter}><FiTwitter /> X</Pill>
            </div>
            <p className="mt-4 font-mono text-sm tabular-nums text-ink/70">
              {personal.phone} (UK) · {personal.phoneIndia} (India)
            </p>
          </div>
          <BookCall />
        </div>
      ),
    },
    { id: 'fin', label: 'Fin', bare: true, content: () => <Fin /> },
  ]
  return list.filter(Boolean)
}

// ─── The cover page (two layers: title, then abstract) ───────────────────────

const coverRise = (reduce, started, i) =>
  reduce ? {} : { initial: { opacity: 0, y: 16 }, animate: started ? { opacity: 1, y: 0 } : undefined, transition: { duration: 0.8, ease: EASE, delay: 0.3 + i * 0.12 } }

function CoverTitle({ started, handoff, landed }) {
  const reduce = useReducedMotion()
  const rise = (i) => coverRise(reduce, started, i)
  const stamp = `arXiv:2612.${String(papers.length).padStart(5, '0')}v1  [cs.LG]  ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`

  return (
    <div className="relative">
      <motion.p
        aria-hidden="true"
        className="absolute -left-14 top-40 hidden origin-top-left -rotate-90 whitespace-nowrap font-mono text-sm tracking-wider text-ink/25 xl:block"
        {...(reduce ? {} : { initial: { opacity: 0 }, animate: started ? { opacity: 1 } : undefined, transition: { delay: 1.4, duration: 1 } })}
      >
        {stamp}
      </motion.p>

      <div className="grid items-center gap-12 md:grid-cols-[1.15fr_1fr]">
        <div className="relative">
          <motion.p {...rise(0)} className="mb-6 font-mono text-xs uppercase tracking-[0.2em] text-ink/60">
            Preprint · v{papers.length} · {papers.length} papers reproduced
          </motion.p>
          <h1 className="font-display text-[clamp(3rem,1.8rem+5.2vw,6rem)] font-medium leading-[0.95] tracking-[-0.025em] text-ink">
            <Decode text="Sai Sridhar Tarra" start={started} speed={34} />
          </h1>
          <motion.p {...rise(1)} className="mt-5 font-display text-[clamp(1.3rem,1.05rem+1vw,1.75rem)] italic leading-snug text-ink/85">
            An AI and software engineer working on LLMs, deep learning, and how much we can trust a model.
          </motion.p>
          <motion.p {...rise(2)} className="mt-5 text-base text-ink/75">
            <span className="smallcaps">University of Edinburgh</span>
            <sup className="ml-0.5 text-accent">1</sup>
            <span className="mx-2 text-ink/30">·</span>
            <span className="smallcaps">previously Accenture</span>
            <sup className="ml-0.5 text-accent">2</sup>
          </motion.p>
        </div>
        <motion.div
          {...(handoff ? {} : rise(2))}
          data-cover-figure
          className="relative mx-auto w-full max-w-md"
          style={handoff ? { opacity: landed ? 1 : 0 } : undefined}
        >
          <MarginNote className="-top-10 right-6 hidden md:flex" arrow="down" rotate={6} delay={2.4}>
            that&apos;s me, roughly
          </MarginNote>
          <InkNetwork start={started} instant={handoff} />
        </motion.div>
      </div>
    </div>
  )
}

function CoverAbstract({ started }) {
  const reduce = useReducedMotion()
  const rise = (i) => coverRise(reduce, started, i)
  return (
    <div className="relative">
      <motion.div {...rise(0)} className="relative mx-auto mt-14 max-w-3xl border-y border-ink/20 bg-paper/60 py-8 md:mt-0 md:px-2">
        <p className="mb-3 text-center font-display text-lg font-semibold smallcaps text-ink">Abstract</p>
        <StreamText
          start={started}
          wpm={1100}
          className="text-justify text-[1.15rem] leading-[1.75] text-ink [hyphens:auto]"
          text={`I live in Edinburgh, where I'm doing an MSc in Statistics with Data Science at the University of Edinburgh, with a focus on probabilistic machine learning. Before that I spent nearly three years as a Software Engineer at Accenture, building and optimising backend systems in C++ and Python for a banking client. I build with LLMs and deep learning, rebuild classic AI papers from scratch, and care most about one question: how much should we trust what a model tells us?`}
        />
        <p className="mt-5 text-[0.95rem] text-ink/80">
          <span className="font-semibold italic">Keywords:</span> large language models, deep learning, probabilistic ML, uncertainty, software
          engineering <HiddenToken i={0} className="ml-1" />
        </p>
        <MarginNote className="-left-40 top-24 hidden 2xl:flex" arrow="none" rotate={-6} delay={3}>
          tl;dr open to roles
        </MarginNote>
      </motion.div>

      <motion.div {...rise(1)} className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-x-6 gap-y-3 font-mono text-sm">
        <a href={personal.resume} download className="text-ink hover:text-accent">
          [<span className="underline decoration-accent decoration-2 underline-offset-4">PDF</span>] résumé
        </a>
        <a href="#book-a-call" className="text-ink hover:text-accent">
          [<span className="underline decoration-accent decoration-2 underline-offset-4">call</span>] book a chat
        </a>
        <a href={personal.github} target="_blank" rel="noopener noreferrer" className="text-ink hover:text-accent">
          [<span className="underline decoration-accent decoration-2 underline-offset-4">code</span>] github
        </a>
        <span className="flex items-center gap-2 text-ink/70">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          {personal.availability.toLowerCase()}
        </span>
      </motion.div>
    </div>
  )
}

// The last layer: the bottom of the stack.
function Fin() {
  return (
    <div className="mx-auto max-w-xl py-10 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-ink/50">end of forward pass</p>
      <p className="mt-6 font-display text-[clamp(3rem,2rem+4vw,5.5rem)] italic leading-none text-ink">Fin.</p>
      <p className="mt-6 text-lg text-ink/75">You reached the output layer. Thanks for reading all the way down.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 font-mono text-sm">
        <a href="#cover" className="text-ink hover:text-accent">
          [<span className="underline decoration-accent decoration-2 underline-offset-4">top</span>] back to the surface
        </a>
        <a href={`mailto:${personal.email}`} className="text-ink hover:text-accent">
          [<span className="underline decoration-accent decoration-2 underline-offset-4">mail</span>] write to me
        </a>
      </div>
    </div>
  )
}

// ─── Pieces used by the sheets ──────────────────────────────────────────────

// A "booktabs" table: thick top and bottom rules, a thin one under the header.
function Booktable({ experiences: rows }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] border-collapse text-left">
        <thead>
          <tr className="border-t-2 border-b border-ink text-sm">
            <th className="py-2 pr-4 font-semibold smallcaps">Period</th>
            <th className="py-2 pr-4 font-semibold smallcaps">Role</th>
            <th className="py-2 font-semibold smallcaps">What</th>
          </tr>
        </thead>
        <tbody className="border-b-2 border-ink">
          {rows.map((e, i) => (
            <motion.tr
              key={e.id}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.5 }}
              className="align-top"
            >
              <td className="whitespace-nowrap py-4 pr-4 font-mono text-sm tabular-nums text-ink/70">{e.period.replace(/ – /, '–')}</td>
              <td className="py-4 pr-4">
                <span className="font-semibold text-ink">{e.role}</span>
                <span className="block text-sm italic text-ink/70">{e.company.split(' – ')[0]}</span>
              </td>
              <td className="py-4 text-[0.98rem] leading-relaxed text-ink/85">{e.description}</td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// Figure 2: one small cell per paper, filled as they get reproduced.
function ProgressFigure({ done, total }) {
  const reduce = useReducedMotion()
  return (
    <figure className="mt-8">
      <div className="grid grid-cols-[repeat(26,minmax(0,1fr))] gap-[3px] sm:grid-cols-[repeat(52,minmax(0,1fr))]" aria-label={`${done} of ${total} papers reproduced`} role="img">
        {Array.from({ length: total }, (_, i) => (
          <motion.span
            key={i}
            className={`aspect-square rounded-[2px] border ${i < done ? 'border-accent bg-accent' : 'border-ink/20'}`}
            initial={reduce ? false : { scale: 0, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.008, duration: 0.25 }}
          />
        ))}
      </div>
      <figcaption className="mt-3 text-sm italic text-ink/70">
        <span className="not-italic font-semibold">Figure 2.</span> Progress so far: {done} of {total} papers reproduced from scratch, each
        filled square is one paper. <HiddenToken i={2} />
      </figcaption>
    </figure>
  )
}

function GameGrid() {
  return (
    <ul className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-5">
      {games.map((g, i) => (
        <motion.li
          key={g.slug}
          initial={{ opacity: 0, rotateY: -70 }}
          whileInView={{ opacity: 1, rotateY: 0 }}
          viewport={{ once: true }}
          transition={{ delay: (i % 10) * 0.05, duration: 0.5, ease: EASE }}
          style={{ transformPerspective: 600 }}
        >
          <Link
            to={`/vibe-shitting/${g.slug}`}
            className="group block h-full rounded-[4px] border border-ink/20 bg-paper p-3 transition hover:-translate-y-1 hover:rotate-[-1deg] hover:border-ink hover:shadow-[3px_3px_0_rgb(var(--c-accent))]"
          >
            <span className="block font-mono text-[10px] uppercase tracking-wider text-ink/50">{g.genre}</span>
            <span className="mt-1 block font-display text-lg leading-tight text-ink group-hover:text-accent">{g.title}</span>
          </Link>
        </motion.li>
      ))}
    </ul>
  )
}

function MediaCard({ to, label, text, figure }) {
  return (
    <Link to={to} className="group relative block overflow-hidden rounded-[4px] border border-ink/20 bg-paper p-6 transition hover:-translate-y-1 hover:border-ink hover:shadow-[4px_4px_0_rgb(var(--c-accent))]">
      <div className="mb-5 flex h-28 items-center justify-center rounded-[3px] border border-dashed border-ink/25">{figure}</div>
      <p className="font-display text-2xl text-ink group-hover:text-accent">{label} →</p>
      <p className="mt-1 text-ink/80">{text}</p>
    </Link>
  )
}

function PlayGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 text-ink transition-transform duration-500 group-hover:scale-110" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M26 20l18 12-18 12z" fill="rgb(var(--c-accent))" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

function CodeGlyph() {
  return (
    <svg viewBox="0 0 80 48" className="h-12 w-20 text-ink transition-transform duration-500 group-hover:scale-110" aria-hidden="true">
      <path d="M22 10L6 24l16 14M58 10l16 14-16 14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M46 6L34 42" stroke="rgb(var(--c-accent))" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
