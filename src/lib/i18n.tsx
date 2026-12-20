import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { copy } from '../content/copy'
import { LOCALES, type Locale, type Localized } from '../content/types'

interface I18n {
  lang: Locale
  setLang: (lang: Locale) => void
  t: <T>(value: Localized<T>) => T
}

const I18nContext = createContext<I18n | null>(null)

function initialLang(): Locale {
  if (typeof document === 'undefined') return 'en' // prerender
  // index.html already resolved ?lang → localStorage → navigator before first paint.
  const fromDoc = document.documentElement.lang
  return (LOCALES as readonly string[]).includes(fromDoc) ? (fromDoc as Locale) : 'en'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Locale>(initialLang)

  const setLang = useCallback((next: Locale) => {
    setLangState(next)
    try {
      localStorage.setItem('lang', next)
    } catch {
      /* private mode: the choice simply isn't remembered */
    }
    const url = new URL(location.href)
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', next)
      history.replaceState(history.state, '', url)
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = copy.meta.title[lang]
    document.querySelector('meta[name="description"]')?.setAttribute('content', copy.meta.description[lang])
  }, [lang])

  const value = useMemo<I18n>(() => ({ lang, setLang, t: (v) => v[lang] }), [lang, setLang])
  return <I18nContext value={value}>{children}</I18nContext>
}

export function useI18n(): I18n {
  const ctx = use(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>')
  return ctx
}
