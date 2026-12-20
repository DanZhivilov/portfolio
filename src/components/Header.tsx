import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { copy } from '../content/copy'
import { contacts } from '../content/contacts'
import { LOCALES } from '../content/types'
import { useI18n } from '../lib/i18n'
import { goToSection, setScrollLocked } from '../lib/smooth'
import { FIRST_CASE_SCENE } from '../lib/scenes'
import { projects } from '../content/projects'
import { useActiveScene } from '../lib/useActiveScene'
import { isMac, togglePalette } from '../lib/ui'
import './Header.css'

const NAV = [
  { id: 'work', label: copy.nav.work },
  { id: 'about', label: copy.nav.about },
  { id: 'stack', label: copy.nav.stack },
  { id: 'contact', label: copy.nav.contact },
] as const

function sectionForScene(scene: number): string | null {
  if (scene === 1) return 'about'
  if (scene >= FIRST_CASE_SCENE && scene < FIRST_CASE_SCENE + projects.length) return 'work'
  if (scene === FIRST_CASE_SCENE + projects.length) return 'stack'
  if (scene > FIRST_CASE_SCENE + projects.length) return 'contact'
  return null
}

export function Header() {
  const { t, lang, setLang } = useI18n()
  const active = sectionForScene(useActiveScene())
  const [menuOpen, setMenuOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [mac] = useState(() => typeof navigator === 'undefined' || isMac())

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (menuOpen && !dialog.open) dialog.showModal()
    if (!menuOpen && dialog.open) dialog.close()
    setScrollLocked(menuOpen)
  }, [menuOpen])

  const go = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    setMenuOpen(false)
    goToSection(id)
  }

  const langSwitch = (
    <div className="lang" role="group" aria-label={t(copy.a11y.lang)}>
      {LOCALES.map((l, i) => (
        <span key={l} className="lang__item">
          {i > 0 && <span aria-hidden="true">/</span>}
          <button
            type="button"
            lang={l}
            aria-pressed={lang === l}
            className="lang__btn"
            onClick={() => setLang(l)}
          >
            {l.toUpperCase()}
          </button>
        </span>
      ))}
    </div>
  )

  return (
    <header className="header">
      <a href="#top" className="logo" onClick={go('top')}>
        dz<span className="logo__dot">.</span>
        <span className="sr-only"> {t(copy.hero.name)}</span>
      </a>

      <nav className="nav" aria-label={t(copy.a11y.nav)}>
        <ul>
          {NAV.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={go(item.id)}
                aria-current={active === item.id ? 'true' : undefined}
                className="nav__link"
              >
                {t(item.label)}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="header__right">
        {langSwitch}
        <button
          type="button"
          className="kbd"
          onClick={togglePalette}
          aria-keyshortcuts={mac ? 'Meta+K' : 'Control+K'}
        >
          {mac ? '⌘K' : 'Ctrl K'}
          <span className="sr-only">: {t(copy.a11y.palette)}</span>
        </button>
        <button
          type="button"
          className="burger"
          aria-label={t(copy.a11y.menuOpen)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen(true)}
        >
          <span />
          <span />
        </button>
      </div>

      <dialog
        id="mobile-menu"
        ref={dialogRef}
        className="menu"
        aria-label={t(copy.a11y.nav)}
        onClose={() => setMenuOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setMenuOpen(false)
        }}
      >
        <div className="menu__top">
          <span className="logo" aria-hidden="true">
            dz<span className="logo__dot">.</span>
          </span>
          <button type="button" className="menu__close" onClick={() => setMenuOpen(false)}>
            <span className="sr-only">{t(copy.a11y.menuClose)}</span>
            <span aria-hidden="true">✕</span>
          </button>
        </div>
        <nav aria-label={t(copy.a11y.nav)}>
          <ul className="menu__list">
            {NAV.map((item, i) => (
              <li key={item.id}>
                <a href={`#${item.id}`} onClick={go(item.id)} className="menu__link">
                  <span className="mono" aria-hidden="true">
                    0{i + 1}
                  </span>
                  {t(item.label)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="menu__bottom">
          {langSwitch}
          <div className="menu__social">
            <a className="pill" href={contacts.telegram.href} target="_blank" rel="noreferrer">
              Telegram
            </a>
            <a className="pill" href={contacts.github.href} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a className="pill" href={contacts.instagram.href} target="_blank" rel="noreferrer">
              Instagram
            </a>
          </div>
        </div>
      </dialog>
    </header>
  )
}
