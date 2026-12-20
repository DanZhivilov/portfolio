import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { copy } from '../content/copy'
import { contacts } from '../content/contacts'
import { projects } from '../content/projects'
import type { Localized } from '../content/types'
import { copyText } from '../lib/clipboard'
import { useI18n } from '../lib/i18n'
import { goToCase, goToSection, setScrollLocked } from '../lib/smooth'
import { setPaletteOpen, usePaletteOpen } from '../lib/ui'
import './CommandPalette.css'

interface Command {
  id: string
  /** What you type. */
  name: string
  hint: Localized
  run: () => string | void | Promise<string | void>
}

interface LogLine {
  id: number
  kind: 'in' | 'out'
  text: string
}

const open = (href: string) => window.open(href, '_blank', 'noopener,noreferrer')

/**
 * ⌘K terminal. Opens and closes instantly: it's a keyboard tool, and keyboard
 * tools shouldn't make you wait for an animation.
 */
export default function CommandPalette() {
  const { t, lang, setLang } = useI18n()
  const isOpen = usePaletteOpen()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const logRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const [log, setLog] = useState<LogLine[]>([])
  const lineId = useRef(0)
  const listId = useId()
  const titleId = useId()

  const commands = useMemo<Command[]>(() => {
    const c = copy.palette.commands
    const nav = (id: string) => () => {
      setPaletteOpen(false)
      goToSection(id)
    }
    return [
      { id: 'work', name: 'work', hint: c.work, run: nav('work') },
      ...projects.map<Command>((p, i) => ({
        id: `open-${p.id}`,
        name: `open ${p.id}`,
        hint: { en: `${c.open.en}: ${p.name}`, ru: `${c.open.ru}: ${p.name}` },
        run: () => {
          setPaletteOpen(false)
          goToCase(i, p.id)
        },
      })),
      { id: 'about', name: 'about', hint: c.about, run: nav('about') },
      { id: 'stack', name: 'stack', hint: c.stack, run: nav('stack') },
      { id: 'contact', name: 'contact', hint: c.contact, run: nav('contact') },
      {
        id: 'lang',
        name: lang === 'en' ? 'lang ru' : 'lang en',
        hint: c.lang,
        run: () => {
          setLang(lang === 'en' ? 'ru' : 'en')
          return lang === 'en' ? 'язык: русский' : 'language: english'
        },
      },
      {
        id: 'copy',
        name: 'copy tg',
        hint: c.copyTg,
        run: async () => ((await copyText(contacts.telegram.handle)) ? t(copy.palette.copied) : t(copy.contact.copyFailed)),
      },
      { id: 'telegram', name: 'telegram', hint: c.telegram, run: () => void open(contacts.telegram.href) },
      { id: 'github', name: 'github', hint: c.github, run: () => void open(contacts.github.href) },
      { id: 'instagram', name: 'instagram', hint: c.instagram, run: () => void open(contacts.instagram.href) },
      { id: 'whoami', name: 'whoami', hint: c.whoami, run: () => t(copy.palette.whoami) },
      {
        id: 'hire',
        name: 'sudo hire',
        hint: c.hire,
        run: () => {
          window.setTimeout(() => open(contacts.telegram.href), 700)
          return t(copy.palette.hire)
        },
      },
      { id: 'help', name: 'help', hint: c.help, run: () => t(copy.palette.help) },
    ]
  }, [lang, setLang, t])

  const q = query.trim().toLowerCase()
  const results = useMemo(
    () =>
      q
        ? commands.filter((c) => c.name.includes(q) || t(c.hint).toLowerCase().includes(q) || q.startsWith(c.name))
        : commands,
    [commands, q, t],
  )
  const activeIndex = Math.min(index, Math.max(0, results.length - 1))
  const active = results[activeIndex]

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen && !dialog.open) {
      dialog.showModal()
      inputRef.current?.focus()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
    setScrollLocked(isOpen)
  }, [isOpen])

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight })
  }, [log])

  const print = (kind: LogLine['kind'], text: string) =>
    setLog((l) => [...l.slice(-6), { id: ++lineId.current, kind, text }])

  const execute = async (cmd: Command | undefined) => {
    const typed = query.trim() || cmd?.name || ''
    if (typed) print('in', typed)
    setQuery('')
    setIndex(0)
    if (!cmd) {
      print('out', t(copy.palette.empty))
      return
    }
    const out = await cmd.run()
    if (out) print('out', out)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setIndex((i) => (results.length ? (i + 1) % results.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setIndex((i) => (results.length ? (i - 1 + results.length) % results.length : 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      void execute(active)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="palette"
      aria-labelledby={titleId}
      onClose={() => setPaletteOpen(false)}
      onClick={(e) => {
        if (e.target === e.currentTarget) setPaletteOpen(false)
      }}
    >
      <div className="palette__win">
        <div className="palette__bar">
          <span className="palette__lights" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <h2 id={titleId} className="palette__title">
            ~/daniil — {t(copy.palette.title)}
          </h2>
          <button type="button" className="palette__esc" onClick={() => setPaletteOpen(false)}>
            esc
          </button>
        </div>

        <div ref={logRef} className="palette__log" aria-live="polite" data-lenis-prevent>
          {log.length === 0 && <p className="palette__line palette__line--muted">{t(copy.palette.whoami)}</p>}
          {log.map((l) => (
            <p key={l.id} className={`palette__line palette__line--${l.kind}`}>
              {l.kind === 'in' ? <span aria-hidden="true">$ </span> : null}
              {l.text}
            </p>
          ))}
        </div>

        <label className="palette__prompt">
          <span aria-hidden="true">›</span>
          <span className="sr-only">{t(copy.palette.placeholder)}</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setIndex(0)
            }}
            onKeyDown={onKeyDown}
            placeholder={t(copy.palette.placeholder)}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={active ? `${listId}-${active.id}` : undefined}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
          />
        </label>

        <ul id={listId} role="listbox" className="palette__list" aria-label={t(copy.palette.title)} data-lenis-prevent>
          {results.map((c, i) => (
            <li
              key={c.id}
              id={`${listId}-${c.id}`}
              role="option"
              aria-selected={i === activeIndex}
              className="palette__item"
              onPointerMove={() => i !== activeIndex && setIndex(i)}
              onClick={() => void execute(c)}
            >
              <span className="palette__cmd">{c.name}</span>
              <span className="palette__hint">{t(c.hint)}</span>
            </li>
          ))}
          {results.length === 0 && <li className="palette__item palette__item--empty">{t(copy.palette.empty)}</li>}
        </ul>
        <p className="palette__foot">{t(copy.palette.hint)}</p>
      </div>
    </dialog>
  )
}
