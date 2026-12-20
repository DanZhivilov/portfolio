import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { copy } from '../content/copy'
import { contacts } from '../content/contacts'
import { useI18n } from '../lib/i18n'
import { isMac, setPaletteOpen } from '../lib/ui'
import { copyText } from '../lib/clipboard'
import './Contact.css'

function useLocalTime(): string {
  const format = () =>
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Almaty' }).format(new Date())
  const [time, setTime] = useState(format)
  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 15_000)
    return () => window.clearInterval(id)
  }, [])
  return time
}

type CopyState = 'idle' | 'copied' | 'failed'

export function Contact() {
  const { t } = useI18n()
  const time = useLocalTime()
  const [state, setState] = useState<CopyState>('idle')
  const timer = useRef(0)
  const [mac] = useState(() => typeof navigator === 'undefined' || isMac())

  const onCopy = async () => {
    const ok = await copyText(contacts.telegram.handle)
    setState(ok ? 'copied' : 'failed')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState('idle'), 1800)
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copyLabel = state === 'copied' ? t(copy.contact.copied) : state === 'failed' ? t(copy.contact.copyFailed) : t(copy.contact.copy)

  return (
    <section id="contact" className="contact section" data-scene="8" aria-labelledby="contact-title">
      <p className="section-label">{t(copy.contact.label)}</p>

      <div className="contact__grid">
        <h2 id="contact-title" className="contact__big">
          <span>{t(copy.contact.bigA)}</span>
          <span>
            {t(copy.contact.bigB)}
            <span className="contact__dot" data-shape-target="8" aria-hidden="true" />
            <span className="sr-only">.</span>
          </span>
        </h2>

        <div className="contact__panel">
          <p className="contact__lead mono">{t(copy.contact.lead)}</p>

          <div className="contact__box">
            <a className="contact__handle" href={contacts.telegram.href} target="_blank" rel="noreferrer">
              <span className="contact__handle-label mono">Telegram</span>
              {contacts.telegram.handle}
              <span className="sr-only"> ({t(copy.a11y.external)})</span>
            </a>
            <button type="button" className="contact__copy mono" onClick={onCopy} data-state={state}>
              <AnimatePresence mode="popLayout" initial={false}>
                <m.span
                  key={state}
                  initial={{ opacity: 0, y: 6, filter: 'blur(2px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -6, filter: 'blur(2px)' }}
                  transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                >
                  {copyLabel}
                </m.span>
              </AnimatePresence>
            </button>
            <span className="sr-only" role="status">
              {state === 'idle' ? '' : copyLabel}
            </span>
          </div>

          <div className="contact__email">
            <span className="mono">{t(copy.contact.emailLabel)}</span>
            {contacts.email ? (
              <a href={`mailto:${contacts.email}`}>{contacts.email}</a>
            ) : (
              <span className="placeholder">{t(copy.contact.emailPlaceholder)}</span>
            )}
          </div>

          <ul className="contact__links">
            <li>
              <a className="btn btn--accent" href={contacts.telegram.href} target="_blank" rel="noreferrer">
                {t(copy.contact.primary)} <span className="arrow" aria-hidden="true">↗</span>
                <span className="sr-only"> ({t(copy.a11y.external)})</span>
              </a>
            </li>
            <li>
              <a className="pill" href={contacts.github.href} target="_blank" rel="noreferrer">
                GitHub <span className="arrow" aria-hidden="true">↗</span>
                <span className="sr-only"> ({t(copy.a11y.external)})</span>
              </a>
            </li>
            <li>
              <a className="pill" href={contacts.instagram.href} target="_blank" rel="noreferrer">
                Instagram <span className="arrow" aria-hidden="true">↗</span>
                <span className="sr-only"> ({t(copy.a11y.external)})</span>
              </a>
            </li>
          </ul>
          <p className="contact__note">{t(copy.contact.response)}</p>
        </div>
      </div>

      <footer className="footer mono">
        <span>
          © 2026 {t(copy.contact.rights)}
        </span>
        <span>
          {t(copy.hero.location)} · {t(copy.contact.localTime)} <time>{time}</time>
        </span>
        <button type="button" className="footer__palette" onClick={() => setPaletteOpen(true)}>
          {mac ? t(copy.contact.paletteHint) : t(copy.contact.paletteHint).replace('⌘K', 'Ctrl+K')}
        </button>
        <span>{t(copy.contact.built)}</span>
      </footer>
    </section>
  )
}
