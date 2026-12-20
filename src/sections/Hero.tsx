import { useEffect, useRef } from 'react'
import { copy } from '../content/copy'
import { useI18n } from '../lib/i18n'
import { goToSection } from '../lib/smooth'
import { useReducedMotion } from '../lib/media'
import { HeroCursor } from '../components/HeroCursor'
import './Hero.css'

/** Counts incoming "signals" while the hero is on screen: a quiet sign the page is alive. */
function useSignalCounter(ref: React.RefObject<HTMLElement | null>, root: React.RefObject<HTMLElement | null>) {
  const reduced = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    const section = root.current
    if (!el || !section || reduced) return
    let n = 0
    let timer = 0
    const tick = () => {
      n = Math.min(9999, n + 1 + Math.floor(Math.random() * 7))
      el.textContent = String(n).padStart(4, '0')
      timer = window.setTimeout(tick, 90 + Math.random() * 260)
    }
    const io = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer)
      if (entry?.isIntersecting) tick()
    })
    io.observe(section)
    return () => {
      io.disconnect()
      window.clearTimeout(timer)
    }
  }, [ref, root, reduced])
}

export function Hero() {
  const { t } = useI18n()
  const sectionRef = useRef<HTMLElement>(null)
  const counterRef = useRef<HTMLSpanElement>(null)
  useSignalCounter(counterRef, sectionRef)
  const [first, ...rest] = t(copy.hero.name).split(' ')

  return (
    <section id="top" ref={sectionRef} className="hero section" data-scene="0" aria-labelledby="hero-name">
      <div className="hero__meta hero__meta--left mono" aria-hidden="true">
        <p>
          [ <span ref={counterRef}>0000</span> ] {t(copy.hero.status)}
        </p>
        <p className="hero__routing">
          <span className="dot" /> {t(copy.hero.routing)}
        </p>
      </div>
      <div className="hero__meta hero__meta--right mono">
        <p>{t(copy.hero.location)}</p>
        <p aria-hidden="true">52.28°N 76.97°E</p>
      </div>

      <h1 id="hero-name" className="hero__name" data-shape-target="0">
        <span className="hero__line">{first}</span> <span className="hero__line">{rest.join(' ')}</span>
      </h1>

      <div className="hero__bottom">
        <div className="hero__intro">
          <p className="pill hero__status">
            <span className="dot" />
            <span className="hero__status-long">{t(copy.hero.available)}</span>
            <span className="hero__status-short" aria-hidden="true">
              {t(copy.hero.availableShort)}
            </span>
          </p>
          <p className="hero__role">
            {t(copy.hero.role)} <span>{t(copy.hero.lead)}</span>
          </p>
        </div>
        <div className="hero__aside">
          <p className="mono">{t(copy.hero.coLabel)}</p>
          <a className="hero__company" href="https://fixycrm.app" target="_blank" rel="noreferrer">
            <span className="hero__company-role" aria-hidden="true">
              Co-CEO ·{' '}
            </span>
            FixyCRM
            <span className="sr-only"> ({t(copy.a11y.external)})</span>
          </a>
          <a
            href="#about"
            className="hero__scroll mono"
            onClick={(e) => {
              e.preventDefault()
              goToSection('about')
            }}
          >
            <span className="hero__scroll-long">{t(copy.hero.scroll)}</span>
            <span className="hero__scroll-short" aria-hidden="true">
              {t(copy.hero.scrollShort)}
            </span>{' '}
            <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
      <HeroCursor root={sectionRef} label={t(copy.hero.cursor)} />
    </section>
  )
}
