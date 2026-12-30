import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Layout from './components/layout/Layout'
import ScrollToTop from './components/utils/ScrollToTop'

// Lazy loaded pages
const Home = lazy(() => import('./pages/Home'))
const BlogListPage = lazy(() => import('./pages/BlogListPage'))
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'))
const ReelLinksPage = lazy(() => import('./pages/ReelLinksPage'))
const ReelLinkDetailPage = lazy(() => import('./pages/ReelLinkDetailPage'))
const VideosPage = lazy(() => import('./pages/VideosPage'))
const AgentSkillsPage = lazy(() => import('./pages/AgentSkillsPage'))
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'))
const PapersPage = lazy(() => import('./pages/PapersPage'))
const PaperPage = lazy(() => import('./pages/PaperPage'))
const GamesPage = lazy(() => import('./pages/GamesPage'))
const GamePage = lazy(() => import('./pages/GamePage'))
const NotFound = lazy(() => import('./pages/NotFound'))

const DIVE = [0.2, 0.8, 0.2, 1]

// Pages dive: the old one shrinks away into the distance, the new one comes
// forward from behind. Only scale / y / opacity, so the wrapper settles back
// to no transform and fixed elements inside keep working.
function PageTransition({ children }) {
  const reduce = useReducedMotion()
  if (reduce) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
        {children}
      </motion.div>
    )
  }
  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.06, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.55, ease: DIVE } }}
      exit={{ opacity: 0, scale: 0.9, y: -12, transition: { duration: 0.32, ease: [0.5, 0, 0.75, 0] } }}
      style={{ transformOrigin: '50% 320px' }}
    >
      {children}
    </motion.div>
  )
}

// Between pages: tunnel frames rush past, a scan line sweeps down and the
// new layer's name flashes up, like going one layer deeper.
function DepthVeil({ path }) {
  const reduce = useReducedMotion()
  const first = useRef(true)
  const [shot, setShot] = useState(null)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return undefined
    }
    setShot(path)
    const t = setTimeout(() => setShot(null), 950)
    return () => clearTimeout(t)
  }, [path])
  if (reduce) return null
  const name = path === '/' ? 'surface' : path.replace(/^\//, '')
  return (
    <AnimatePresence>
      {shot && (
        <motion.div
          key={shot}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
        >
          {[0, 1, 2, 3].map((k) => (
            <motion.span
              key={k}
              className="absolute left-1/2 top-1/2 h-[46vh] w-[56vw] -translate-x-1/2 -translate-y-1/2 rounded-[6px] border border-ink/25"
              initial={{ scale: 0.25, opacity: 0 }}
              animate={{ scale: [0.25, 2.4], opacity: [0, 0.9, 0] }}
              transition={{ duration: 0.85, ease: [0.4, 0, 0.6, 1], delay: k * 0.09 }}
            />
          ))}
          <motion.span
            className="absolute inset-x-0 top-0 h-px bg-accent shadow-[0_0_14px_3px_rgb(var(--c-accent)/0.45)]"
            initial={{ y: 0, opacity: 0 }}
            animate={{ y: '100vh', opacity: [0, 1, 1, 0] }}
            transition={{ duration: 0.8, ease: [0.45, 0, 0.2, 1] }}
          />
          <motion.span
            className="absolute bottom-8 left-6 font-mono text-[11px] uppercase tracking-[0.25em] text-ink/70 sm:left-10"
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: [0, 1, 1, 0], x: 0 }}
            transition={{ duration: 0.9, times: [0, 0.2, 0.75, 1] }}
          >
            <span className="text-accent">entering layer</span>
            <span className="mx-2 text-ink/30">/</span>
            {name}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 font-mono text-[11px] uppercase tracking-[0.2em] text-ink/50">
      loading layer
      <span className="relative block h-px w-40 overflow-hidden bg-ink/15">
        <motion.span
          className="absolute inset-y-0 left-0 w-1/3 bg-accent"
          animate={{ x: ['-100%', '300%'] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
        />
      </span>
    </div>
  )
}

function AppRoutes() {
  const location = useLocation()

  return (
    <>
    <DepthVeil path={location.pathname} />
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageTransition>
              <Home />
            </PageTransition>
          }
        />
        <Route
          path="/blog"
          element={
            <PageTransition>
              <BlogListPage />
            </PageTransition>
          }
        />
        <Route
          path="/blog/:slug"
          element={
            <PageTransition>
              <BlogPostPage />
            </PageTransition>
          }
        />
        <Route
          path="/code-drops"
          element={
            <PageTransition>
              <ReelLinksPage />
            </PageTransition>
          }
        />
        <Route
          path="/code-drops/:slug"
          element={
            <PageTransition>
              <ReelLinkDetailPage />
            </PageTransition>
          }
        />
        <Route
          path="/videos"
          element={
            <PageTransition>
              <VideosPage />
            </PageTransition>
          }
        />
        <Route
          path="/projects"
          element={
            <PageTransition>
              <ProjectsPage />
            </PageTransition>
          }
        />
        <Route
          path="/papers"
          element={
            <PageTransition>
              <PapersPage />
            </PageTransition>
          }
        />
        <Route
          path="/papers/:slug"
          element={
            <PageTransition>
              <PaperPage />
            </PageTransition>
          }
        />
        <Route
          path="/vibe-shitting"
          element={
            <PageTransition>
              <GamesPage />
            </PageTransition>
          }
        />
        <Route
          path="/vibe-shitting/:slug"
          element={
            <PageTransition>
              <GamePage />
            </PageTransition>
          }
        />
        <Route
          path="/agent-skills"
          element={
            <PageTransition>
              <AgentSkillsPage />
            </PageTransition>
          }
        />
        <Route
          path="*"
          element={
            <PageTransition>
              <NotFound />
            </PageTransition>
          }
        />
      </Routes>
    </AnimatePresence>
    </>
  )
}

export default function App() {
  return (
    <>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ScrollToTop />
        <Layout>
          <Suspense fallback={<PageLoader />}>
            <AppRoutes />
          </Suspense>
        </Layout>
      </BrowserRouter>
    </>
  )
}
