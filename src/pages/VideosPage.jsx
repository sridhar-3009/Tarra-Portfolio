import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { FiX } from 'react-icons/fi'
import { useYouTubeVideos } from '../hooks/useYouTubeVideos'
import Sheet from '../components/paper/Sheet'
import { PageHeader, Ref, EASE } from '../components/paper/page'

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// ── Video embed modal: the figure lifts off the page ──────────────────────────
function VideoModal({ video, n, onClose }) {
  useEffect(() => {
    if (!video) return undefined
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [video, onClose])

  return (
    <AnimatePresence>
      {video && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={video.title}
        >
          <motion.div
            initial={{ scale: 0.9, rotateX: 12, y: 30, opacity: 0 }}
            animate={{ scale: 1, rotateX: 0, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 20, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            style={{ transformPerspective: 1200 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-[4px] border border-ink/20 bg-sheet p-3 shadow-2xl sm:p-5"
          >
            <div className="mb-3 flex items-center justify-between gap-4 px-1">
              <span className="font-mono text-xs uppercase tracking-[0.16em] text-accent">Figure {n}</span>
              <button type="button" onClick={onClose} className="p-1 text-ink/60 transition hover:rotate-90 hover:text-accent" aria-label="Close">
                <FiX size={20} />
              </button>
            </div>
            <div className="relative w-full overflow-hidden rounded-[3px] bg-black" style={{ paddingTop: '56.25%' }}>
              <iframe
                src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
                style={{ border: 'none' }}
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1">
              <p className="text-sm italic text-ink/80">
                <span className="font-semibold not-italic text-ink">{video.title}</span> · {formatDate(video.publishedAt)}
              </p>
              <Ref href={video.url} label="yt">watch on YouTube</Ref>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ── Video card: a numbered figure ─────────────────────────────────────────────
function VideoCard({ video, index, onClick }) {
  const reduce = useReducedMotion()
  return (
    <motion.button
      type="button"
      initial={reduce ? false : { opacity: 0, y: 24, rotate: index % 2 ? 1.5 : -1.5 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, margin: '0px 0px -5% 0px' }}
      transition={{ delay: (index % 6) * 0.06, duration: 0.6, ease: EASE }}
      onClick={() => onClick(video, index + 1)}
      className="group block w-full text-left"
    >
      <span className="relative block overflow-hidden rounded-[3px] border border-ink/20 bg-ink/5 p-1.5 transition duration-300 group-hover:-translate-y-1 group-hover:border-ink group-hover:shadow-[4px_4px_0_rgb(var(--c-accent))]">
        <span className="relative block aspect-video overflow-hidden rounded-[2px]">
          <img
            src={video.thumbnail}
            alt=""
            className="h-full w-full object-cover grayscale-[35%] transition duration-500 group-hover:scale-105 group-hover:grayscale-0"
            loading="lazy"
          />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-14 w-14 scale-75 items-center justify-center rounded-full border-2 border-white/90 bg-accent/90 opacity-0 shadow-xl transition duration-300 group-hover:scale-100 group-hover:opacity-100">
              <svg viewBox="0 0 24 24" className="ml-1 h-5 w-5 fill-white" aria-hidden="true">
                <path d="M7 4l13 8-13 8z" />
              </svg>
            </span>
          </span>
        </span>
      </span>
      <span className="mt-3 block text-sm italic leading-snug text-ink/75">
        <span className="font-semibold not-italic text-ink transition-colors group-hover:text-accent">Figure {index + 1}.</span> {video.title}
      </span>
      <span className="mt-1 block font-mono text-[11px] text-ink/45">{formatDate(video.publishedAt)}</span>
    </motion.button>
  )
}

// ── Setup instructions (shown when env vars missing) ─────────────────────────
function SetupGuide({ error }) {
  const steps = [
    ['Get a free API key', 'console.cloud.google.com → create a project → enable "YouTube Data API v3" → create an API key.'],
    ['Find your channel ID', 'youtube.com → your profile → Settings → Advanced settings → copy the channel ID.'],
    ['Add them to .env.local', 'In the root of the project:', 'VITE_YOUTUBE_API_KEY=AIzaSy...\nVITE_YOUTUBE_CHANNEL_ID=UC...'],
    ['Restart the dev server', 'Run npm run dev and the videos load automatically.'],
  ]
  return (
    <div>
      <p className="mb-6 text-ink/80">
        {error === 'missing_key' ? 'Add a YouTube Data API key to connect the channel.' : 'Add the YouTube channel ID to show the videos.'}
      </p>
      <ol className="space-y-5">
        {steps.map(([title, desc, code], i) => (
          <li key={title} className="flex gap-4">
            <span className="mt-0.5 font-mono text-sm text-accent">{i + 1}.</span>
            <div>
              <div className="font-display text-lg text-ink">{title}</div>
              <div className="text-sm text-ink/70">{desc}</div>
              {code && <pre className="mt-2 whitespace-pre rounded-[3px] border border-ink/15 bg-paper p-3 font-mono text-xs text-ink">{code}</pre>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

function SkeletonCard({ i }) {
  return (
    <div>
      <div className="aspect-video animate-pulse rounded-[3px] border border-ink/10 bg-ink/10" style={{ animationDelay: `${i * 0.1}s` }} />
      <div className="mt-3 h-3.5 w-4/5 animate-pulse rounded bg-ink/10" />
      <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-ink/10" />
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function VideosPage() {
  const { videos, loading, error } = useYouTubeVideos(20)
  const [active, setActive] = useState(null)

  return (
    <div>
      <Helmet>
        <title>Videos | Sai Sridhar Tarra</title>
        <meta name="description" content="YouTube videos by Sai Sridhar Tarra — ML engineering, AI systems, open source, and more." />
      </Helmet>

      <VideoModal video={active?.video} n={active?.n} onClose={() => setActive(null)} />

      <PageHeader
        crumbs={[{ to: '/', label: 'home' }, { label: 'videos' }]}
        n={6}
        kicker="Supplementary material"
        title="Videos"
        lede="ML engineering, AI systems, open source and everything in between. Click a figure to watch it here."
        meta={!loading && !error && <span>{videos.length} videos</span>}
      />

      <div className="mt-6">
        <Sheet id="videos" n="6.1" z={1} kicker="Figures" title={error ? 'YouTube setup required' : 'From the channel'} page="6.1">
          {error && <SetupGuide error={error} />}
          {loading && !error && (
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} i={i} />
              ))}
            </div>
          )}
          {!loading && !error && videos.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {videos.map((video, i) => (
                  <VideoCard key={video.id} video={video} index={i} onClick={(v, n) => setActive({ video: v, n })} />
                ))}
              </div>
              <p className="mt-8">
                <Ref href={`https://www.youtube.com/channel/${import.meta.env.VITE_YOUTUBE_CHANNEL_ID}`} label="yt">
                  the full channel on YouTube
                </Ref>
              </p>
            </>
          )}
          {!loading && !error && videos.length === 0 && <p className="py-10 text-center font-mono text-sm text-ink/60">No videos on the channel yet.</p>}
        </Sheet>
      </div>
    </div>
  )
}
