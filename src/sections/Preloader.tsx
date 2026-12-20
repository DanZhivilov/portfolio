import { useEffect, useRef, useState } from 'react'
import { copy } from '../content/copy'
import { useI18n } from '../lib/i18n'
import { useParticlesOn } from '../lib/ui'
import './Preloader.css'

const MIN_MS = 900
const MAX_MS = 2400

/**
 * First-visit intro. Counts signals while fonts and the particle layer load, then
 * wipes away. Never longer than 2.4 s, skipped on repeat visits and for reduced motion.
 */
export function Preloader({ onDone, waitForParticles }: { onDone: () => void; waitForParticles: boolean }) {
  const { t } = useI18n()
  const particles = useParticlesOn()
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'gone'>('loading')
  const countRef = useRef<HTMLSpanElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const ready = useRef(false)
  const start = useRef(performance.now())

  useEffect(() => {
    if (waitForParticles && !particles) return
    void document.fonts.ready.then(() => {
      ready.current = true
    })
  }, [particles, waitForParticles])

  useEffect(() => {
    let raf = 0
    let shown = 0
    const loop = () => {
      const elapsed = performance.now() - start.current
      const canFinish = (ready.current && elapsed > MIN_MS) || elapsed > MAX_MS
      // Ease toward 90% while waiting, then run to 100% once everything is in.
      const target = canFinish ? 1 : Math.min(0.9, elapsed / MAX_MS + 0.1)
      shown += (target - shown) * (canFinish ? 0.22 : 0.08)
      if (countRef.current) countRef.current.textContent = String(Math.round(shown * 1000)).padStart(4, '0')
      if (barRef.current) barRef.current.style.transform = `scaleX(${shown})`
      if (canFinish && shown > 0.995) {
        setPhase('leaving')
        return
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    if (phase !== 'leaving') return
    onDone()
    const id = window.setTimeout(() => setPhase('gone'), 800)
    return () => window.clearTimeout(id)
  }, [phase, onDone])

  if (phase === 'gone') return null
  return (
    <div className="preloader" data-phase={phase} aria-hidden="true">
      <div className="preloader__inner mono">
        <p>
          [ <span ref={countRef}>0000</span> ] {phase === 'leaving' ? t(copy.preloader.done) : t(copy.preloader.label)}
        </p>
        <span className="preloader__bar">
          <span ref={barRef} />
        </span>
      </div>
    </div>
  )
}
