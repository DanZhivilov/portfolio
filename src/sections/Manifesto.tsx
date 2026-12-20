import { useEffect, useRef } from 'react'
import { copy } from '../content/copy'
import { useI18n } from '../lib/i18n'
import { prefersReducedMotion } from '../lib/media'
import { getMotion } from '../lib/smooth'
import './Manifesto.css'

export function Manifesto() {
  const { t, lang } = useI18n()
  const textRef = useRef<HTMLParagraphElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const words = t(copy.manifesto.text).split(' ')

  // Words light up as the paragraph passes the reading line. Default CSS is fully lit,
  // so without JS or with reduced motion the text is simply there.
  useEffect(() => {
    const text = textRef.current
    const bar = barRef.current
    if (!text || !bar || prefersReducedMotion()) return
    let cancelled = false
    let cleanup = () => {}
    getMotion().then(({ gsap }) => {
      if (cancelled) return
      const ctx = gsap.context(() => {
        const els = text.querySelectorAll<HTMLElement>('.mw')
        const touch = window.matchMedia('(pointer: coarse)').matches
        const trigger = { trigger: text, start: 'top 78%', end: 'bottom 45%', scrub: touch ? true : 0.5 }
        gsap.fromTo(
          els,
          { color: '#60656f' },
          {
            color: (_: number, el: HTMLElement) => (el.dataset.accent ? '#c6ff3a' : '#edeef0'),
            ease: 'none',
            stagger: 0.12,
            scrollTrigger: trigger,
          },
        )
        gsap.fromTo(bar, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: trigger })
      })
      cleanup = () => ctx.revert()
    })
    return () => {
      cancelled = true
      cleanup()
    }
  }, [lang])

  return (
    <section id="about" className="manifesto section" data-scene="1" aria-labelledby="manifesto-label">
      <h2 id="manifesto-label" className="section-label">
        {t(copy.manifesto.label)}
      </h2>
      <div className="manifesto__body">
        <p ref={textRef} className="manifesto__text">
          {words.map((w, i) => {
            const accent = w.startsWith('*')
            return (
              <span key={`${lang}-${i}`} className="mw" data-accent={accent || undefined}>
                {accent ? w.slice(1) : w}
                {i < words.length - 1 ? (words[i + 1] === '—' ? '\u00A0' : ' ') : ''}
              </span>
            )
          })}
        </p>
        <span className="manifesto__bar" aria-hidden="true">
          <span ref={barRef} />
        </span>
      </div>
      <p className="manifesto__hint mono" aria-hidden="true">
        {t(copy.manifesto.hint)}
      </p>

      <div className="steps">
        <h3 className="steps__title">{t(copy.manifesto.stepsTitle)}</h3>
        <ol className="steps__list">
          {copy.manifesto.steps.map((step, i) => (
            <li key={i} className="step">
              <span className="step__num mono" aria-hidden="true">
                0{i + 1}
              </span>
              <h4 className="step__title">{t(step.title)}</h4>
              <p className="step__text">{t(step.text)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
