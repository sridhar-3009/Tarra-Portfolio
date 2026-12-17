import React, { useEffect, useRef } from 'react'
import { Helmet } from 'react-helmet-async'
import { useLocation } from 'react-router-dom'
import { FiMail, FiPhone, FiGithub, FiLinkedin, FiTwitter } from 'react-icons/fi'
import { personal } from '../data/personal'
import { projects } from '../data/projects'
import { experiences } from '../data/experience'
import { certifications } from '../data/certifications'
import { agentSkills } from '../data/agentSkills'
import { photos } from '../data/photos'
import { blogPosts } from '../blog'
import { formatDate } from '../utils/blogUtils'
import { motion, useReducedMotion } from 'framer-motion'
import { SectionTitle, Pill, Rows, Row, TextLink, Reveal, Bouncy, Sparkle } from '../components/home/ui'
import PhotoPile from '../components/home/PhotoPile'
import ScrollLine from '../components/home/ScrollLine'
import Eyes from '../components/home/Eyes'
import BookCall from '../components/sections/BookCall'

const HOME_PROJECTS = 4

export default function Home() {
  const location = useLocation()
  const rootRef = useRef(null)
  const reduce = useReducedMotion()
  // Hero copy rises in one line after another while the pencil draws.
  const intro = (i) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, ease: [0.2, 0.8, 0.2, 1], delay: 0.35 + i * 0.12 } }

  useEffect(() => {
    const target = location.state?.scrollTo
    if (!target) return
    const timer = setTimeout(() => {
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' })
    }, 300)
    return () => clearTimeout(timer)
  }, [location.state])

  const things = [
    ...projects.slice(0, HOME_PROJECTS).map((p) => ({
      id: p.id,
      name: p.title,
      description: p.subtitle,
      href: p.liveUrl || p.githubUrl,
    })),
    ...agentSkills.slice(0, 1).map((s) => ({
      id: s.id,
      name: 'Triangulate Research',
      description: 'An agent skill for cited answers that flag where sources disagree.',
      href: s.link,
    })),
  ]
  const moreCount = projects.length - HOME_PROJECTS + Math.max(0, agentSkills.length - 1)

  return (
    <>
      <Helmet>
        <title>{personal.name} | Software Engineer &amp; ML</title>
        <meta name="description" content={`${personal.name} — ${personal.title}. ${personal.bio}`} />
        <meta property="og:title" content={`${personal.name} | Software Engineer & ML`} />
        <meta property="og:description" content={personal.bio} />
        <link rel="canonical" href="https://saisridhartarra.in/" />
      </Helmet>

      <div ref={rootRef} className="relative">
      <ScrollLine rootRef={rootRef} />
      <div className="relative z-10 space-y-24 sm:space-y-32">
        {/* Hello */}
        <section className="grid items-center gap-10 pt-6 sm:pt-12 md:grid-cols-[5fr_6fr] md:gap-16">
          <div
            data-line="portrait"
            role="img"
            aria-label="A line drawing of Sai"
            className="order-2 mx-auto aspect-[400/540] w-full max-w-[17rem] md:order-1 md:max-w-none"
          />
          <div className="relative order-1 md:order-2">
            <Sparkle className="-left-6 top-2 text-highlight" size={22} />
            <Sparkle className="left-36 top-0 text-accent" size={14} delay={0.9} />
            <Sparkle className="right-6 top-24 text-highlight hidden sm:block" size={18} delay={1.6} />
            <motion.div {...intro(0)}>
              <Eyes className="mb-4 w-24 sm:w-28" />
            </motion.div>
            {/* Opacity only: the scroll line measures the name to underline it. */}
            <motion.h1
              {...(reduce ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.8, delay: 0.2 } })}
              className="font-display font-extrabold text-ink text-[clamp(2.75rem,1.6rem+3.6vw,4.5rem)] leading-[1.02] tracking-[-0.01em] mb-8"
            >
              <span data-line="lead" className="inline-block"><Bouncy text="Hi, I'm Sai." delay={0.25} /></span>
            </motion.h1>
            <div className="space-y-4 text-lg leading-relaxed text-ink">
              <motion.p {...intro(1)}>I live in Edinburgh. I study probabilistic machine learning and build reliable software.</motion.p>
              <motion.p {...intro(2)}>
                Right now I&apos;m doing an MSc in Statistics with Data Science at the University of Edinburgh.
                Before that I spent nearly three years as a Software Engineer at Accenture, building and optimising
                backend systems in C++ and Python for a banking client.
              </motion.p>
              <motion.p {...intro(3)} className="flex items-start gap-2 text-ink/80">
                <span className="relative mt-2.5 flex h-2.5 w-2.5 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
                </span>
                {personal.availability}.
              </motion.p>
            </div>
            <motion.div {...intro(4)} className="mt-8 flex flex-wrap gap-3">
              <Pill href={personal.resume} download>Résumé ↓</Pill>
              <Pill href="#book-a-call">Book a call</Pill>
            </motion.div>
          </div>
        </section>

        {/* What I'm working on */}
        <section aria-labelledby="focus-title" className="max-w-3xl">
          <Reveal slide={false}>
            <SectionTitle id="focus-title" className="mb-5">
              How much should we <span data-line="focus" className="inline-block"><Bouncy text="trust" inView delay={0.15} /></span> a model?
            </SectionTitle>
          </Reveal>
          <Reveal delay={0.1} className="space-y-4 text-lg leading-relaxed text-ink">
            <p>
              I started out in mechanical engineering, then spent nearly three years building backend systems. Outside
              work I kept building machine learning projects, and the more I worked with models, the more I wanted to
              understand the statistics behind them. That&apos;s what brought me to Edinburgh.
            </p>
            <p>
              What interests me most is reliability. A model&apos;s prediction is only useful if we know how much to
              trust it, and a benchmark score only means something if we know how much it could change by chance. I
              work on this using Bayesian methods, uncertainty quantification and careful statistical evaluation.
            </p>
            <p>
              Right now I&apos;m applying it to large language models, in an independent project on how much LLM
              benchmark scores change across repeated runs, and how to report them with proper uncertainty.
            </p>
          </Reveal>
        </section>

        {/* Things I made */}
        <section id="projects" aria-labelledby="things-title" className="scroll-mt-24">
          <Reveal slide={false}>
            <SectionTitle id="things-title" className="mb-8 text-center"><span data-line="things"><Bouncy text="Some things I made" inView /></span></SectionTitle>
          </Reveal>
          <Rows>
            {things.map((t, i) => (
              <Row key={t.id} i={i} href={t.href} name={t.name} description={t.description} lineId={i === 0 ? 'first-thing' : undefined} />
            ))}
          </Rows>
          {moreCount > 0 && (
            <p className="mt-6 text-center text-lg text-ink">
              Plus {moreCount} more. <TextLink to="/projects">See them all →</TextLink>
            </p>
          )}
        </section>

        {/* Experience */}
        <section id="experience" aria-labelledby="experience-title" className="scroll-mt-24">
          <Reveal slide={false}>
            <SectionTitle id="experience-title" className="mb-8"><span data-line="experience"><Bouncy text="Where I've been" inView /></span></SectionTitle>
          </Reveal>
          <Rows>
            {experiences.map((e, i) => (
              <Row
                key={e.id}
                i={i}
                meta={e.period.replace(/ – /, '–')}
                name={`${e.role}, ${e.company.split(' – ')[0]}`}
                description={e.description}
              />
            ))}
          </Rows>
          <div className="mt-12">
            <h3 className="mb-2 font-display text-xl font-extrabold text-ink">Certifications</h3>
            <Rows>
              {certifications.map((c, i) => (
                <Row key={c.id} i={i} meta={c.issuer} name={c.name} />
              ))}
            </Rows>
          </div>
        </section>

        {/* Camera roll */}
        <section id="photos" aria-labelledby="photos-title" className="scroll-mt-24">
          <Reveal slide={false} className="mb-10 text-center">
            <SectionTitle id="photos-title" className="mb-2"><Bouncy text="From my camera roll" inView /></SectionTitle>
            <p className="text-ink/80">
              {photos.length > 0 ? (
                <>
                  <span className="hidden sm:inline">Drag them around, or click one for a closer look.</span>
                  <span className="sm:hidden">Swipe through them, or tap one for a closer look.</span>
                </>
              ) : (
                'Photos from Edinburgh and beyond, coming soon.'
              )}
            </p>
          </Reveal>
          <div data-line="pile">
            {photos.length > 0 ? <PhotoPile photos={photos} /> : <EmptyPrints />}
          </div>
        </section>

        {/* Writing */}
        {blogPosts.length > 0 && (
          <section aria-labelledby="writing-title">
            <Reveal slide={false}>
              <SectionTitle id="writing-title" className="mb-8"><span data-line="writing"><Bouncy text="Things I wrote" inView /></span></SectionTitle>
            </Reveal>
            <Rows>
              {blogPosts.slice(0, 5).map((post, i) => (
                <Row key={post.slug} i={i} href={`/blog/${post.slug}`} meta={formatDate(post.date)} name={post.title} />
              ))}
            </Rows>
            <p className="mt-6 text-lg text-ink">
              <TextLink to="/blog">All {blogPosts.length} articles →</TextLink>
            </p>
          </section>
        )}

        {/* Book a call */}
        <div data-line="call">
          <BookCall />
        </div>

        {/* Say hi */}
        <section id="contact" aria-labelledby="hi-title" className="scroll-mt-24 text-center">
          <Reveal>
            <SectionTitle id="hi-title" className="mb-3">
              <span className="relative inline-block">
                <Bouncy text="Say hi" inView />
                <Sparkle className="-right-6 -top-1 text-accent" size={16} />
                <Sparkle className="-left-5 top-3 text-highlight" size={12} delay={1.2} />
              </span>
            </SectionTitle>
            <p className="mx-auto mb-8 max-w-xl text-lg text-ink">
              Email is the best way to reach me. I&apos;m open to ML and software engineering roles, and research internships in statistical ML.
            </p>
          </Reveal>
          <div data-line="links" className="mx-auto flex max-w-xl flex-wrap justify-center gap-3">
            <Pill href={`mailto:${personal.email}`}><FiMail /> Email</Pill>
            <Pill href={`tel:${personal.phone.replace(/\s/g, '')}`}><FiPhone /> Call UK</Pill>
            <Pill href={`tel:${personal.phoneIndia.replace(/\s/g, '')}`}><FiPhone /> Call India</Pill>
            <Pill href={personal.linkedin}><FiLinkedin /> LinkedIn</Pill>
            <Pill href={personal.github}><FiGithub /> GitHub</Pill>
            <Pill href={personal.twitter}><FiTwitter /> X</Pill>
          </div>
          <p className="mt-5 text-sm tabular-nums text-ink/70">
            {personal.phone} (UK) · {personal.phoneIndia} (India)
          </p>
        </section>
      </div>
      </div>
    </>
  )
}

// Until there are photos: a few blank, tilted prints waiting to be filled.
function EmptyPrints() {
  const prints = [
    { r: -7, x: '-8%', caption: 'Arthur\'s Seat' },
    { r: 4, x: '0%', caption: 'Old Town' },
    { r: -2, x: '8%', caption: 'Leith' },
  ]
  return (
    <div className="flex justify-center py-4">
      {prints.map((p, i) => (
        <motion.div
          key={p.caption}
          initial={{ opacity: 0, y: 24, rotate: 0 }}
          whileInView={{ opacity: 1, y: 0, rotate: p.r }}
          whileHover={{ y: -10, rotate: 0, scale: 1.04 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 220, damping: 18, delay: i * 0.12 }}
          className="-mx-3 w-36 rounded-lg border-2 border-ink bg-zinc-50 p-2.5 pb-3 shadow-[0_10px_24px_-14px_rgb(0_0_0/0.45)] sm:-mx-4 sm:w-48 dark:bg-zinc-900"
          style={{ zIndex: i === 1 ? 2 : 1 }}
        >
          <div className="flex aspect-[4/5] items-center justify-center rounded border-2 border-dashed border-ink/30 bg-zinc-100 dark:bg-zinc-800">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-8 w-8 text-ink/40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 8h3l2-2.5h6L17 8h3v11H4z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
          </div>
          <p className="mt-2 text-center text-xs font-medium text-ink/70">{p.caption}</p>
        </motion.div>
      ))}
    </div>
  )
}
