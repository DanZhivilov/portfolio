import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react'
import { copy } from './content/copy'
import { Header } from './components/Header'
import { Hero } from './sections/Hero'
import { Manifesto } from './sections/Manifesto'
import { Projects } from './sections/Projects'
import { Stack } from './sections/Stack'
import { Contact } from './sections/Contact'
import { Preloader } from './sections/Preloader'
import { useI18n } from './lib/i18n'
import { prefersReducedMotion, supportsWebGL, useReducedMotion } from './lib/media'
import { measureScenes, updateScene } from './lib/scenes'
import { getMotion } from './lib/smooth'
import { setPaletteOpen, togglePalette, usePaletteOpen } from './lib/ui'

// Heavy layers load after the page is readable: three.js never blocks the first paint.
const ParticleLayer = lazy(() => import('./three/ParticleLayer'))
const CommandPalette = lazy(() => import('./components/CommandPalette'))

function shouldShowIntro(): boolean {
  if (typeof window === 'undefined' || prefersReducedMotion()) return false
  try {
    return !sessionStorage.getItem('intro-seen')
  } catch {
    return true
  }
}

export function App() {
  const { t, lang } = useI18n()
  const reduced = useReducedMotion()
  const [webgl] = useState(() => typeof window !== 'undefined' && supportsWebGL())
  const particlesAllowed = webgl && !reduced

  useEffect(() => {
    document.documentElement.dataset.fx = particlesAllowed ? 'particles' : 'static'
  }, [particlesAllowed])

  // The app has replaced the prerendered markup: show it.
  useEffect(() => {
    document.documentElement.classList.remove('pre-hide')
  }, [])
  const [intro, setIntro] = useState(shouldShowIntro)
  const [load3D, setLoad3D] = useState(false)
  const paletteOpen = usePaletteOpen()
  const [paletteLoaded, setPaletteLoaded] = useState(false)

  // Start the particle chunk once the DOM has painted.
  useEffect(() => {
    if (!particlesAllowed) return
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1))
    const id = idle(() => setLoad3D(true), { timeout: 600 })
    return () => (window.cancelIdleCallback ?? window.clearTimeout)(id)
  }, [particlesAllowed])

  useEffect(() => {
    if (paletteOpen) setPaletteLoaded(true)
  }, [paletteOpen])

  // Warm the palette chunk so the first ⌘K opens instantly.
  useEffect(() => {
    const id = window.setTimeout(() => void import('./components/CommandPalette'), 2500)
    return () => window.clearTimeout(id)
  }, [])

  // Smooth scroll + scroll triggers, and the scroll → scene mapping for the 3D layer.
  useEffect(() => {
    void getMotion()
    let raf = 0
    const remeasure = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        measureScenes()
        void getMotion().then(({ ScrollTrigger }) => ScrollTrigger.refresh())
      })
    }
    const onScroll = () => updateScene(window.scrollY)
    window.addEventListener('scroll', onScroll, { passive: true })
    const ro = new ResizeObserver(remeasure)
    ro.observe(document.body)
    // Phones fire 'resize' every time the address bar slides in or out during a scroll.
    // Rebuilding every formation then is what made scrolling stutter: only react to real changes.
    let lastW = window.innerWidth
    let lastH = window.innerHeight
    const onResize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      const toolbarOnly = w === lastW && Math.abs(h - lastH) < 160
      if (toolbarOnly && window.matchMedia('(pointer: coarse)').matches) return
      lastW = w
      lastH = h
      remeasure()
    }
    window.addEventListener('resize', onResize)
    void document.fonts.ready.then(remeasure)
    remeasure()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      ro.disconnect()
    }
  }, [])

  // Text changes length between languages: re-measure after the new copy renders.
  useEffect(() => {
    const id = requestAnimationFrame(() => measureScenes())
    return () => cancelAnimationFrame(id)
  }, [lang])

  // ⌘K / Ctrl+K anywhere opens the terminal.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        togglePalette()
      } else if (e.key === 'Escape') {
        setPaletteOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const finishIntro = useCallback(() => {
    try {
      sessionStorage.setItem('intro-seen', '1')
    } catch {
      /* ignore */
    }
    delete document.documentElement.dataset.intro
    window.setTimeout(() => setIntro(false), 800)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
      <a className="skip-link" href="#main">
        {t(copy.a11y.skip)}
      </a>
      <div className="backdrop" aria-hidden="true" />
      {load3D && (
        <Suspense fallback={null}>
          <ParticleLayer />
        </Suspense>
      )}
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Manifesto />
        <Projects />
        <Stack />
        <Contact />
      </main>
      {paletteLoaded && (
        <Suspense fallback={null}>
          <CommandPalette />
        </Suspense>
      )}
      {intro && (
        <Preloader
          waitForParticles={particlesAllowed}
          onDone={finishIntro}
        />
      )}
      </LazyMotion>
    </MotionConfig>
  )
}
