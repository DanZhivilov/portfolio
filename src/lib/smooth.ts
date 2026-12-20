import type Lenis from 'lenis'
import type { gsap as GSAP } from 'gsap'
import type { ScrollTrigger as ST } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from './media'

export interface MotionKit {
  gsap: typeof GSAP
  ScrollTrigger: typeof ST
}

let lenis: Lenis | null = null
let kit: Promise<MotionKit> | null = null

/**
 * Loads GSAP + ScrollTrigger (+ Lenis unless reduced motion) once, off the critical path.
 * Lenis runs on GSAP's ticker so smooth scroll and scroll-linked tweens share one frame.
 */
export function getMotion(): Promise<MotionKit> {
  kit ??= (async () => {
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
    gsap.registerPlugin(ScrollTrigger)
    if (!prefersReducedMotion()) {
      const { default: LenisCtor } = await import('lenis')
      lenis = new LenisCtor({ autoRaf: false, anchors: false, lerp: 0.11 })
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add((time) => lenis?.raf(time * 1000))
      gsap.ticker.lagSmoothing(0)
    }
    return { gsap, ScrollTrigger }
  })()
  return kit
}

export function scrollToElement(el: HTMLElement, opts: { offset?: number; immediate?: boolean } = {}): void {
  const reduced = prefersReducedMotion()
  if (lenis) {
    lenis.scrollTo(el, { offset: opts.offset ?? 0, immediate: opts.immediate || reduced, duration: 1.2 })
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY + (opts.offset ?? 0)
    window.scrollTo({ top, behavior: reduced || opts.immediate ? 'auto' : 'smooth' })
  }
}

export function scrollToY(y: number, immediate = false): void {
  if (lenis) lenis.scrollTo(y, { immediate: immediate || prefersReducedMotion(), duration: 1.2 })
  else window.scrollTo({ top: y, behavior: immediate || prefersReducedMotion() ? 'auto' : 'smooth' })
}

/** Moves focus to a section after in-page navigation, without a second scroll jump. */
export function focusSection(el: HTMLElement): void {
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

export function goToSection(id: string): void {
  const el = document.getElementById(id)
  if (!el) return
  scrollToElement(el)
  focusSection(el)
  history.replaceState(history.state, '', `#${id}`)
}

export function setScrollLocked(locked: boolean): void {
  if (locked) lenis?.stop()
  else lenis?.start()
}
